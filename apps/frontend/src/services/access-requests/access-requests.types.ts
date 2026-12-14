import type { AccessStatus } from "@/lib/auth/session";

export type { AccessStatus };

// Formato devolvido pelo backend em /access-requests (CNPJ e telefone só com
// dígitos; datas em ISO 8601).
export interface AccessRequest {
  id: string;
  status: AccessStatus;
  companyName: string;
  cnpj: string;
  phone: string;
  message: string | null;
  municipio: { codigoIbge: number; nome: string | null };
  requester: { name: string; email: string };
  reviewNote: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  createdAt: string;
  docsUrls?: {
    cartao_cnpj: string;
    contrato_social: string;
    comprovante_endereco: string;
    comprovante_socio: string;
  } | null;
}

export interface CreateAccessRequestInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  companyName: string;
  cnpj: string;
  municipioIbge: number;
  message?: string;
  termsAccepted: true;
}

export const accessStatusLabel: Record<AccessStatus, string> = {
  PENDING: "Em análise",
  APPROVED: "Aprovada",
  REJECTED: "Recusada",
};

export interface CnaeItem {
  codigo: string;
  descricao: string;
  isPrincipal: boolean;
}

// Dados cadastrais devolvidos por GET /cnpj/:cnpj (base aberta da Receita).
export interface CnpjLookup {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  situacaoCadastral: string;
  porte: string | null;
  atividadePrincipal: string | null;
  cnaePrincipal?: { codigo: string; descricao: string } | null;
  cnaes?: CnaeItem[];
  municipio: { nome: string; uf: string; codigoIbge: number | null };
  telefone: string | null;
  email: string | null;
}
