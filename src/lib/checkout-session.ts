/** Checkout data kept in this browser tab only (sessionStorage), never in a URL. */
const read = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null) => {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {}
};

const REQUEST = "maka-order-request";
const tokenKey = (number: string) => `maka-order:${number}`;

/** Same id until an order succeeds, so that a form sent twice (even after a reload) gives one order. */
export function orderRequestId(): string {
  const saved = read(REQUEST);
  if (saved) return saved;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  write(REQUEST, id);
  return id;
}

/**
 * Keeps the secret of a placed order for its confirmation page. It is not put in the address:
 * analytics tools receive the full address of every page.
 */
export function rememberOrder(number: string, token: string) {
  write(tokenKey(number), token);
  write(REQUEST, null);
}

export const orderToken = (number: string) => read(tokenKey(number)) ?? "";
