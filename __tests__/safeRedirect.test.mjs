import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const registeredDomains = new Set(['lms.trusted-school.com']);

vi.mock('@/lib/db', () => ({
  queryOne: vi.fn(async (sql, params) => {
    if (String(sql).includes('FROM clients')) {
      const domain = String(params?.[0] || '').toLowerCase();
      return registeredDomains.has(domain) ? { domain } : null;
    }
    return null;
  }),
  isUniqueViolation: vi.fn(() => false),
}));

vi.mock('@/lib/ai-database', () => ({
  getAiPackages: vi.fn(async () => [
    { id: 'pkg_1', name: 'Starter', credits: 10, price: 99, currency: 'BDT', isActive: true },
  ]),
  createAiPurchaseRequest: vi.fn(),
  updatePurchaseRequestStatus: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  getAdmin: vi.fn(async () => null),
}));

vi.mock('@/lib/email', () => ({
  sendPaymentNotificationEmail: vi.fn(async () => {}),
}));

import { GET as callbackGet } from '@/app/api/checkout/callback/route';
import { POST as initiatePost } from '@/app/api/checkout/initiate/route';

describe('Checkout open-redirect protection (CWE-601)', () => {
  const origSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://edubari.bd';
  });

  afterEach(() => {
    if (origSiteUrl !== undefined) process.env.NEXT_PUBLIC_SITE_URL = origSiteUrl;
    else delete process.env.NEXT_PUBLIC_SITE_URL;
    vi.clearAllMocks();
  });

  it('rejects unregistered domain redirect_url on GET /api/checkout/callback', async () => {
    const req = new Request(
      'https://edubari.bd/api/checkout/callback?domain=evil.example&redirect_url=https://evil.example/phish'
    );
    const res = await callbackGet(req);
    expect(res.status).toBe(307);
    const location = res.headers.get('location') || '';
    expect(location.startsWith('https://edubari.bd/')).toBe(true);
    expect(location).not.toContain('evil.example');
  });

  it('allows registered client domain redirect_url on GET /api/checkout/callback', async () => {
    const req = new Request(
      'https://edubari.bd/api/checkout/callback?domain=lms.trusted-school.com&redirect_url=https://lms.trusted-school.com/admin'
    );
    const res = await callbackGet(req);
    expect(res.status).toBe(307);
    const location = res.headers.get('location') || '';
    expect(location.startsWith('https://lms.trusted-school.com/admin')).toBe(true);
  });

  it('rejects unregistered domain redirectUrl on POST /api/checkout/initiate', async () => {
    const req = new Request('https://edubari.bd/api/checkout/initiate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        domain: 'evil.example',
        packageId: 'pkg_1',
        redirectUrl: 'https://evil.example/phish',
      }),
    });
    const res = await initiatePost(req);
    expect(res.status).toBe(400);
  });
});
