import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

// Optional pool size cap, e.g. DATABASE_POOL_MAX=1 behind a transaction pooler.
// On Vercel every serverless instance opens its own pool, so keep it small by
// default to avoid exhausting the database pooler (EMAXCONNSESSION).
const poolMax =
  Number(process.env['DATABASE_POOL_MAX']) || (process.env['VERCEL'] ? 3 : undefined);

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
  ...(poolMax && { poolOptions: { max: poolMax } }),
});
