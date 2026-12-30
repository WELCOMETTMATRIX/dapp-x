# Architecture and deployment notes

DappAtlas uses TanStack Start, React, TypeScript, TanStack Query and Tailwind CSS. The router creates a query client per request. Public list reads are loaded through route loaders and cached as public data; vote state is separate and never included in shared list responses.

## Persistence

The current backend has these app-owned tables:

- `community_dapps`: UUID primary key; bounded required text fields for name, HTTPS website, description, category, chain and creator name; bounded object-shaped creator links; nonnegative integer votes; `pending`/`listed` status; creation timestamp. Website is unique. Public roles have SELECT only.
- `community_votes`: `(community_dapp_id, voter_hash)` primary key, foreign key to the dapp with cascading deletion, creation timestamp. The key deduplicates votes. Only the server role has access.
- `community_request_limits`: `(actor_hash, action)` primary key, window start and request count. Only the server role has access.

All three tables enable row-level security. There are no public write policies. `cast_community_vote` inserts once with `ON CONFLICT DO NOTHING`; an after-insert trigger increments the parent row and changes its status to `listed` when the incremented count reaches 100. Both operations are one transaction. The vote RPC and request limiter are executable only by the server role.

The current remix includes the additional abuse-protection migration, but not the original creation migration for the dapp/vote tables. A fresh independent deployment needs those baseline tables, grants, public SELECT policy, private table policies, vote RPC and trigger first. Use this description and the actual backend schema as the source of truth rather than inventing a second incompatible baseline. This limitation does not affect the existing Lovable Cloud database.

## Server boundary

Validated `*.functions.ts` entry points load helpers in `*.server.ts`. Only the server reads private configuration. Mutations return minimal outcomes and invalidate the community query cache. List reads project safe columns and fetch one screenful at a time with stable ordering.

Cookie signing uses Web Crypto and a server-generated random secret. No secrets, in-flight request state or rate-limit counters are kept in module-level memory. Database counters apply across instances; expired counters are removed in bounded batches during requests.

## Operations

Keep the session secret stable across deployments. Rotating it invalidates existing anonymous cookies, so a browser can receive a new identity; do not promise votes remain deduplicated across key rotations. Publish after changing hosted secrets so the published app receives the new configuration.

Do not use real submissions for automated threshold tests. The test suite mocks persistence for handler checks; separate integration checks must use explicit disposable records and clean up only those records afterward.
