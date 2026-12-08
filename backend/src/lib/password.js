import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const BCRYPT_COST = 12;
const dummyPasswordHash = bcrypt.hash(randomBytes(32).toString('hex'), BCRYPT_COST);

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);
export async function verifyPassword(password, hash) {
  const hashToCheck = hash || await dummyPasswordHash;
  return bcrypt.compare(password, hashToCheck);
}
