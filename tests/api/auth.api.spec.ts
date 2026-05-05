/**
 * API TEMPLATE — Authentication
 *
 * Framework-level scaffolding showing how the ApiClient is used.
 * Tests are intentionally skipped. To activate:
 *   1. Set API_BASE_URL in .env
 *   2. Replace the placeholder paths/payloads below with your real endpoints
 *   3. Remove `.skip` from the describe block
 */
import { test, expect } from '../../fixtures/test-fixtures';

test.describe.skip('API — Authentication (template)', () => {
  test('POST /auth/login — succeeds with valid credentials', async ({ apiClient }) => {
    const response = await apiClient.post<{ token: string }>('/auth/login', {
      data: { username: 'REPLACE_ME', password: 'REPLACE_ME' },
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(typeof response.body.token).toBe('string');
  });

  test('POST /auth/login — rejects invalid credentials', async ({ apiClient }) => {
    const response = await apiClient.post('/auth/login', {
      data: { username: 'wrong', password: 'wrong' },
    });

    expect([400, 401, 403]).toContain(response.status);
  });
});
