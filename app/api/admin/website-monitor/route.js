import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

/**
 * Website Live Monitor API
 *
 * Fetches all active clients and performs parallel health checks against
 * their domains. Returns status info sorted with errors/down sites first.
 */

const HEALTH_CHECK_TIMEOUT = 10_000; // 10 seconds

async function checkSiteHealth(domain) {
  const url = `https://${domain}`;
  const start = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT);

    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "EduBari-Monitor/1.0",
      },
    });

    clearTimeout(timeoutId);
    const responseTime = Date.now() - start;
    const statusCode = res.status;

    let status = "online";
    if (statusCode >= 500) {
      status = "error";
    } else if (statusCode >= 400 && statusCode < 500) {
      status = "error";
    } else if (responseTime > 5000) {
      status = "slow";
    }

    return {
      status,
      statusCode,
      responseTime,
      error: null,
    };
  } catch (err) {
    const responseTime = Date.now() - start;
    return {
      status: "down",
      statusCode: null,
      responseTime,
      error: err.name === "AbortError" ? "Timeout (10s)" : (err.message || "Connection failed"),
    };
  }
}

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    // Fetch clients with active status
    const clients = await query(
      "SELECT id, client_name, domain, phone, logo_url, status, division, district, upazila FROM clients ORDER BY created_at DESC"
    );

    if (!clients || clients.length === 0) {
      return NextResponse.json({
        sites: [],
        summary: { total: 0, online: 0, down: 0, slow: 0, error: 0 },
        checkedAt: new Date().toISOString(),
      });
    }

    // Filter only clients that have a domain
    const validClients = clients.filter((c) => c.domain && c.domain.trim());

    // Perform parallel health checks for all domains
    const healthChecks = await Promise.allSettled(
      validClients.map((client) => checkSiteHealth(client.domain))
    );

    // Merge client info with health check results
    const sites = validClients.map((client, idx) => {
      const result = healthChecks[idx];
      const health =
        result.status === "fulfilled"
          ? result.value
          : { status: "down", statusCode: null, responseTime: 0, error: "Check failed" };

      return {
        id: client.id,
        name: client.client_name,
        domain: client.domain,
        url: `https://${client.domain}`,
        phone: client.phone || null,
        logoUrl: client.logo_url || null,
        clientStatus: client.status,
        division: client.division || null,
        district: client.district || null,
        upazila: client.upazila || null,
        // Health check results
        siteStatus: health.status,
        statusCode: health.statusCode,
        responseTime: health.responseTime,
        error: health.error,
      };
    });

    // Sort: down first, then errors, then slow, then online
    const statusPriority = { down: 0, error: 1, slow: 2, online: 3 };
    sites.sort((a, b) => {
      const pa = statusPriority[a.siteStatus] ?? 4;
      const pb = statusPriority[b.siteStatus] ?? 4;
      if (pa !== pb) return pa - pb;
      return (a.responseTime || 0) - (b.responseTime || 0);
    });

    // Compute summary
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
