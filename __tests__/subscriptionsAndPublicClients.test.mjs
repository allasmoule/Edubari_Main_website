import { describe, expect, it, vi, beforeEach } from 'vitest';

const insertedClients = [];

vi.mock('@/lib/auth', () => ({
  requireAdmin: vi.fn(async () => ({ user: { id: 'adm_1', role: 'admin' } })),
}));

vi.mock('@/lib/subscription-billing', () => ({
  GRACE_DAYS: 7,
  newInvoice: vi.fn(() => 'INV-TEST-1'),
}));

vi.mock('@/lib/db', () => {
  const mockQueryOne = vi.fn(async (sql, params) => {
    const s = String(sql);
    if (s.includes('FROM plans')) {
      if (params?.[0] === 'plan_single') {
        return {
          id: 'plan_single',
          plan_name: 'Teacher Pro',
          plan_type: 'single_teacher',
          duration_days: 30,
          price: 999,
        };
      }
      return {
        id: 'plan_erp',
        plan_name: 'School ERP',
        plan_type: 'school_erp',
        duration_days: 30,
        price: 2999,
      };
    }
    if (s.includes('FROM subscription_requests')) {
      return {
        id: 'subreq_1',
        institution_name: 'Ava Coaching',
        phone: '01700000000',
        preferred_domain: 'ava.edubari.bd',
        selected_plan_id: 'plan_single',
        selected_plan_name: 'Teacher Pro',
        verified: false,
      };
    }
    if (s.includes('FROM clients WHERE domain')) return null;
    if (s.includes('INSERT INTO clients')) {
      const row = {
        id: params[0],
        client_name: params[1],
        domain: params[2],
        client_type: params[6],
      };
      insertedClients.push(row);
      return row;
    }
    if (s.includes('UPDATE subscription_requests')) {
      return { id: params[0], verified: true };
    }
    return null;
  });

  const mockQuery = vi.fn(async (sql) => {
    const s = String(sql);
    if (s.includes('FROM clients')) {
      return [
        {
          id: 'c1',
          client_name: 'Public School',
          domain: 'school.edubari.bd',
          logo_url: null,
          status: 'active',
          client_type: 'single_teacher',
          start_date: '2026-01-01T00:00:00Z',
          end_date: '2026-12-31T00:00:00Z',
          grace_end_date: '2027-01-07T00:00:00Z',
          plan_name: 'Starter',
        },
      ];
    }
    return [];
  });

  const mockExecute = vi.fn(async (sql, params) => {
    if (String(sql).includes('INSERT INTO clients')) {
      insertedClients.push({
        id: params[0],
        client_name: params[1],
        domain: params[2],
        client_type: params[5] === 'active' ? 'single_teacher' : params[5],
        rawParams: params,
      });
    }
    return { rowCount: 1, rows: [] };
  });

  return {
    query: mockQuery,
    queryOne: mockQueryOne,
    execute: mockExecute,
    withTransaction: vi.fn(async (fn) =>
      fn({ query: mockQuery, queryOne: mockQueryOne, execute: mockExecute })
    ),
    isUniqueViolation: vi.fn(() => false),
  };
});

import { PATCH as approveSubscription } from '@/app/api/subscriptions/[id]/route';
import { POST as createBillingClient } from '@/app/api/billing/clients/route';

describe('Step 2.3 single_teacher approval, client_type, and /api/public/clients', () => {
  beforeEach(() => {
    insertedClients.length = 0;
  });

  it('approves single_teacher subscription requests instead of returning 400', async () => {
    const req = new Request('http://localhost/api/subscriptions/subreq_1', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ verified: true }),
    });
    const res = await approveSubscription(req, { params: Promise.resolve({ id: 'subreq_1' }) });
    expect(res.status).toBe(200);
    expect(insertedClients.length).toBeGreaterThan(0);
    expect(insertedClients[0].rawParams).toContain('single_teacher');
  });

  it('derives client_type from plan.plan_type when omitted in POST /api/billing/clients', async () => {
    const req = new Request('http://localhost/api/billing/clients', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        client_name: 'Solo Teacher',
        domain: 'solo.edubari.bd',
        status: 'active',
        plan_id: 'plan_single',
      }),
    });
    const res = await createBillingClient(req);
    expect(res.status).toBe(201);
    expect(insertedClients[0].client_type).toBe('single_teacher');
  });

  it('GET /api/public/clients returns public client/subscription DTOs without secrets or phones', async () => {
    const mod = await import('@/app/api/public/clients/route');
    const res = await mod.GET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data[0].domain).toBe('school.edubari.bd');
    expect(data[0].erp_api_token).toBeUndefined();
    expect(data[0].erp_secret).toBeUndefined();
    expect(data[0].phone).toBeUndefined();
    expect(data[0].subscriptions[0].plans.plan_name).toBe('Starter');
  });
});
