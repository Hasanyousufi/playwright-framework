import { getConfig } from '../config/env.config';

export interface UserCredentials {
  username: string;
  password: string;
}

export const validUser: UserCredentials = {
  username: getConfig().credentials.username,
  password: getConfig().credentials.password,
};

export const invalidUser: UserCredentials = {
  username: 'invalid_user',
  password: 'wrong_password',
};

export const lockedOutUser: UserCredentials = {
  username: 'locked_out_user',
  password: 'secret_sauce',
};
