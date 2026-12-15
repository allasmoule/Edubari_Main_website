import { NextResponse } from "next/server";
import crypto from "crypto";
import Stripe from "stripe";
import { getAiPackages } from "@/lib/ai-database";
import { creditOnce } from "@/lib/ai-checkout-credit";
import { getAdmin } from "@/lib/auth";
import { cleanDomain, safeRedirectUrl, withParams } from "@/lib/safe-redirect";
import { resolveTrustedClientDomain } from "@/lib/trusted-client";

/**
 * AI credit payment callbacks.
 *
 * POST — server-to-server notification from a payment gateway. It is accepted only when it is
 *        signed with AI_GATEWAY_WEBHOOK_SECRET (header X-Edubari-Signature = hex HMAC-SHA256 of
 *        the raw body) or sent by a signed-in admin. Credits and price always come from the
 *        package on the server, and one transaction ID can credit only once.
 * GET  — Stripe success redirect. The paid session itself says which domain/package it was for.
 */

function validWebhookSignature(rawBody, signature) {
  const secret = process.env.AI_GATEWAY_WEBHOOK_SECRET;
  if (!secret || secret.length < 32 || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(String(signature).toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signed = validWebhookSignature(rawBody, request.headers.get("x-edubari-signature"));
    if (!signed && !(await getAdmin(request))) {
      return NextResponse.json({ error: "Unauthorized payment notification" }, { status: 401 });
    }

    let payload;
    try {
      payload = JSON.parse(rawBody || "{}");
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const domain = cleanDomain(payload.domain);
    const transactionId = String(payload.transactionId || "").trim().slice(0, 100);
    if (!domain || !payload.packageId || !transactionId) {
      return NextResponse.json({ error: "Missing required parameters (domain, packageId, transactionId)" }, { status: 400 });
    }
    const pkg = (await getAiPackages()).find((p) => p.id === payload.packageId);
    if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

    const result = await creditOnce({
      domain,
      pkg,
      transactionId,
      paymentMethod: String(payload.paymentMethod || "gateway").slice(0, 50),
      userName: payload.userName,
      userPhone: payload.userPhone,
    });

    return NextResponse.json({
      success: true,
      duplicate: result.duplicate,
      message: result.duplicate ? "Transaction already processed." : "Callback processed successfully. Domain wallet credited.",
      transactionId,
    });
  } catch (error) {
    console.error("Error processing payment callback:", error.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const requestedTrustedDomain = await resolveTrustedClientDomain(searchParams.get("domain"));
  // Only ever send the customer to a registered client site or this website
  const fallback = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const redirectBase = safeRedirectUrl(searchParams.get("redirect_url"), { domain: requestedTrustedDomain }) || fallback;

  if (!sessionId || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.redirect(withParams(redirectBase, { payment: "failed" }));
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const domain = cleanDomain(session.metadata?.domain);
    const packageId = session.metadata?.package_id;

    if (session.payment_status !== "paid" || !domain || !packageId) {
      return NextResponse.redirect(withParams(redirectBase, { payment: "failed" }));
    }
    const pkg = (await getAiPackages()).find((p) => p.id === packageId);
    if (!pkg) return NextResponse.redirect(withParams(redirectBase, { payment: "failed" }));

    await creditOnce({
      domain,
      pkg,
      transactionId: sessionId,
      paymentMethod: "stripe",
      userName: session.customer_details?.name || "Stripe Customer",
      userPhone: session.customer_details?.phone || "N/A",
    });

    const trustedDomain = await resolveTrustedClientDomain(domain);
    const successBase = safeRedirectUrl(searchParams.get("redirect_url"), { domain: trustedDomain }) || fallback;
    return NextResponse.redirect(withParams(successBase, { payment: "success", txn_id: sessionId, credits_added: pkg.credits }));
  } catch (error) {
    console.error("Error processing Stripe success callback:", error.message);
    return NextResponse.redirect(withParams(redirectBase, { payment: "error" }));
  }
}
