// Dados institucionais aguardando confirmação do responsável pelo produto.
// Configure NEXT_PUBLIC_INSTITUTIONAL_LEGAL_NAME, NEXT_PUBLIC_INSTITUTIONAL_CNPJ
// e NEXT_PUBLIC_INSTITUTIONAL_ADDRESS somente com valores oficiais aprovados.
export const INSTITUTIONAL_DETAILS = {
  legalName: process.env.NEXT_PUBLIC_INSTITUTIONAL_LEGAL_NAME || null,
  cnpj: process.env.NEXT_PUBLIC_INSTITUTIONAL_CNPJ || null,
  address: process.env.NEXT_PUBLIC_INSTITUTIONAL_ADDRESS || null,
};
