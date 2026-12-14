import assert from "node:assert/strict";
import test from "node:test";

import { prisma } from "../src/lib/prisma";
import { supabase } from "../src/lib/supabase";
import { accessRequestService } from "../src/modules/access-requests/access-request.service";
import { businessService } from "../src/modules/business/business.service";
import { CURRENT_TERMS_VERSION } from "../src/modules/terms/terms-acceptance";
import { userService } from "../src/modules/users/user.service";

type Row = Record<string, any>;
type TestState = {
  users: Row[];
  acceptances: Row[];
  businesses: Row[];
  accessRequests: Row[];
};

const emptyState = (): TestState => ({ users: [], acceptances: [], businesses: [], accessRequests: [] });
const cloneState = (state: TestState): TestState => structuredClone(state);

/**
 * A small transactional Prisma test double. Every nested Prisma create and
 * callback transaction works on a private state snapshot; it publishes that
 * snapshot only after the whole operation resolves. A fault can be injected
 * after rows are staged to prove they are discarded on rollback.
 */
function installTransactionalDatabase(t: test.TestContext, failAfter?: string) {
  let state = emptyState();
  let nextId = 1;
  const makeId = () => `test-${nextId++}`;

  function stageUser(target: TestState, data: Row) {
    const user: Row = { id: makeId(), createdAt: new Date(), ...data };
    delete user.termsAcceptances;
    target.users.push(user);

    const acceptanceInput = data.termsAcceptances?.create;
    if (acceptanceInput) {
      target.acceptances.push({ id: makeId(), userId: user.id, ...acceptanceInput });
    }
    if (failAfter === "user-and-acceptance-staged") {
      throw new Error("injected failure after staging user and terms acceptance");
    }
    return user;
  }

  function stageBusiness(target: TestState, data: Row) {
    const business: Row = { id: makeId(), ...data };
    target.businesses.push(business);
    return business;
  }

  // Prisma 7 returns a new delegate proxy from each model getter, so install
  // stable own delegates on the client for the duration of this test.
  const originalDescriptors = new Map<string, PropertyDescriptor | undefined>();
  const replaceDelegate = (name: string, delegate: Row) => {
    originalDescriptors.set(name, Object.getOwnPropertyDescriptor(prisma, name));
    Object.defineProperty(prisma, name, { configurable: true, value: delegate });
  };

  replaceDelegate("user", {
    findUnique: async ({ where }: Row) => state.users.find((user) => user.email === where.email) ?? null,
    create: async ({ data }: Row) => {
      const staged = cloneState(state);
      const user = stageUser(staged, data);
      state = staged;
      return user;
    },
  });
  replaceDelegate("business", {
    findUnique: async ({ where }: Row) => state.businesses.find((business) => business.cnpj === where.cnpj) ?? null,
  });
  replaceDelegate("accessRequest", {
    findFirst: async () => null,
    create: async ({ data }: Row) => {
      const staged = cloneState(state);
      const request = {
        id: makeId(),
        status: "PENDING",
        createdAt: new Date(),
        companyName: data.companyName,
        cnpj: data.cnpj,
        userId: "pending-user-id",
      };
      staged.accessRequests.push(request);
      const user = stageUser(staged, data.user.create);
      request.userId = user.id;
      if (failAfter === "access-request-staged") {
        throw new Error("injected failure after staging access request");
      }
      state = staged;
      return request;
    },
  });
  replaceDelegate("municipios", { findUnique: async () => ({ id: "municipio-test" }) });
  replaceDelegate("$transaction", async (callback: (tx: Row) => Promise<unknown>) => {
    const staged = cloneState(state);
    const tx = {
      business: { create: async ({ data }: Row) => stageBusiness(staged, data) },
      user: { create: async ({ data }: Row) => stageUser(staged, data) },
    };
    const result = await callback(tx);
    state = staged;
    return result;
  });
  t.after(() => {
    for (const [name, descriptor] of originalDescriptors) {
      if (descriptor) Object.defineProperty(prisma, name, descriptor);
      else Reflect.deleteProperty(prisma, name);
    }
  });

  const storageFromDescriptor = Object.getOwnPropertyDescriptor(supabase.storage, "from");
  Object.defineProperty(supabase.storage, "from", {
    configurable: true,
    value: () => ({ upload: async (path: string) => ({ data: { path }, error: null }) }),
  });
  t.after(() => {
    if (storageFromDescriptor) Object.defineProperty(supabase.storage, "from", storageFromDescriptor);
    else Reflect.deleteProperty(supabase.storage, "from");
  });

  return {
    snapshot: () => cloneState(state),
  };
}

const businessInput = {
  usuario: "Ana Ribeiro",
  email: "business-terms@example.com",
  password: "senha-segura",
  cnpj: "11222333000181",
  nome_empresa: "Empresa Exemplo",
  porte_empresa: "ME" as const,
  termsAccepted: "true" as const,
};

const businessFiles = Object.fromEntries(
  ["cartao_cnpj", "contrato_social", "comprovante_endereco", "comprovante_socio"].map((name) => [
    name,
    { filename: `${name}.pdf`, mimetype: "application/pdf", data: Buffer.from("pdf test") },
  ]),
) as any;

const managerInput = {
  name: "Bruno Gestor",
  email: "manager-terms@example.com",
  password: "senha-segura",
  termsAccepted: true as const,
};

const accessRequestInput = {
  name: "Carla Empresa",
  email: "access-terms@example.com",
  password: "senha-segura",
  phone: "88999990000",
  companyName: "Empresa Solicitante",
  cnpj: "11222333000181",
  municipioIbge: 2300705,
  message: undefined,
  termsAccepted: true as const,
};

function assertAcceptance(state: TestState, email: string, before: number, after: number) {
  const user = state.users.find((row) => row.email === email);
  assert.ok(user, `usuário ${email} persistido`);
  const records = state.acceptances.filter((row) => row.userId === user.id);
  assert.equal(records.length, 1, "um aceite ligado ao usuário persistido");
  assert.equal(records[0].termsVersion, CURRENT_TERMS_VERSION);
  assert.ok(records[0].acceptedAt instanceof Date);
  assert.ok(records[0].acceptedAt.getTime() >= before);
  assert.ok(records[0].acceptedAt.getTime() <= after);
}

test("persistência: serviço business grava empresa, usuário e aceite na transação", async (t) => {
  const database = installTransactionalDatabase(t);
  const before = Date.now();
  await businessService.register(businessInput, businessFiles);
  const after = Date.now();
  const state = database.snapshot();

  assertAcceptance(state, businessInput.email, before, after);
  assert.equal(state.businesses.length, 1);
  assert.equal(state.businesses[0].cnpj, businessInput.cnpj);
});

test("rollback: falha no serviço business descarta empresa, usuário e aceite staged", async (t) => {
  const database = installTransactionalDatabase(t, "user-and-acceptance-staged");
  await assert.rejects(businessService.register(businessInput, businessFiles), /injected failure/);
  assert.deepEqual(database.snapshot(), emptyState());
});

test("persistência: serviço manager grava usuário e aceite", async (t) => {
  const database = installTransactionalDatabase(t);
  const before = Date.now();
  await userService.registerManager(managerInput);
  const after = Date.now();
  const state = database.snapshot();

  assertAcceptance(state, managerInput.email, before, after);
  assert.equal(state.users[0].role, "MANAGER");
  assert.equal(state.businesses.length, 0);
});

test("rollback: falha no nested create de manager não publica usuário nem aceite", async (t) => {
  const database = installTransactionalDatabase(t, "user-and-acceptance-staged");
  await assert.rejects(userService.registerManager(managerInput), /injected failure/);
  assert.deepEqual(database.snapshot(), emptyState());
});

test("persistência: serviço access request grava solicitação, usuário e aceite", async (t) => {
  const database = installTransactionalDatabase(t);
  const before = Date.now();
  await accessRequestService.create(accessRequestInput);
  const after = Date.now();
  const state = database.snapshot();

  assertAcceptance(state, accessRequestInput.email, before, after);
  assert.equal(state.accessRequests.length, 1);
  assert.equal(state.accessRequests[0].userId, state.users[0].id);
});

test("rollback: falha no nested create de access request não publica solicitação, usuário ou aceite", async (t) => {
  const database = installTransactionalDatabase(t, "user-and-acceptance-staged");
  await assert.rejects(accessRequestService.create(accessRequestInput), /injected failure/);
  assert.deepEqual(database.snapshot(), emptyState());
});
