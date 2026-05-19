import type { LegacyRedirect } from './legacy-redirects'

type LegacyRedirectRule = {
  redirect: { to: string; statusCode: 301 }
}

/** Nitro routeRules entries for legacy 301 redirects. Skips duplicate `from` keys (first wins). */
export function buildLegacyRouteRules(redirects: LegacyRedirect[]): Record<string, LegacyRedirectRule> {
  const rules: Record<string, LegacyRedirectRule> = {}

  for (const { from, to } of redirects) {
    if (!from.startsWith('/') || !to.startsWith('/')) continue
    if (rules[from]) continue
    rules[from] = { redirect: { to, statusCode: 301 } }
  }

  return rules
}
