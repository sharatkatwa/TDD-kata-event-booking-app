import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { AccessTokenPayload } from '../types/auth.js';

const accessTokenOptions: jwt.SignOptions = {
  expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
};

/**
 * Signs a short-lived JWT access token for an authenticated user.
 */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, accessTokenOptions);
}

/**
 * Verifies a JWT access token and returns its decoded user payload.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (typeof decoded !== 'object' || decoded === null) {
    throw new jwt.JsonWebTokenError('Invalid token payload');
  }

  const { userId, email, role } = decoded as Partial<AccessTokenPayload>;
  if (
    typeof userId !== 'string' ||
    typeof email !== 'string' ||
    (role !== 'USER' && role !== 'ADMIN')
  ) {
    throw new jwt.JsonWebTokenError('Malformed access token payload');
  }

  return { userId, email, role };
}
