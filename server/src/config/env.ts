import dotenv from 'dotenv';
import type { AppEnv } from '../types/env.js';

dotenv.config();

const nodeEnv = process.env['NODE_ENV'] ?? 'development';
const isProductionEnv = nodeEnv === 'production';
const isTestEnv = nodeEnv === 'test';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const parsedPort = Number(process.env['PORT'] ?? 3000);
const corsOrigins = (process.env['CORS_ORIGIN'] ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env: AppEnv = {
  port: Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000,
  nodeEnv,
  databaseUrl: isTestEnv
    ? (process.env['DATABASE_URL_TEST'] ?? process.env['DATABASE_URL'] ?? '')
    : required('DATABASE_URL'),
  jwtSecret: required(
    'JWT_SECRET',
    isProductionEnv ? undefined : 'DEV_JWT_SECRET',
  ),
  jwtExpiresIn: process.env['JWT_EXPIRES_IN'] ?? '1d',
  corsOrigins,
  imagekitPublicKey: process.env['IMAGEKIT_PUBLIC_KEY'] ?? '',
  imagekitPrivateKey: process.env['IMAGEKIT_PRIVATE_KEY'] ?? '',
  imagekitUrlEndpoint: process.env['IMAGEKIT_URL_ENDPOINT'] ?? '',
};

export const isProduction = isProductionEnv;
