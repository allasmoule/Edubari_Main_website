import crypto from "crypto";
import { NextResponse } from "next/server";
import { queryOne, withTransaction } from "@/lib/db";
import { authenticateErp } from "@/lib/erp-auth";
import { getAiPackages, getDomainCredits } from "@/lib/ai-database";

const VALID_FEATURES = new Set(["presentation", "question_maker", "batch_cover"]);

async function getMonthlyBundledLimit(clientId) {
  const row = await queryOne(
    `SELECT p.monthly_ai_credits
     FROM subscriptions s
     JOIN plans p ON s.plan_id = p.id
     WHERE s.client_id = ? AND s.is_current
     ORDER BY s.created_at DESC
     LIMIT 1`,
    [clientId]
  );
  return Math.max(0, Number(row?.monthly_ai_credits ?? 0));
}

async function getMonthlyBundledUsed(domain, runner = { queryOne }) {
  const row = await runner.queryOne(
    `SELECT COUNT(*) AS n
     FROM domain_ai_transactions
     WHERE domain = ?
       AND type = 'usage'
       AND description LIKE '[bundled]%'
       AND created_at >= date_trunc('month', NOW())`,
    [domain]
  );
  return Math.max(0, Number(row?.n ?? 0));
}

export async function GET(request) {
  const auth = await authenticateErp(request);
  if (auth.response) return auth.response;

  try {
    const { client } = auth;
    const [paid, monthlyBundledLimit, monthlyBundledUsed, packages] = await Promise.all([
      getDomainCredits(client.domain),
      getMonthlyBundledLimit(client.id),
      getMonthlyBundledUsed(client.domain),
      getAiPackages(),
    ]);

    return NextResponse.json({
      domain: client.domain,
      remainingCredits: paid.remainingCredits,
      totalCredits: paid.totalCredits,
      expiresAt: paid.expiresAt,
      isExpired: paid.isExpired,
      monthlyBundledLimit,
      monthlyBundledUsed,
      monthlyBundledRemaining: Math.max(0, monthlyBundledLimit - monthlyBundledUsed),
      packages: (packages || []).filter((p) => p.isActive !== false),
    });
  } catch (error) {
    console.error("[ERP AI Credits GET] Error:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await authenticateErp(request);
  if (auth.response) return auth.response;

  try {
    const { client, rawBody } = auth;
    if (client.status === "suspended") {
      return NextResponse.json({ error: "Account is suspended" }, { status: 403 });
    }

    let body;
    try {
      body = JSON.parse(rawBody || "{}");
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const feature = VALID_FEATURES.has(body.feature) ? body.feature : "presentation";
    const amount = Number(body.amount ?? 1);
    if (!Number.isInteger(amount) || amount < 1 || amount > 10) {
      return NextResponse.json({ error: "amount must be an integer between 1 and 10" }, { status: 400 });
    }

    const teacherId = String(body.teacherId || client.id).slice(0, 36);
    const teacherName = String(body.teacherName || client.client_name || "Teacher").slice(0, 255);
    const rawDesc = String(body.description || `AI ${feature} credit usage`).slice(0, 400);

    const outcome = await withTransaction(async (tx) => {
      const creditRow = await tx.queryOne(
        "SELECT * FROM domain_ai_credits WHERE domain = ? FOR UPDATE",
        [client.domain]
      );

      const notExpired =
        !creditRow?.expires_at || new Date(creditRow.expires_at).getTime() > Date.now();
      const currentPaid = notExpired ? Number(creditRow?.remaining_credits || 0) : 0;

      if (creditRow && currentPaid >= amount) {
        const nextRemaining = currentPaid - amount;
        await tx.execute(
          `UPDATE domain_ai_credits
           SET remaining_credits = ?,
               expires_at = CASE WHEN ? = 0 THEN NULL ELSE expires_at END
           WHERE domain = ?`,
          [nextRemaining, nextRemaining, client.domain]
        );

        await tx.execute(
          `INSERT INTO domain_ai_transactions
             (id, domain, teacher_id, teacher_name, type, feature, amount, description)
           VALUES (?, ?, ?, ?, 'usage', ?, ?, ?)`,
          [crypto.randomUUID(), client.domain, teacherId, teacherName, feature, amount, rawDesc]
        );

        return {
          status: 200,
          body: {
            ok: true,
            source: "paid",
            remainingCredits: nextRemaining,
          },
        };
      }

      const planLimit = await getMonthlyBundledLimit(client.id);
      const usedThisMonth = await getMonthlyBundledUsed(client.domain, tx);
      if (usedThisMonth + amount <= planLimit) {
        await tx.execute(
          `INSERT INTO domain_ai_transactions
             (id, domain, teacher_id, teacher_name, type, feature, amount, description)
           VALUES (?, ?, ?, ?, 'usage', ?, ?, ?)`,
          [
            crypto.randomUUID(),
            client.domain,
            teacherId,
            teacherName,
            feature,
            amount,
            `[bundled] ${rawDesc}`,
          ]
        );

        return {
          status: 200,
          body: {
            ok: true,
            source: "bundled",
            remainingCredits: currentPaid,
            monthlyBundledLimit: planLimit,
            monthlyBundledUsed: usedThisMonth + amount,
            monthlyBundledRemaining: Math.max(0, planLimit - (usedThisMonth + amount)),
          },
        };
      }

      return {
        status: 402,
        body: {
          error: "Insufficient AI credits",
          remainingCredits: currentPaid,
          monthlyBundledLimit: planLimit,
          monthlyBundledUsed: usedThisMonth,
        },
      };
    });

    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (error) {
    console.error("[ERP AI Credits POST] Error:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
