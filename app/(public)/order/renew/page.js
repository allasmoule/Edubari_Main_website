import { redirect } from "next/navigation";

export default async function OrderRenewRedirectPage({ searchParams }) {
  const params = await searchParams;
  const domain = typeof params?.domain === "string" ? params.domain.trim() : "";
  if (domain) {
    redirect(`/payment-purchase?preferredDomain=${encodeURIComponent(domain)}&existing=true`);
  }
  redirect("/payment-purchase?existing=true");
}
