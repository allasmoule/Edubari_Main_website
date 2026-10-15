import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const filterDivision = searchParams.get("division")?.trim() || "";
    const filterDistrict = searchParams.get("district")?.trim() || "";
    const filterUpazila = searchParams.get("upazila")?.trim() || "";
    const filterStatus = searchParams.get("status")?.trim().toLowerCase() || "all";

    // Fetch clients
    const clients = await query("SELECT * FROM clients ORDER BY created_at DESC");
    const subscriptions = await query("SELECT * FROM subscriptions WHERE is_current = TRUE");
    const plans = await query("SELECT * FROM plans");
    const erpConns = await query("SELECT * FROM erp_connections");

    const plansMap = {};
    (plans || []).forEach((p) => {
      plansMap[p.id] = p;
    });

    const subsMap = {};
    (subscriptions || []).forEach((s) => {
      subsMap[s.client_id] = {
        ...s,
        plan: plansMap[s.plan_id] || null,
      };
    });

    const erpMap = {};
    (erpConns || []).forEach((conn) => {
      erpMap[conn.client_id] = conn;
    });

    const now = new Date();

    const items = (clients || []).map((client) => {
      const sub = subsMap[client.id] || null;
      const erp = erpMap[client.id] || null;

      let subStatus = "no_subscription";
      let remainingDays = null;
      let expireDate = null;
      let isGrace = false;

      if (sub && sub.end_date) {
        const endDate = new Date(sub.end_date);
        expireDate = sub.end_date;
        const diffMs = endDate.getTime() - now.getTime();
        remainingDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (remainingDays > 7) {
          subStatus = "active";
        } else if (remainingDays >= 0) {
          subStatus = "expiring_soon";
        } else {
          // Check grace period
          if (sub.grace_end_date && new Date(sub.grace_end_date) > now) {
            subStatus = "grace_period";
            isGrace = true;
          } else {
            subStatus = "expired";
          }
        }
      }

      // Check live heartbeat
      let isOnline = false;
      let lastPingAgo = "Never";
      let lastPingMs = null;

      if (erp?.last_ping_at) {
        const lastPing = new Date(erp.last_ping_at);
        lastPingMs = now.getTime() - lastPing.getTime();
        const diffMinutes = Math.floor(lastPingMs / (1000 * 60));

        // Online if pinged within the last 15 minutes
        if (diffMinutes < 15 && erp.connection_status === "connected") {
          isOnline = true;
        }

        if (diffMinutes < 1) {
          lastPingAgo = "Just now (এইমাত্র)";
        } else if (diffMinutes < 60) {
          lastPingAgo = `${diffMinutes}m ago (${diffMinutes} মি. আগে)`;
        } else {
          const diffHours = Math.floor(diffMinutes / 60);
          if (diffHours < 24) {
            lastPingAgo = `${diffHours}h ago (${diffHours} ঘণ্টা আগে)`;
          } else {
            const diffDays = Math.floor(diffHours / 24);
            lastPingAgo = `${diffDays}d ago (${diffDays} দিন আগে)`;
          }
        }
      }

      return {
        id: client.id,
        client_name: client.client_name,
        domain: client.domain,
        phone: client.phone || "-",
        logo_url: client.logo_url || null,
        client_status: client.status,
        client_type: client.client_type,
        erp_api_token: client.erp_api_token,
        division: client.division || null,
        district: client.district || null,
        upazila: client.upazila || null,
        address: client.address || null,
        created_at: client.created_at,
        subscription: sub,
        plan: sub?.plan || null,
        subStatus,
        remainingDays,
        expireDate,
        isGrace,
        erp_connection: erp
          ? {
              id: erp.id,
              connection_status: erp.connection_status,
              last_ping_at: erp.last_ping_at,
              laravel_version: erp.laravel_version || "N/A",
              erp_version: erp.erp_version || "N/A",
            }
          : null,
        isOnline,
        lastPingAgo,
      };
    });

    // Compute Global Summary before filtering
    const summary = {
      total: items.length,
      online: items.filter((i) => i.isOnline).length,
      active: items.filter((i) => i.subStatus === "active" || i.subStatus === "expiring_soon").length,
      expiringSoon: items.filter((i) => i.subStatus === "expiring_soon").length,
      expired: items.filter((i) => i.subStatus === "expired" || i.subStatus === "grace_period").length,
      offline: items.filter((i) => !i.isOnline).length,
    };

    // Apply Filters
    let filtered = items;

    if (filterDivision) {
      filtered = filtered.filter(
        (i) =>
          i.division &&
          (i.division.toLowerCase() === filterDivision.toLowerCase() ||
            i.division === filterDivision)
      );
    }

    if (filterDistrict) {
      filtered = filtered.filter(
        (i) =>
          i.district &&
          (i.district.toLowerCase() === filterDistrict.toLowerCase() ||
            i.district === filterDistrict)
      );
    }

    if (filterUpazila) {
      filtered = filtered.filter(
        (i) =>
          i.upazila &&
          (i.upazila.toLowerCase() === filterUpazila.toLowerCase() ||
            i.upazila === filterUpazila)
      );
    }

    if (filterStatus && filterStatus !== "all") {
      if (filterStatus === "online") {
        filtered = filtered.filter((i) => i.isOnline);
      } else if (filterStatus === "offline") {
        filtered = filtered.filter((i) => !i.isOnline);
      } else if (filterStatus === "active") {
        filtered = filtered.filter((i) => i.subStatus === "active");
      } else if (filterStatus === "expiring") {
        filtered = filtered.filter((i) => i.subStatus === "expiring_soon");
      } else if (filterStatus === "expired") {
        filtered = filtered.filter((i) => i.subStatus === "expired" || i.subStatus === "grace_period");
      }
    }

    if (search) {
      filtered = filtered.filter((i) => {
        const text = `${i.client_name} ${i.domain} ${i.phone} ${i.division} ${i.district} ${i.upazila}`.toLowerCase();
        return text.includes(search);
      });
    }

    return NextResponse.json({
      summary,
      clients: filtered,
    });
  } catch (error) {
    console.error("Live subscriptions error:", error);
    return NextResponse.json(
      { error: "Failed to fetch live subscriptions" },
      { status: 500 }
    );
  }
}
