import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getAiPackages } from "@/lib/ai-database";
import { creditOnce } from "@/lib/ai-checkout-credit";
import { cleanDomain } from "@/lib/safe-redirect";

export async function POST(request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = new Stripe(secretKey);

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data?.object;
    if (session?.payment_status === "paid") {
      const domain = cleanDomain(session.metadata?.domain);
      const packageId = session.metadata?.package_id;
      if (domain && packageId) {
        const pkg = (await getAiPackages()).find((p) => p.id === packageId);
        if (pkg) {
          await creditOnce({
            domain,
            pkg,
            transactionId: session.id,
            paymentMethod: "stripe",
            userName: session.customer_details?.name || "Stripe Customer",
            userPhone: session.customer_details?.phone || "N/A",
          });
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
