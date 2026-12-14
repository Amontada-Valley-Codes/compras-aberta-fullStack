export const CURRENT_TERMS_VERSION = "2026-12-14";

export function createTermsAcceptanceRelationInput() {
  return {
    create: {
      termsVersion: CURRENT_TERMS_VERSION,
      acceptedAt: new Date(),
    },
  };
}

export function withTermsAcceptance<T extends Record<string, unknown>>(userData: T) {
  return {
    ...userData,
    termsAcceptances: createTermsAcceptanceRelationInput(),
  };
}
