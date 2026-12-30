# Security policy

## Report a vulnerability

Do not disclose an exploit, token or private customer information in a public issue. If the repository enables GitHub private vulnerability reporting, use its Security → Advisories → Report a vulnerability flow. Otherwise request a private reporting channel from the repository maintainer without posting the exploit or credentials. No maintainer email is configured in this project.

## Intended access

- Community dapp names, websites, descriptions, categories, ecosystems, public creator names/links, timestamps, vote totals and listing statuses are public by design.
- Individual vote identities and request-limit identities are private. Row-level security is enabled and public roles have no access to these tables.
- Public roles cannot write listings, vote counts, votes or request counters directly. Narrow server handlers validate inputs and use the app's server credentials.
- The service role bypasses row-level security. It must never enter a browser bundle or a `VITE_` environment variable.

## Anonymous voting

The cookie is signed with a server-only random secret, HTTP-only, secure, partitioned, and scoped to the app. Forged identifiers fail signature verification. Votes use a keyed hash of the identifier; raw cookie values are not stored in public records. Responses containing vote state are private and not cacheable.

Network limits use a keyed hash, not a raw network address. On independent hosting, ensure the proxy overwrites `cf-connecting-ip`; do not accept a visitor-controlled forwarding header. Shared networks may share limits. If your proxy does not provide trustworthy client addresses, configure trusted address handling before launch. This is abuse friction, not bot-proof or one-human-one-vote voting.

## Credentials

Run `bun run check:credentials` before sharing source. It checks current tracked and untracked source for common private key formats and high-risk token patterns without printing their values. It also rejects nonempty unexpected values in the platform `.env`.

The guard is not a comprehensive secret scanner and does not audit historical commits, provider settings or every token format. Enable repository secret scanning where available. If a real private credential is ever exposed, rotate it through the issuing service before distributing the repository; deleting its current line does not revoke it.

Public backend URLs and publishable keys are expected in a web app. Their safety depends on server authorization and row-level security, not obscurity. No private credential belongs in an example file, documentation, screenshot or issue.

## Remaining limits

Creator details and target websites are not independently verified. External websites may change after submission. Community approval is not a security audit. Stronger bot protection would require an additional verified challenge or identity policy.
