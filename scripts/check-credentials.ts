import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { encoding: "utf8" },
).split("\0");
const publicKeys = new Set([
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_PROJECT_ID",
  "VITE_SUPABASE_PUBLISHABLE_KEY",
  "VITE_SUPABASE_ANON_KEY",
]);
const patterns: Array<[string, RegExp]> = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["private backend key", /sb_secret_[A-Za-z0-9_-]{16,}/],
  ["provider secret", /\b(?:sk_live_|sk_test_|ghp_|github_pat_|xox[baprs]-)[A-Za-z0-9_-]{16,}/],
  ["cloud access key", /\bAKIA[A-Z0-9]{16}\b/],
];
let found = 0;
for (const file of new Set(files)) {
  if (!file || /(?:bun\.lock|protocols\.json)$/.test(file)) continue;
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  if (text.includes("\0")) continue;
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    let reason = patterns.find(([, pattern]) => pattern.test(line))?.[0];
    for (const token of line.match(/[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}/g) ??
      []) {
      try {
        const role = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString())[
          "role"
        ];
        if (role === "service_role" || role === "supabase_admin") reason = "privileged JWT";
      } catch {
        /* Not a JWT. */
      }
    }
    if (file === ".env") {
      const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/);
      if (match && !publicKeys.has(match[1] ?? "") && (match[2] ?? "").replace(/["']/g, "").trim())
        reason = "unexpected non-public configuration";
    }
    if (reason) {
      console.error(`${file}:${index + 1}: ${reason} detected (value redacted)`);
      found++;
    }
  });
}
if (found) {
  console.error(
    "Credential check failed. Remove and rotate exposed private credentials before sharing.",
  );
  process.exit(1);
}
console.log(
  "Credential check passed: no supported private credential patterns found in current source. Public backend configuration is allowed.",
);
