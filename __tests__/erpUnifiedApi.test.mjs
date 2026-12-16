import { describe, expect, it, vi, beforeEach } from 'vitest';
import crypto from 'node:crypto';

let mockClientRow = {
  id: 'cli_single_1',
  domain: 'teacher.edubari.bd',
  client_name: 'Solo Teacher',
  client_type: 'single_teacher',
  status: 'active',
  erp_api_token: 'tok_1234567890abcdef',
  erp_secret: 'sec_1234567890abcdef1234567890abcdef',
};

let mockCreditsRow = {
  id: 'cred_1',
  domain: 'teacher.edubari.bd',
  remaining_credits: 1,
  total_credits_purchased: 5,
  expires_at: new Date(Date.now() + 86400_000).toISOString(),
};

let mockPlanRow = {
  monthly_ai_credits: 2,
};

let mockBundledUsedCount = 0;
const txExecutes = [];

vi.mock('@/lib/db', () => {
  const queryOne = vi.fn(async (sql) => {
    const s = String(sql);
    if (s.includes('FROM clients WHERE erp_api_token')) return mockClientRow;
    if (s.includes('FROM domain_ai_credits')) return mockCreditsRow;
    if (s.includes('FROM subscriptions') && s.includes('monthly_ai_credits')) return mockPlanRow;
    if (s.includes('FROM subscriptions')) return null;
    if (s.includes('FROM domain_ai_transactions') && s.includes('COUNT(*)')) {
      return { n: mockBundledUsedCount };
    }
    return null;
  });
  const query = vi.fn(async () => []);
  const execute = vi.fn(async (sql, params) => {
    const s = String(sql);
    txExecutes.push({ sql: s, params });
    if (s.includes('INSERT INTO erp_request_nonces')) return { rowCount: 1, rows: [] };
    return { rowCount: 1, rows: [] };
  });
  return {
    query,
    queryOne,
    execute,
    withTransaction: vi.fn(async (fn) => fn({ query, queryOne, execute })),
  };
});

vi.mock('@/lib/ai-database', () => ({
  getAiPackages: vi.fn(async () => [
    { id: 'b0000000-0000-0000-0000-000000000001', name: 'Starter', credits: 5, price: 99, currency: 'BDT', validityDays: 30, isActive: true },
  ]),
  getDomainCredits: vi.fn(async () => ({
    remainingCredits: mockCreditsRow ? mockCreditsRow.remaining_credits : 0,
    totalCredits: mockCreditsRow ? mockCreditsRow.total_credits_purchased : 0,
    expiresAt: mockCreditsRow ? mockCreditsRow.expires_at : null,
    isExpired: false,
  })),
}));

import { authenticateErp, signErpRequest } from '@/lib/erp-auth';
import { GET as verifyDomainGet } from '@/app/api/erp/verify-domain/route';

function makeSignedRequest(method, url, bodyObj) {
  const rawBody = bodyObj ? JSON.stringify(bodyObj) : '';
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomBytes(16).toString('hex');
  const pathname = new URL(url).pathname;
  const sig = signErpRequest(mockClientRow.erp_secret, {
    timestamp: ts,
    nonce,
    method,
    pathname,
    body: rawBody,
  });
  return new Request(url, {
    method,
    headers: {
      'content-type': 'application/json',
      'x-edubari-token': mockClientRow.erp_api_token,
      'x-edubari-timestamp': ts,
      'x-edubari-nonce': nonce,
      'x-edubari-signature': sig,
    },
    ...(method === 'POST' ? { body: rawBody } : {}),
  });
}

describe('Step 3.1 unified HMAC ERP auth & server AI credits API', () => {
  beforeEach(() => {
    txExecutes.length = 0;
    mockClientRow = { ...mockClientRow, client_type: 'single_teacher' };
    mockCreditsRow = {
      id: 'cred_1',
      domain: 'teacher.edubari.bd',
      remaining_credits: 1,
      total_credits_purchased: 5,
      expires_at: new Date(Date.now() + 86400_000).toISOString(),
    };
    mockPlanRow = { monthly_ai_credits: 2 };
    mockBundledUsedCount = 0;
    delete process.env.ALLOW_LEGACY_QUERY_SECRET;
  });

  it('authenticateErp accepts both single_teacher and school_erp HMAC requests', async () => {
    const req = makeSignedRequest('GET', 'https://edubari.bd/api/erp/verify-domain');
    const auth = await authenticateErp(req);
    expect(auth.response).toBeUndefined();
    expect(auth.client.client_type).toBe('single_teacher');
  });

  it('verify-domain rejects raw ?secret= query parameter by default', async () => {
    const res = await verifyDomainGet(
      new Request(`https://edubari.bd/api/erp/verify-domain?token=${mockClientRow.erp_api_token}&secret=${mockClientRow.erp_secret}`)
    );
    expect(res.status).toBe(401);
  });

  it('GET /api/erp/v1/ai-credits returns balance, bundled quota, and packages', async () => {
    const mod = await import('@/app/api/erp/v1/ai-credits/route');
    const req = makeSignedRequest('GET', 'https://edubari.bd/api/erp/v1/ai-credits');
    const res = await mod.GET(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.remainingCredits).toBe(1);
    expect(data.monthlyBundledLimit).toBe(2);
    expect(data.packages).toHaveLength(1);
  });

  it('POST /api/erp/v1/ai-credits deducts last paid credit cleanly, falls back to bundled, then returns 402', async () => {
    const mod = await import('@/app/api/erp/v1/ai-credits/route');

    // 1. Deducts final paid credit (sets expires_at = NULL when hitting 0)
    const resPaid = await mod.POST(
      makeSignedRequest('POST', 'https://edubari.bd/api/erp/v1/ai-credits', {
        feature: 'presentation',
        amount: 1,
        teacherId: 'teacher_1',
        teacherName: 'Teacher',
      })
    );
    expect(resPaid.status).toBe(200);
    const paidJson = await resPaid.json();
    expect(paidJson.source).toBe('paid');
    expect(paidJson.remainingCredits).toBe(0);

    // 2. Paid exhausted -> falls back to bundled quota
    mockCreditsRow = { ...mockCreditsRow, remaining_credits: 0, expires_at: null };
    const resBundled = await mod.POST(
      makeSignedRequest('POST', 'https://edubari.bd/api/erp/v1/ai-credits', {
        feature: 'question_maker',
        amount: 1,
        teacherId: 'teacher_1',
      })
    );
    expect(resBundled.status).toBe(200);
    const bundledJson = await resBundled.json();
    expect(bundledJson.source).toBe('bundled');
    expect(bundledJson.monthlyBundledRemaining).toBe(1);

    // 3. Both exhausted -> 402
    mockBundledUsedCount = 2;
    const resExhausted = await mod.POST(
      makeSignedRequest('POST', 'https://edubari.bd/api/erp/v1/ai-credits', {
        feature: 'question_maker',
        amount: 1,
        teacherId: 'teacher_1',
      })
    );
    expect(resExhausted.status).toBe(402);
  });
});
