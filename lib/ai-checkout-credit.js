import { queryOne, isUniqueViolation } from "@/lib/db";
import { createAiPurchaseRequest, updatePurchaseRequestStatus } from "@/lib/ai-database";
import { sendPaymentNotificationEmail } from "@/lib/email";

/** Credit a domain once per transaction ID (approves existing pending rows; skips already-approved rows). */
export async function creditOnce({ domain, pkg, transactionId, paymentMethod, userName, userPhone }) {
  const existing = await queryOne("SELECT id, status FROM ai_purchase_requests WHERE transaction_id = ?", [transactionId]);
  if (existing) {
    if (existing.status === "approved") {
      return { duplicate: true, request: existing };
    }
    if (existing.status === "pending") {
      const approved = await updatePurchaseRequestStatus(existing.id, "approved");
      sendPaymentNotificationEmail({
        invoice: existing.id,
        trxId: transactionId,
        method: paymentMethod,
        amount: pkg.price,
        domain,
        planName: `${pkg.name} (${pkg.credits} AI Credits)`,
        status: "approved",
      }).catch((mailErr) => {
        console.error("AI payment callback email error:", mailErr.message);
      });
      return { duplicate: false, request: approved };
    }
    return { duplicate: true, request: existing };
  }

  let req;
  try {
    req = await createAiPurchaseRequest({
      domain,
      userName: userName || "Automated Gateway",
      userPhone: userPhone || "N/A",
      packageId: pkg.id,
      packageName: pkg.name,
      credits: pkg.credits,
      price: pkg.price,
      currency: pkg.currency || "BDT",
      paymentMethod,
      transactionId,
      status: "pending",
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const winner = await queryOne("SELECT id, status FROM ai_purchase_requests WHERE transaction_id = ?", [transactionId]);
    if (winner?.status === "pending") {
      const approved = await updatePurchaseRequestStatus(winner.id, "approved");
      return { duplicate: false, request: approved };
    }
    return { duplicate: true, request: winner };
  }

  await updatePurchaseRequestStatus(req.id, "approved");

  sendPaymentNotificationEmail({
    invoice: req.id,
    trxId: transactionId,
    method: paymentMethod,
    amount: pkg.price,
    domain,
    planName: `${pkg.name} (${pkg.credits} AI Credits)`,
    status: "approved",
  }).catch((mailErr) => {
    console.error("AI payment callback email error:", mailErr.message);
  });

  return { duplicate: false, request: { ...req, status: "approved" } };
}
