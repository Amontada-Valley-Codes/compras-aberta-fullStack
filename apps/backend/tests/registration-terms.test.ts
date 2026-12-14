import assert from "node:assert/strict";
import test from "node:test";
import fastify from "fastify";

import { errorHandling } from "../src/middlewares/error-handling";
import { accessRequestRoutes } from "../src/modules/access-requests/access-request.routes";
import { accessRequestService } from "../src/modules/access-requests/access-request.service";
import { createAccessRequestSchema } from "../src/modules/access-requests/access-request.schema";
import { businessRoutes } from "../src/modules/business/business.routes";
import { businessService } from "../src/modules/business/business.service";
import { registerBusinessSchema } from "../src/modules/business/business.schema";
import { CURRENT_TERMS_VERSION, createTermsAcceptanceRelationInput, withTermsAcceptance } from "../src/modules/terms/terms-acceptance";
import { userRoutes } from "../src/modules/users/user.routes";
import { userService } from "../src/modules/users/user.service";
import { registerManagerSchema } from "../src/modules/users/user.controller";

const managerInput = {
  name: "Ana Ribeiro",
  email: "ana@example.com",
  password: "senha-segura",
};

const businessInput = {
  usuario: "Ana Ribeiro",
  email: "ana@example.com",
  password: "senha-segura",
  cnpj: "11222333000181",
  nome_empresa: "Empresa Exemplo",
  porte_empresa: "ME" as const,
};

const accessRequestInput = {
  name: "Ana Ribeiro",
  email: "ana@example.com",
  password: "senha-segura",
  phone: "88999990000",
  companyName: "Empresa Exemplo",
  cnpj: "11222333000181",
  municipioIbge: 2300705,
};

function businessMultipartPayload(termsAccepted?: string) {
  const boundary = "terms-acceptance-test-boundary";
  const parts: Buffer[] = [];
  const field = (name: string, value: string) => {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`));
  };

  for (const [name, value] of Object.entries({
    usuario: businessInput.usuario,
    email: businessInput.email,
    password: businessInput.password,
    cnpj: businessInput.cnpj,
    nome_empresa: businessInput.nome_empresa,
    porte_empresa: businessInput.porte_empresa,
    ...(termsAccepted === undefined ? {} : { termsAccepted }),
  })) field(name, value);

  for (const name of ["cartao_cnpj", "contrato_social", "comprovante_endereco", "comprovante_socio"]) {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"; filename="${name}.pdf"\r\nContent-Type: application/pdf\r\n\r\npdf\r\n`));
  }
  parts.push(Buffer.from(`--${boundary}--\r\n`));

  return { boundary, payload: Buffer.concat(parts) };
}

test("os três endpoints de cadastro exigem confirmação explícita", async (t) => {
  assert.equal(registerBusinessSchema.safeParse(businessInput).success, false);
  assert.equal(registerBusinessSchema.safeParse({ ...businessInput, termsAccepted: "false" }).success, false);
  assert.equal(registerBusinessSchema.safeParse({ ...businessInput, termsAccepted: "true" }).success, true);

  assert.equal(registerManagerSchema.safeParse(managerInput).success, false);
  assert.equal(registerManagerSchema.safeParse({ ...managerInput, termsAccepted: false }).success, false);
  assert.equal(registerManagerSchema.safeParse({ ...managerInput, termsAccepted: true }).success, true);

  assert.equal(createAccessRequestSchema.safeParse(accessRequestInput).success, false);
  assert.equal(createAccessRequestSchema.safeParse({ ...accessRequestInput, termsAccepted: true }).success, true);

  const app = fastify();
  app.setErrorHandler(errorHandling);
  await app.register(userRoutes);
  const managerCreate = t.mock.method(userService, "registerManager", async (input) => ({
    id: "manager-id",
    name: input.name,
    email: input.email,
  }) as any);

  try {
    const missing = await app.inject({ method: "POST", url: "/managers/register", payload: managerInput });
    assert.equal(missing.statusCode, 400);
    assert.equal(managerCreate.mock.callCount(), 0);

    const accepted = await app.inject({
      method: "POST",
      url: "/managers/register",
      payload: { ...managerInput, termsAccepted: true, termsVersion: "forged", acceptedAt: "1900-01-01" },
    });
    assert.equal(accepted.statusCode, 201, JSON.stringify(accepted.json()));
    assert.deepEqual(managerCreate.mock.calls[0].arguments[0], { ...managerInput, termsAccepted: true });
  } finally {
    await app.close();
  }
});

test("/business/register rejeita ausência de aceite e aceita apenas confirmação explícita", async (t) => {
  const app = fastify();
  let routeError: Error | undefined;
  app.setErrorHandler((error, request, reply) => {
    routeError = error;
    return errorHandling(error as any, request, reply);
  });
  app.setValidatorCompiler(() => () => true);
  await app.register(businessRoutes);
  const create = t.mock.method(businessService, "register", async (data) => ({
    status: "PENDING",
    message: "Solicitação cadastrada.",
    user: {
      name: data.usuario,
      email: data.email,
      role: "BUSINESS",
      isActive: true,
      createdAt: new Date(),
    },
    business: {
      cnpj: data.cnpj,
      nome_empresa: data.nome_empresa,
      porte_empresa: data.porte_empresa,
    },
  }) as any);

  try {
    const missingConsent = businessMultipartPayload();
    const missing = await app.inject({
      method: "POST",
      url: "/business/register",
      headers: { "content-type": `multipart/form-data; boundary=${missingConsent.boundary}` },
      payload: missingConsent.payload,
    });
    assert.equal(missing.statusCode, 400);
    assert.equal(create.mock.callCount(), 0);

    const acceptedConsent = businessMultipartPayload("true");
    const accepted = await app.inject({
      method: "POST",
      url: "/business/register",
      headers: { "content-type": `multipart/form-data; boundary=${acceptedConsent.boundary}` },
      payload: acceptedConsent.payload,
    });
    assert.equal(accepted.statusCode, 201, `${routeError?.stack ?? ""} ${JSON.stringify(accepted.json())}`);
    assert.equal(create.mock.calls[0].arguments[0].termsAccepted, "true");
  } finally {
    await app.close();
  }
});

test("/access-requests continua público e exige aceite no fluxo legado", async (t) => {
  const app = fastify();
  app.setErrorHandler(errorHandling);
  app.setValidatorCompiler(() => () => true);
  await app.register(accessRequestRoutes);
  const create = t.mock.method(accessRequestService, "create", async () => ({
    id: "request-id",
    status: "PENDING",
    createdAt: new Date(),
  }) as any);

  try {
    const missing = await app.inject({ method: "POST", url: "/access-requests", payload: accessRequestInput });
    assert.equal(missing.statusCode, 400);
    assert.equal(create.mock.callCount(), 0);

    const accepted = await app.inject({
      method: "POST",
      url: "/access-requests",
      payload: { ...accessRequestInput, termsAccepted: true, termsVersion: "forged", acceptedAt: "1900-01-01" },
    });
    assert.equal(accepted.statusCode, 201);
    assert.equal(create.mock.calls[0].arguments[0].termsAccepted, true);
    assert.equal("termsVersion" in create.mock.calls[0].arguments[0], false);
    assert.equal("acceptedAt" in create.mock.calls[0].arguments[0], false);
  } finally {
    await app.close();
  }
});

test("a versão e a data do aceite são geradas pelo servidor", () => {
  const before = Date.now();
  const relation = createTermsAcceptanceRelationInput();
  const after = Date.now();

  assert.equal(relation.create.termsVersion, CURRENT_TERMS_VERSION);
  assert.ok(relation.create.acceptedAt instanceof Date);
  assert.ok(relation.create.acceptedAt.getTime() >= before);
  assert.ok(relation.create.acceptedAt.getTime() <= after);

  const parsed = registerBusinessSchema.parse({ ...businessInput, termsAccepted: "true", termsVersion: "forged", acceptedAt: "1900-01-01" });
  assert.equal("termsVersion" in parsed, false);
  assert.equal("acceptedAt" in parsed, false);
});

test("aceite está aninhado na criação do usuário nos três fluxos", async () => {
  const business = registerBusinessSchema.parse({ ...businessInput, termsAccepted: "true" });
  const writes = [
    withTermsAcceptance({ name: business.usuario, email: business.email, role: "BUSINESS" }),
    withTermsAcceptance({ ...managerInput, role: "MANAGER" }),
    withTermsAcceptance({ ...accessRequestInput, role: "BUSINESS" }),
  ];

  for (const write of writes) {
    assert.equal(write.termsAcceptances.create.termsVersion, CURRENT_TERMS_VERSION);
    assert.ok(write.termsAcceptances.create.acceptedAt instanceof Date);
  }

  let failedWrite: (typeof writes)[number] | undefined;
  const createUser = async (data: (typeof writes)[number]) => {
    failedWrite = data;
    throw new Error("user creation failed");
  };

  await assert.rejects(createUser(writes[0]), /user creation failed/);
  assert.equal(failedWrite?.termsAcceptances.create.termsVersion, CURRENT_TERMS_VERSION);
  assert.equal("termsAcceptances" in failedWrite!, true);
});
