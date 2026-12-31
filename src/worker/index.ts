import { createNeonServerCallerAuthenticationPort } from '@ankhorage/auth-neon';
import { createNeonPostgresAdapter, createNeonPostgresRequestBudget } from '@ankhorage/db-postgres';
import { createTrustedZefixWorkerEntry } from '@ankhorage/projects/worker';

import database from './database.js';

// Server-only: bundled to dist/worker/index.js, never into the public dist/web assets.
// DATABASE_URL and ANKH_AUTH_ALLOWED_SUBJECTS are Worker secret bindings;
// ZEFIX_CREDENTIALS is a Worker secret binding for the declared Zefix operations.
// NEON_AUTH_BASE_URL and NEON_AUTH_JWKS_URL are bound from the provisioned Neon Auth outputs.
export default createTrustedZefixWorkerEntry({
  appId: 'acquisition',
  projectId: 'acquisition',
  environment: 'production',
  operations: {
    'company.discover': 'lindas-zefix.company.discover',
    'company.get-by-uid': 'company.get-by-uid',
    'company.search': 'company.search',
    'company.search-by-text': 'lindas-zefix.company.search-by-text',
    'company.search-by-uid': 'lindas-zefix.company.search-by-uid',
    'legal-form.list': 'legal-form.list',
  },
  database: {
    apis: database.apis,
    dataSources: database.dataSources,
    createAdapter: (env) => createNeonPostgresAdapter({ connectionString: env.DATABASE_URL ?? '' }),
  },
  createCallerAuthentication: (env) =>
    createNeonServerCallerAuthenticationPort({
      authUrl: env.NEON_AUTH_BASE_URL ?? '',
      ...(env.NEON_AUTH_JWKS_URL === undefined ? {} : { jwksUrl: env.NEON_AUTH_JWKS_URL }),
    }),
  createRequestBudget: (env) =>
    createNeonPostgresRequestBudget({
      connectionString: env.DATABASE_URL ?? '',
      limit: 30,
      windowMs: 60000,
      minIntervalMs: 2000,
      timeoutMs: 15000,
    }),
});
