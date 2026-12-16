import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

/**
 * Website Live Monitor API
 *
 * Fetches all clients with domains and performs bounded-concurrency health checks.
 * Returns status info sorted with down/error sites first.
 */

const HEALTH_CHECK_TIMEOUT = 10_000; // 10 seconds
const CONCURRENCY_LIMIT = 10;
const USER_AGENT =
  "Mozilla/5.0 (compatible; EduBari-Monitor/1.0; +https://edubari.bd)";

function normalizeDomain(rawDomain) {
  const raw = String(rawDomain || "").trim();
  const explicitHttp = /^http:\/\//i.test(raw);
  const stripped = raw
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .trim()
    .toLowerCase();
  return { domain: stripped, explicitHttp };
}

function isFrameAllowed(headers) {
  const xfo = (headers.get("x-frame-options") || "").trim().toLowerCase();
  if (xfo === "deny" || xfo === "sameorigin") return false;

  const csp = (headers.get("content-security-policy") || "").toLowerCase();
  const match = csp.match(/frame-ancestors\s+([^;]+)/);
  if (match) {
    const sources = match[1].trim().split(/\s+/);
    if (!sources.includes("*")) return false;
  }
  return true;
}

async function probeUrl(url, method) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT);
  const start = Date.now();

  try {
    const res = await fetch(url, {
      method,
      signal: controller.signal,
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });
    const responseTime = Date.now() - start;
    // Drain/cancel body promptly on GET so sockets are released immediately
    await res.body?.cancel().catch(() => {});
    return {
      ok: true,
      statusCode: res.status,
      responseTime,
      frameable: isFrameAllowed(res.headers),
    };
  } catch (err) {
    return {
      ok: false,
      responseTime: Date.now() - start,
      isAbort: err?.name === "AbortError",
      error:
        err?.name === "AbortError"
          ? "Timeout (10s)"
          : err?.cause?.code || err?.message || "Connection failed",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function checkSingleUrl(url) {
  let probe = await probeUrl(url, "HEAD");

  // Many servers/CDNs reject HEAD with 400/403/405/501 even when GET returns 200
  if (probe.ok && [400, 403, 405, 501].includes(probe.statusCode)) {
    const getProbe = await probeUrl(url, "GET");
    if (getProbe.ok) probe = getProbe;
  }

  return probe;
}

async function checkSiteHealth(rawDomain) {
  const { domain, explicitHttp } = normalizeDomain(rawDomain);
  if (!domain) {
    return {
      domain: "",
      url: "",
      status: "down",
      statusCode: null,
      responseTime: 0,
      frameable: false,
      error: "Invalid domain",
    };
  }

  const primaryUrl = `${explicitHttp ? "http" : "https"}://${domain}`;
  let resolvedUrl = primaryUrl;
  let probe = await checkSingleUrl(primaryUrl);

  // If HTTPS fails for a non-timeout reason (e.g. SSL not yet configured), try HTTP fallback
  if (!probe.ok && !explicitHttp && !probe.isAbort) {
    const httpUrl = `http://${domain}`;
    const httpProbe = await checkSingleUrl(httpUrl);
    if (httpProbe.ok) {
      probe = httpProbe;
      resolvedUrl = httpUrl;
    }
  }

  if (!probe.ok) {
    return {
      domain,
      url: resolvedUrl,
      status: "down",
      statusCode: null,
      responseTime: probe.responseTime,
      frameable: false,
      error: probe.error,
    };
  }

  const { statusCode, responseTime, frameable } = probe;
  let status = "online";
  if (statusCode >= 400) {
    status = "error";
  } else if (responseTime > 5000) {
    status = "slow";
  }

  return {
    domain,
    url: resolvedUrl,
    status,
    statusCode,
    responseTime,
    frameable,
    error: null,
  };
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      try {
        results[current] = await fn(items[current], current);
      } catch (err) {
        results[current] = {
          domain: normalizeDomain(items[current]?.domain).domain,
          url: `https://${normalizeDomain(items[current]?.domain).domain}`,
          status: "down",
          statusCode: null,
          responseTime: 0,
          frameable: false,
          error: err?.message || "Check failed",
        };
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, worker);
  await Promise.all(workers);
  return results;
}

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const clients = await query("SELECT * FROM clients ORDER BY created_at DESC");

    if (!clients || clients.length === 0) {
      return NextResponse.json({
        sites: [],
        summary: { total: 0, online: 0, down: 0, slow: 0, error: 0 },
        checkedAt: new Date().toISOString(),
      });
    }

    const validClients = clients.filter((c) => c.domain && String(c.domain).trim());
    const healthResults = await mapWithConcurrency(
      validClients,
      CONCURRENCY_LIMIT,
      (client) => checkSiteHealth(client.domain)
    );

    const sites = validClients.map((client, idx) => {
      const health = healthResults[idx];
      return {
        id: client.id,
        name: client.client_name,
        domain: health.domain || client.domain,
        url: health.url || `https://${client.domain}`,
        phone: client.phone || null,
        logoUrl: client.logo_url || null,
        clientStatus: client.status,
        division: client.division || null,
        district: client.district || null,
        upazila: client.upazila || null,
        siteStatus: health.status,
        statusCode: health.statusCode,
        responseTime: health.responseTime,
        frameable: health.frameable,
        error: health.error,
      };
    });

    const statusPriority = { down: 0, error: 1, slow: 2, online: 3 };
    sites.sort((a, b) => {
      const pa = statusPriority[a.siteStatus] ?? 4;
      const pb = statusPriority[b.siteStatus] ?? 4;
      if (pa !== pb) return pa - pb;
      return (a.responseTime || 0) - (b.responseTime || 0);
    });

    const summary = {
      total: sites.length,
      online: sites.filter((s) => s.siteStatus === "online").length,
      down: sites.filter((s) => s.siteStatus === "down").length,
      slow: sites.filter((s) => s.siteStatus === "slow").length,
      error: sites.filter((s) => s.siteStatus === "error").length,
    };

    return NextResponse.json({
      sites,
      summary,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Website monitor error:", error);
    return NextResponse.json(
      { error: "Failed to check website statuses" },
      { status: 500 }
    );
  }
}
