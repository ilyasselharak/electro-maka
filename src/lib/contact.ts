/**
 * Contact details are empty until the owner fills them in Admin → Paramètres. An empty or obviously
 * fake number (all zeros) must never be shown, linked or sent to Google.
 */
export const isRealPhone = (value: string | null | undefined): boolean => {
  const digits = (value ?? "").replace(/\D/g, "").replace(/^(?:212|0)/, "");
  return /^[5-7]\d{8}$/.test(digits) && !/^[5-7]0{8}$/.test(digits);
};

/** True when at least one way to reach the shop exists. */
export const hasContact = (s: { whatsapp: string; phone: string; email: string }) => isRealPhone(s.whatsapp) || isRealPhone(s.phone) || Boolean(s.email);
