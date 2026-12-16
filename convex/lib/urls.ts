/** A path of this site. "//host" and "/\\host" look like paths but browsers open another site. */
export const isSitePath = (s: string) => /^\/(?![/\\])[^\s\\]*$/.test(s);

/** Photo or video the shop can display: a file of the site or an upload to its own Convex storage. */
export const isMediaUrl = (s: string) => {
  const cloud = process.env.CONVEX_CLOUD_URL;
  return isSitePath(s) || Boolean(cloud && s.startsWith(`${cloud}/api/storage/`));
};

/** True when following `to` from `from` comes back to `from` (A → B → A). */
export function redirectLoops(from: string, to: string, rules: { from: string; to: string }[]) {
  const next = new Map(rules.map((r) => [r.from, r.to]));
  next.set(from, to);
  const seen = new Set<string>();
  for (let at: string | undefined = from; at !== undefined; at = next.get(at.split(/[?#]/)[0])) {
    if (seen.has(at)) return true;
    seen.add(at);
  }
  return false;
}
