import { createHash, timingSafeEqual } from 'crypto';
import { UNAUTHORIZED } from '../../../../lib/util/httpStatus.js';

// "system:key" pairs, e.g. ACCOUNTING_API_KEYS=sales:abc...,hr:def...
const MIN_KEY_LENGTH = 24;
// "order" is the source of the store's own automatic entries.
const RESERVED_NAMES = new Set(['order']);

const digest = (value: string) => createHash('sha256').update(value).digest();

function findSystem(key: string): string | null {
  let found: string | null = null;
  for (const pair of (process.env.ACCOUNTING_API_KEYS ?? '').split(',')) {
    const [name, secret] = pair.split(':').map((part) => part.trim());
    if (!name || !secret || secret.length < MIN_KEY_LENGTH) continue;
    if (RESERVED_NAMES.has(name)) continue;
    if (timingSafeEqual(digest(secret), digest(key))) found = name;
  }
  return found;
}

export function checkApiKey(request: any, response: any, next: any) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, X-API-Key'
  );
  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }
  const system = findSystem(String(request.headers['x-api-key'] ?? ''));
  if (!system) {
    response.status(UNAUTHORIZED).json({
      error: { status: UNAUTHORIZED, message: 'Invalid or missing API key' }
    });
    return;
  }
  request.locals = request.locals || {};
  request.locals.sourceSystem = system;
  next();
}
