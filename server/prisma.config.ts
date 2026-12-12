import 'dotenv/config';
import { defineConfig as ormConfig, postgres18, postgresDriver } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

const isTestEnv = process.env['NODE_ENV'] === 'test';
const connection = isTestEnv
  ? (process.env['DATABASE_URL_TEST'] ?? process.env['DATABASE_URL']!)
  : process.env['DATABASE_URL']!;

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: './src/prisma/contract.prisma',
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    db: {
      connection,
    },
  }),
});
