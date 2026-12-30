# Contributing to DappAtlas

Contributions are welcome under the MIT license. Use a focused change with a short description, the user behavior it improves, and the checks you ran.

## Workflow

1. Install dependencies with `bun install --frozen-lockfile`.
2. Make the smallest change that addresses the issue. Follow the existing TanStack Router, TypeScript and server-function structure.
3. Add tests for changes to validation, voting, eligibility or calculations. Never manufacture real-looking protocols or inflate community votes in a production database for a test.
4. Run `bun run test --maxWorkers=2`, `bun run check:credentials` and `bun run build`.
5. For UI changes, check desktop and phone layouts and include a screenshot without private data.

## Security boundaries

- All client input is untrusted; validate at the server entry point, not only in a form.
- Keep service credentials, session secrets, raw network addresses and anonymous identifiers out of the browser, repository and public logs.
- Do not add public writes to vote tables or let visitors specify vote counts, listing status or voter identity.
- Preserve atomic counting and the unique vote constraint. Do not replace server persistence with local storage.
- Public dapp and creator fields are intentionally public. Keep any new private data in a separately protected table.
- The generated public `.env` is platform configuration, not a secret. Private local configuration belongs in ignored `*.local` files or hosting secrets.

Schema changes in the Lovable editor use its migration tool; do not hand-edit managed migration history or generated integration files. For external deployments, use that deployment's migration process and regenerate its database types.
