import { randomEmail, randomString } from '../utils/data.utils';

export interface UserPayload {
  name: string;
  email: string;
  job?: string;
}

export const newUserPayload = (): UserPayload => ({
  name: `QA User ${randomString(5)}`,
  email: randomEmail(),
  job: 'SDET',
});

export const updateUserPayload = (): Partial<UserPayload> => ({
  job: 'Senior SDET',
});
