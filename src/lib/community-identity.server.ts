// Web Crypto only: compatible with the app's server runtime.
const encoder = new TextEncoder();
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
async function key(secret: string) {
  if (secret.length < 32) throw new Error("Anonymous session signing is not configured.");
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}
export async function hashPrivateIdentity(value: string, secret: string) {
  return hex(
    new Uint8Array(await crypto.subtle.sign("HMAC", await key(secret), encoder.encode(value))),
  );
}
export async function issueVoterCookie(secret: string) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  return `${token}.${await hashPrivateIdentity(`voter:${token}`, secret)}`;
}
export async function verifyVoterCookie(cookie: string | undefined, secret: string) {
  if (!cookie || !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(cookie)) return null;
  const [token, signature] = cookie.split(".");
  if (!token || !signature) return null;
  const bytes = Uint8Array.from(signature.match(/../g) ?? [], (pair) => parseInt(pair, 16));
  const valid = await crypto.subtle.verify(
    "HMAC",
    await key(secret),
    bytes,
    encoder.encode(`voter:${token}`),
  );
  return valid ? hashPrivateIdentity(`identity:${token}`, secret) : null;
}
