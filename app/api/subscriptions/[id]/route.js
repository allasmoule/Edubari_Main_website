import { NextResponse } from "next/server";
import { queryOne, execute, withTransaction, isUniqueViolation } from "@/lib/db";
import crypto from "crypto";
import { requireAdmin } from "@/lib/auth";
import { cleanDomain } from "@/lib/safe-redirect";
import { GRACE_DAYS, newInvoice } from "@/lib/subscription-billing";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * GET /api/subscriptions/:id
 * Fetch a single subscription request by ID.
 */
export async function GET(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;

    const row = await queryOne("SELECT * FROM subscription_requests WHERE id = ?", [id]);
    if (!row) {
      return NextResponse.json({ error: "Subscription request not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...row,
      _id: row.id,
      adminStatus: row.verified ? "reviewed" : "pending",
    });
  } catch (error) {
    console.error("Error fetching subscription request:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * PATCH /api/subscriptions/:id
 * Approve/verify a subscription request.
 * On approval, auto-creates or renews the client + active subscription — all in one transaction,
 * so a failure half way never leaves a school without a current subscription.
 */
export async function PATCH(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const body = await request.json();

    const result = await withTransaction(async (tx) => {
      // Lock the request
      const reqData = await tx.queryOne("SELECT * FROM subscription_requests WHERE id = ? FOR UPDATE", [id]);
      if (!reqData) return { status: 404, body: { error: "Subscription request not found" } };

      const updates = [];
      const values = [];

      if (body.institution_name !== undefined || body.institutionName !== undefined) {
        updates.push("institution_name = ?");
        values.push(body.institution_name || body.institutionName);
      }
      if (body.full_name !== undefined || body.fullName !== undefined) {
        updates.push("full_name = ?");
        values.push(body.full_name || body.fullName);
      }
      if (body.email !== undefined) {
        updates.push("email = ?");
        values.push(body.email);
      }
      if (body.phone !== undefined) {
        updates.push("phone = ?");
        values.push(body.phone || null);
      }
      if (body.preferred_domain !== undefined || body.preferredDomain !== undefined) {
        const rawDomain = body.preferred_domain || body.preferredDomain;
        const cleaned = cleanDomain(rawDomain);
        if (!cleaned) return { status: 400, body: { error: "Enter a valid domain" } };
        updates.push("preferred_domain = ?");
        values.push(cleaned);
      }
      if (body.address !== undefined) {
        updates.push("address = ?");
        values.push(body.address || null);
      }
      if (body.payment_method !== undefined || body.paymentMethod !== undefined) {
        updates.push("payment_method = ?");
        values.push(body.payment_method || body.paymentMethod || null);
      }
      if (body.transaction_id !== undefined || body.transactionId !== undefined) {
        const rawTxId = body.transaction_id !== undefined ? body.transaction_id : body.transactionId;
        const cleanedTxId = typeof rawTxId === "string" && rawTxId.trim() ? rawTxId.trim() : null;
        updates.push("transaction_id = ?");
        values.push(cleanedTxId);
      }
      if (body.selected_plan_id !== undefined || body.selectedPlanId !== undefined) {
        updates.push("selected_plan_id = ?");
        values.push(body.selected_plan_id || body.selectedPlanId || null);
      }
      if (body.selected_plan_name !== undefined || body.selectedPlanName !== undefined) {
        updates.push("selected_plan_name = ?");
        values.push(body.selected_plan_name || body.selectedPlanName || null);
      }
      if (body.selected_plan_duration !== undefined || body.selectedPlanDuration !== undefined) {
        const dur = body.selected_plan_duration !== undefined ? body.selected_plan_duration : body.selectedPlanDuration;
        updates.push("selected_plan_duration = ?");
        values.push(dur !== "" && dur !== null ? Number(dur) : null);
      }
      if (body.selected_plan_price !== undefined || body.selectedPlanPrice !== undefined) {
        const pr = body.selected_plan_price !== undefined ? body.selected_plan_price : body.selectedPlanPrice;
        updates.push("selected_plan_price = ?");
        values.push(pr !== "" && pr !== null ? Number(pr) : null);
      }
      // Check whether approval & client activation should run
      const requestedApproval =
        body.action === "approve" ||
        body.approveAndActivate === true ||
        (body.verified === true && !reqData.verified && !body.isEditOnly) ||
        (body.adminStatus === "reviewed" && !reqData.verified && !body.isEditOnly);

      if (!requestedApproval) {
        if (body.verified !== undefined) {
          updates.push("verified = ?");
          values.push(Boolean(body.verified));
        } else if (body.adminStatus === "reviewed") {
          updates.push("verified = ?");
          values.push(true);
        }
      }
      if (body.submitted_at !== undefined || body.submittedAt !== undefined) {
        const subDate = body.submitted_at || body.submittedAt;
        if (subDate) {
          updates.push("submitted_at = ?");
          values.push(new Date(subDate));
        }
      }

      let updatedReq = reqData;
      if (updates.length > 0) {
        values.push(id);
        updatedReq = await tx.queryOne(
          `UPDATE subscription_requests SET ${updates.join(", ")} WHERE id = ? RETURNING *`,
          values
        );
      }

      if (requestedApproval) {
        // Plan: by id, else by name (older orders only stored the name)
        let plan = updatedReq.selected_plan_id
          ? await tx.queryOne("SELECT * FROM plans WHERE id = ?", [updatedReq.selected_plan_id])
          : null;
        if (!plan && updatedReq.selected_plan_name) {
          plan = await tx.queryOne("SELECT * FROM plans WHERE plan_name = ? LIMIT 1", [updatedReq.selected_plan_name]);
        }

        if (!plan) {
          // No plan to activate — just mark it reviewed (manual follow-up)
          updatedReq = await tx.queryOne("UPDATE subscription_requests SET verified = TRUE WHERE id = ? RETURNING *", [id]);
          return { body: { message: "Subscription marked as reviewed (no matching plan found)", subscription: updatedReq } };
        }

        const resolvedClientType = plan.plan_type === "school_erp" ? "school_erp" : "single_teacher";

        const domain = cleanDomain(updatedReq.preferred_domain);
        if (!domain || domain === "n/a") {
          return { status: 400, body: { error: "This request has no valid domain" } };
        }

        const existingClient = await tx.queryOne("SELECT * FROM clients WHERE domain = ? FOR UPDATE", [domain]);
        const start = new Date();
        let durationDays = Number(plan.duration_days) || 30;
        let clientId;

        if (existingClient) {
          // --- RENEWAL / EXTENSION: carry over the remaining days of the current term ---
          clientId = existingClient.id;
          const activeSub = await tx.queryOne(
            "SELECT * FROM subscriptions WHERE client_id = ? AND is_current LIMIT 1 FOR UPDATE",
            [clientId]
          );
          if (activeSub) {
            const remainingMs = new Date(activeSub.end_date).getTime() - start.getTime();
            if (remainingMs > 0) durationDays += Math.ceil(remainingMs / DAY_MS);
            await tx.execute("UPDATE subscriptions SET is_current = FALSE WHERE client_id = ? AND is_current", [clientId]);
          }
          await tx.execute(
            "UPDATE clients SET status = 'active', client_name = COALESCE(?, client_name), phone = COALESCE(?, phone) WHERE id = ?",
            [updatedReq.institution_name, updatedReq.phone || null, clientId]
          );
        } else {
          clientId = crypto.randomUUID();
          const erpToken = crypto.randomBytes(32).toString("hex");
          const erpSecret = crypto.randomBytes(32).toString("hex");
          await tx.execute(
            `INSERT INTO clients (id, client_name, domain, phone, status, client_type, erp_api_token, erp_secret)
             VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
            [clientId, updatedReq.institution_name, domain, updatedReq.phone || null, resolvedClientType, erpToken, erpSecret]
          );
          await tx.execute(
            `INSERT INTO erp_connections (id, client_id, domain, erp_api_token, connection_status)
             VALUES (?, ?, ?, ?, 'pending')`,
            [crypto.randomUUID(), clientId, domain, erpToken]
          );
        }

        const end = new Date(start.getTime() + durationDays * DAY_MS);
        const grace = new Date(end.getTime() + GRACE_DAYS * DAY_MS);
        const subId = crypto.randomUUID();
        await tx.execute(
          `INSERT INTO subscriptions (id, client_id, plan_id, start_date, end_date, grace_end_date, is_current, payment_status)
           VALUES (?, ?, ?, ?, ?, ?, TRUE, 'paid')`,
          [subId, clientId, plan.id, start, end, grace]
        );

        await tx.execute(
          `INSERT INTO subscription_payments
             (id, client_id, plan_id, subscription_id, method, source, channel, periods, amount, currency, status,
              merchant_invoice, recorded_by, note, period_start, period_end, completed_at)
           VALUES (?, ?, ?, ?, 'manual', 'admin', 'request_approval', 1, ?, 'BDT', 'completed', ?, ?, ?, ?, ?, NOW())`,
          [crypto.randomUUID(), clientId, plan.id, subId, (Number(plan.price) || 0).toFixed(2), newInvoice(), auth.user.id,
            `Subscription request ${id} approved`, start, end]
        );

        updatedReq = await tx.queryOne("UPDATE subscription_requests SET verified = TRUE WHERE id = ? RETURNING *", [id]);
        return { body: { message: "Subscription approved and activated successfully", subscription: updatedReq } };
      }

      // If already verified and details changed, sync existing client record if domain matches
      if (reqData.verified) {
        const oldDomain = cleanDomain(reqData.preferred_domain);
        const newDomain = cleanDomain(updatedReq.preferred_domain);
        const existingClient = await tx.queryOne("SELECT * FROM clients WHERE domain = ? LIMIT 1", [oldDomain]);
        if (existingClient) {
          await tx.execute(
            "UPDATE clients SET client_name = COALESCE(?, client_name), domain = COALESCE(?, domain), phone = COALESCE(?, phone) WHERE id = ?",
            [updatedReq.institution_name, newDomain || oldDomain, updatedReq.phone || null, existingClient.id]
          );
          if (newDomain && newDomain !== oldDomain) {
            await tx.execute("UPDATE erp_connections SET domain = ? WHERE client_id = ?", [newDomain, existingClient.id]);
          }
        }
      }

      return { body: { message: "Subscription request updated successfully", subscription: updatedReq } };
    });

    const { subscription } = result.body;
    if (subscription) {
      result.body.subscription = {
        ...subscription,
        _id: subscription.id,
        adminStatus: subscription.verified ? "reviewed" : "pending",
      };
    }
    return NextResponse.json(result.body, { status: result.status || 200 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json({ error: "This domain or transaction ID is already registered" }, { status: 409 });
    }
    console.error("Error updating subscription:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * DELETE /api/subscriptions/:id
 */
export async function DELETE(request, { params }) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const { id } = await params;
    const existing = await queryOne("SELECT id FROM subscription_requests WHERE id = ?", [id]);
    if (!existing) {
      return NextResponse.json({ error: "Subscription request not found" }, { status: 404 });
    }

    await execute("DELETE FROM subscription_requests WHERE id = ?", [id]);
    return NextResponse.json({ message: "Subscription request deleted" });
  } catch (error) {
    console.error("Error deleting subscription request:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
