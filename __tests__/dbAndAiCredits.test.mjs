import { describe, expect, it, vi, beforeEach } from 'vitest';

const executedQueries = [];
const mockRows = {
  purchaseRequest: {
    id: 'req_1',
    domain: 'school.edubari.bd',
    package_id: 'pkg_90d',
    credits: 50,
    payment_method: 'stripe',
    status: 'pending',
  },
  pkg: { id: 'pkg_90d', validity_days: 90 },
  existingPendingByTrx: { id: 'req_pending_1', status: 'pending' },
};

vi.mock('pg', () => {
  class MockPool {
    on() {}
    async query() { return { rows: [], rowCount: 0 }; }
    async connect() {
      return {
        query: async () => ({ rows: [], rowCount: 0 }),
        release: () => {},
      };
    }
  }
  return {
    default: {
      Pool: MockPool,
      types: { builtins: { INT8: 20 }, setTypeParser: () => {} },
    },
  };
});

import { toPositional } from '@/lib/db';

describe('Step 2.4 SQL parser, AI credit expiry, creditOnce, and Stripe webhook', () => {
  beforeEach(() => {
    executedQueries.length = 0;
  });

  it('toPositional preserves ? inside doubled-quote and backslash-escaped SQL string literals', () => {
    expect(toPositional("SELECT 'it''s ?' AS a, name FROM t WHERE id = ? AND note = ?")).toBe(
      "SELECT 'it''s ?' AS a, name FROM t WHERE id = $1 AND note = $2"
    );
    expect(toPositional("SELECT E'it\\'s ?' AS a FROM t WHERE id = ?")).toBe(
      "SELECT E'it\\'s ?' AS a FROM t WHERE id = $1"
    );
  });

  it('updatePurchaseRequestStatus uses package validity_days and GREATEST expiry preservation', async () => {
    vi.resetModules();
    vi.doMock('@/lib/db', () => {
      const tx = {
        queryOne: vi.fn(async (sql) => {
          const s = String(sql);
          if (s.includes('FROM ai_purchase_requests')) return mockRows.purchaseRequest;
          if (s.includes('FROM ai_packages')) return mockRows.pkg;
          return null;
        }),
        execute: vi.fn(async (sql, params) => {
          executedQueries.push({ sql: String(sql), params });
          return { rowCount: 1, rows: [] };
        }),
      };
      return {
        query: vi.fn(async () => []),
        queryOne: tx.queryOne,
        execute: tx.execute,
        withTransaction: vi.fn(async (fn) => fn(tx)),
        isUniqueViolation: vi.fn(() => false),
      };
    });

    const { updatePurchaseRequestStatus } = await import('@/lib/ai-database');
    await updatePurchaseRequestStatus('req_1', 'approved');

    const creditUpsert = executedQueries.find((q) => q.sql.includes('INSERT INTO domain_ai_credits'));
    expect(creditUpsert).toBeDefined();
    expect(creditUpsert.params).toContain(90);
    expect(creditUpsert.sql).toContain('GREATEST');
  });

  it('creditOnce approves an existing pending request instead of skipping as duplicate', async () => {
    vi.resetModules();
    const updateStatusMock = vi.fn(async () => ({ id: 'req_pending_1', status: 'approved' }));
    vi.doMock('@/lib/db', () => ({
      queryOne: vi.fn(async () => mockRows.existingPendingByTrx),
      isUniqueViolation: vi.fn(() => false),
    }));
    vi.doMock('@/lib/ai-database', () => ({
      createAiPurchaseRequest: vi.fn(),
      updatePurchaseRequestStatus: updateStatusMock,
      getAiPackages: vi.fn(async () => []),
    }));
    vi.doMock('@/lib/email', () => ({
      sendPaymentNotificationEmail: vi.fn(async () => {}),
    }));

    const { creditOnce } = await import('@/lib/ai-checkout-credit');
    const result = await creditOnce({
      domain: 'school.edubari.bd',
      pkg: { id: 'pkg_90d', name: 'Pro', credits: 50, price: 179, currency: 'BDT' },
      transactionId: 'cs_test_123',
      paymentMethod: 'stripe',
    });

    expect(updateStatusMock).toHaveBeenCalledWith('req_pending_1', 'approved');
    expect(result.duplicate).toBe(false);
  });

  it('POST /api/webhooks/stripe returns 503 when webhook secret is missing', async () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    const mod = await import('@/app/api/webhooks/stripe/route');
    const res = await mod.POST(
      new Request('http://localhost/api/webhooks/stripe', { method: 'POST', body: '{}' })
    );
    expect(res.status).toBe(503);
  });
});
