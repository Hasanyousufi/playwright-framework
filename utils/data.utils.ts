const ALPHANUM = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function randomString(length = 10): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHANUM.charAt(Math.floor(Math.random() * ALPHANUM.length));
  }
  return out;
}

export function randomEmail(domain = 'example.com'): string {
  return `qa.${randomString(8).toLowerCase()}@${domain}`;
}

export function randomNumber(min = 0, max = 1_000_000): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('pickRandom called on empty array');
  }
  return items[Math.floor(Math.random() * items.length)];
}

export function uniqueId(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${randomString(6)}`;
}
