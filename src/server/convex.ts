import "server-only";
import { convexBetterAuthNextJs } from "@convex-dev/better-auth/nextjs";

const clean = (value: string | undefined) => value?.trim().replace(/\/+$/, "") || undefined;

export const convexUrl = clean(process.env.NEXT_PUBLIC_CONVEX_URL);
const siteFromEnv = clean(process.env.NEXT_PUBLIC_CONVEX_SITE_URL);
/** A cloud deployment ends in .convex.site; the local development backend is http://127.0.0.1:<port>. */
const validSite = (u: string | undefined) => Boolean(u && (u.endsWith(".convex.site") || /^http:\/\/127\.0\.0\.1:\d+$/.test(u)));
export const convexSiteUrl = validSite(siteFromEnv) ? siteFromEnv : convexUrl?.replace(/\.convex\.cloud$/, ".convex.site");

/** True when the storefront is connected to its Convex deployment. */
export const hasConvex = Boolean(convexUrl);

const auth = convexUrl && convexSiteUrl ? convexBetterAuthNextJs({ convexUrl, convexSiteUrl }) : null;

export const authHandler = auth?.handler ?? null;
export const fetchAuthQuery = auth?.fetchAuthQuery;
export const fetchAuthMutation = auth?.fetchAuthMutation;
export const getToken = auth?.getToken;
