# DappAtlas

An MIT-licensed explorer for 4,948 real protocol listings and community-submitted dapps. Discover projects by name, category and ecosystem, compare snapshot TVL, and support independent creators without an account.

## Community rules

- Anyone can submit a dapp with a public HTTPS website, description, ecosystem, category and creator name. Social links are optional.
- The submission form explicitly asks permission to publish the creator details. These details are self-submitted, not verified.
- Every submission starts in voting with zero votes. At **100 votes**, the database automatically moves it to the community-listed catalog.
- Signed, HTTP-only browser cookies identify anonymous voters. A database unique key prevents repeat votes for a dapp from the same identity; an atomic trigger counts votes even during concurrent requests.
- Network request limits reduce spam: 5 submission attempts per hour, 60 vote attempts per minute and 20 anonymous session creations per minute.
- **This is not proof of unique humans.** Clearing cookies, other browsers, different networks and bots can still bypass browser-level identity. A community listing is not a security endorsement.

## Local development

Install Bun, then run:

```sh
bun install --frozen-lockfile
bun run dev
bun run test --maxWorkers=2
bun run check:credentials
bun run build
```

The fixed protocol catalog works without private backend credentials. Community features require a configured backend; failed reads display an unavailable message rather than taking down the explorer.

### Configuration

Copy `.env.example` to `.env.local` for your own deployment and fill in only your environment's values. Never copy another deployment's private configuration.

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public | Browser-facing backend URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public | Publishable key; permissions are enforced by row-level security |
| `SUPABASE_URL` | Server only | Backend URL for server requests |
| `SUPABASE_PUBLISHABLE_KEY` | Server only configuration, non-secret key | Public, row-level-security-protected reads |
| `SUPABASE_SERVICE_ROLE_KEY` | **Private, server only** | Narrow validated server operations; never a `VITE_` variable |
| `COMMUNITY_SESSION_SECRET` | **Private, server only** | At least 32 random characters for anonymous cookie signing |

Lovable Cloud provisions the backend clients and its managed server credentials. Set app-owned secrets in **Project Settings → Secrets**. Managed service credentials are not available for copying out of Lovable Cloud. The platform-generated `.env` contains public connection configuration only; it is needed for published builds and is not an authorization boundary.

For independent hosting, provision your own backend and secrets, reconstruct the community schema described in [docs/architecture.md](docs/architecture.md), and apply the included migrations using the host's migration workflow. Do not run the rate-limit migration against an empty database and assume that creates the original catalog tables.

## Project layout

```text
src/routes/                    Explorer and community launchpad
src/components/community.tsx  Submission form, creator details and voting cards
src/lib/community.ts          Shared input validation and listing progress
src/lib/*.functions.ts        Validated server-call entry points
src/lib/*.server.ts            Server-only persistence and identity helpers
src/data/protocols.json        Fixed DefiLlama catalog snapshot
src/test/                     Catalog and community rules tests
scripts/check-credentials.ts  Credential guard for source and public configuration
drizzle/migrations/            Platform-managed schema migrations
```

## Checks and contribution

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). CI runs the tests, credential guard and production build without private deployment secrets.

## Data attribution and limitations

The fixed catalog is a DefiLlama snapshot imported December 29, 2026, not a live feed. Protocol versions may have separate listings, and TVL can include overlapping deposits. Saved protocol bookmarks last for the current visit. Community listings are separate from source-attributed protocol data and do not acquire invented TVL or trading metrics.

The MIT license covers this project's code. Third-party protocol names, logos, websites and source data retain their respective rights; the license does not grant ownership of those assets.
