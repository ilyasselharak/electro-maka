export const SITE = {
  name: "Electro Maka",
  nameAr: "إلكترو ماكا",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3300").replace(/\/+$/, ""),
  slogan: { fr: "Voir dedans avant d'acheter.", ar: "شوف من الداخل قبل ما تشري." },
  currency: "MAD",
  country: "MA",
} as const;

/** Absolute URL of a site path; already absolute URLs (uploaded photos) are returned unchanged. */
export const absoluteUrl = (path = "/") => /^https?:\/\//.test(path) ? path : `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
