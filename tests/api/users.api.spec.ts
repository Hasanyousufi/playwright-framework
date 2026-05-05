/**
 * API TEMPLATE — Users
 *
 * Framework-level scaffolding showing CRUD usage of the ApiClient.
 * Tests are intentionally skipped. To activate:
 *   1. Set API_BASE_URL in .env
 *   2. Replace placeholder paths/payloads with your real endpoints
 *   3. Remove `.skip` from the describe block
 */
import { test, expect } from '../../fixtures/test-fixtures';
import { newUserPayload, updateUserPayload } from '../../test-data/users.data';

interface UserResponse {
  id: number | string;
  name: string;
  email: string;
  job?: string;
}

test.describe.skip('API — Users (template)', () => {
  test('GET /users — lists users', async ({ apiClient }) => {
    const response = await apiClient.get<{ data: UserResponse[] }>('/users', {
      params: { page: 1 },
    });

    expect(response.ok).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /users/:id — fetches a single user', async ({ apiClient }) => {
    const response = await apiClient.get<{ data: UserResponse }>('/users/1');

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('id');
  });

  test('POST /users — creates a user', async ({ apiClient }) => {
    const payload = newUserPayload();
    const response = await apiClient.post<UserResponse>('/users', { data: payload });

    expect([200, 201]).toContain(response.status);
    expect(response.body.name).toBe(payload.name);
  });

  test('PUT /users/:id — updates a user', async ({ apiClient }) => {
    const response = await apiClient.put<UserResponse>('/users/1', {
      data: updateUserPayload(),
    });

    expect(response.status).toBe(200);
  });

  test('DELETE /users/:id — deletes a user', async ({ apiClient }) => {
    const response = await apiClient.delete('/users/1');
    expect([200, 202, 204]).toContain(response.status);
  });
});
