// Login used only by the E2E tests. Their server runs locally with this password,
// so no real secret is needed and .env.local is not touched.
export const testUser = { name: "admin", password: "e2e-test-password" };
