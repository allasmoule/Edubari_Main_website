import { queryOne } from "@/lib/db";
import { cleanDomain } from "@/lib/safe-redirect";

/**
 * Only returns a normalized domain if it belongs to a registered client in PostgreSQL.
 * Returns null for unknown/attacker-supplied domains so safeRedirectUrl never trusts them.
 */
export async function resolveTrustedClientDomain(domain) {
  const cleaned = cleanDomain(domain);
  if (!cleaned) return null;
  try {
    const row = await queryOne("SELECT domain FROM clients WHERE LOWER(domain) = ? LIMIT 1", [cleaned]);
    return row?.domain ? cleanDomain(row.domain) : null;
  } catch {
    return null;
  }
}
