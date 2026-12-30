# 🌐 DAPPATLAS

### The Open Web3 Discovery Platform • 4,948 Protocol Listings • Community-Powered Dapp Directory

**Discover decentralized applications. Explore Web3 ecosystems. Connect with independent creators.**

[![DappAtlas](https://img.shields.io/badge/DAPPATLAS-WEB3%20DISCOVERY-6366F1)](https://github.com/YOUR_USERNAME/dappatlas)
[![Protocols](https://img.shields.io/badge/Protocol%20Listings-4%2C948-2563EB)](#-protocol-explorer)
[![Community](https://img.shields.io/badge/Community-Powered-16A34A)](#-community-discovery)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-brightgreen)](LICENSE)

🌐 **Platform:** [DappAtlas](https://dapp-x.lovable.app)

---

# 🌌 ABOUT DAPPATLAS

**DappAtlas** is an open-source Web3 discovery platform built to make decentralized applications and blockchain protocols easier to discover, explore, and compare.

The platform brings together a catalog of **4,948 real protocol listings** alongside a community-powered directory where independent creators can submit their own decentralized applications.

Rather than relying exclusively on traditional directories, DappAtlas combines structured protocol information with community participation to create an expandable discovery environment for the decentralized ecosystem.

Explore projects by:

- Project and protocol name.
- Blockchain ecosystem.
- Application category.
- Available protocol information.
- Snapshot Total Value Locked (TVL).
- Community-submitted applications.

DappAtlas is designed to connect users, developers, Web3 innovators, and independent projects through one accessible discovery platform.

**One directory. Thousands of protocols. An expanding Web3 ecosystem.**

---

# 🎯 PROJECT VISION

DappAtlas aims to make Web3 discovery more accessible, transparent, and community-driven.

### Core objectives

- Build a comprehensive directory of decentralized applications.
- Organize thousands of protocol listings into searchable categories.
- Support discovery across multiple blockchain ecosystems.
- Present available TVL information for protocol comparison.
- Give independent developers a platform to introduce their projects.
- Establish transparent community voting and listing rules.
- Reduce barriers to discovering emerging Web3 applications.
- Maintain a clear distinction between source-attributed protocol information and community-submitted content.
- Support open-source development and independent contributions.

---

# 🔍 PLATFORM FEATURES

## 1. PROTOCOL EXPLORER

Explore a structured catalog containing 4,948 real protocol listings.

The explorer provides:

- Protocol discovery.
- Name-based search.
- Category filtering.
- Blockchain ecosystem filtering.
- Protocol information.
- Snapshot TVL comparison.
- Source-attributed protocol records.

The catalog is based on an imported DefiLlama dataset snapshot.

**Important:** Protocol information represents the imported dataset and is not a continuously updated live market feed.

## 2. MULTI-ECOSYSTEM DISCOVERY

Explore decentralized applications and protocols across supported blockchain ecosystems.

Discover projects through ecosystem-based organization and category filtering.

The platform is designed to make it easier to navigate the expanding Web3 landscape without relying on individual ecosystem directories.

## 3. COMMUNITY DAPP SUBMISSIONS

Independent creators can introduce their decentralized applications directly through the platform.

Anyone can submit a project that provides:

- A publicly accessible HTTPS website.
- A project description.
- Blockchain ecosystem.
- Application category.
- Creator name.
- Optional social media links.

The submission form explicitly requests permission to publish submitted creator details.

Creator information is self-submitted and is not independently verified.

Every new submission enters the community voting process with zero votes.

## 4. COMMUNITY VOTING SYSTEM

DappAtlas includes a community-powered approval mechanism.

New submissions enter the voting catalog and become eligible for community listing through accumulated votes.

### Listing progression

| Stage | Description |
|---|---|
| Submission | Creator submits a Dapp |
| Initial status | Enters voting with 0 votes |
| Community voting | Visitors support the submission |
| 100 votes | Automatic listing threshold |
| Listed | Database moves the Dapp into the community-listed catalog |

**Automatic listing threshold: 100 votes.**

The listing process is implemented through database-backed vote counting and an atomic trigger.

## 5. ANONYMOUS VOTING INFRASTRUCTURE

Community participation does not require creating a user account.

The anonymous voting system uses:

- Signed browser cookies.
- HTTP-only cookie protection.
- Database-enforced unique voting identities.
- Duplicate-vote prevention per Dapp and identity.
- Atomic vote-count updates.
- Concurrent-request-safe database operations.

This architecture provides browser-level anonymous voting without requiring traditional account registration.

**Identity limitation:** Anonymous browser identities do not establish unique human identities. Clearing cookies, using other browsers, changing networks, or automated bots can bypass browser-level identity protections.

A community listing is not a security endorsement or verification of a project's legitimacy.

## 6. SNAPSHOT TVL COMPARISON

Explore available Total Value Locked information from the imported protocol catalog.

TVL information is provided for informational comparison.

Users should consider the following limitations:

- TVL represents the imported snapshot.
- Protocol versions may have separate listings.
- Deposits can overlap across protocols.
- TVL does not establish protocol security.
- Community-submitted Dapps do not receive invented TVL or trading metrics.

---

# 🏗️ PLATFORM ARCHITECTURE

DappAtlas separates the fixed protocol catalog from community functionality and its backend persistence infrastructure.

```text
DAPPATLAS
│
├── PROTOCOL EXPLORER
│   ├── Fixed Protocol Catalog
│   ├── Protocol Search
│   ├── Category Filtering
│   ├── Ecosystem Filtering
│   └── Snapshot TVL Information
│
├── COMMUNITY DISCOVERY
│   ├── Dapp Submission
│   ├── Creator Information
│   ├── Submission Validation
│   ├── Voting Catalog
│   └── Community-Listed Catalog
│
├── ANONYMOUS IDENTITY
│   ├── Signed Browser Cookies
│   ├── HTTP-Only Sessions
│   ├── Anonymous Voter Identification
│   └── Duplicate-Vote Prevention
│
├── VOTING ENGINE
│   ├── Vote Validation
│   ├── Database Unique Constraints
│   ├── Atomic Vote Counting
│   ├── Concurrent Request Handling
│   └── Automatic 100-Vote Listing
│
├── SERVER INFRASTRUCTURE
│   ├── Validated Server Functions
│   ├── Server-Only Persistence
│   ├── Backend Communication
│   └── Community Data Management
│
├── DATA LAYER
│   ├── DefiLlama Catalog Snapshot
│   ├── Community Submissions
│   ├── Voting Records
│   └── Database Migrations
│
└── SECURITY
    ├── Input Validation
    ├── Request Rate Limits
    ├── Credential Protection
    ├── Row-Level Security
    └── Database Integrity
```

---

# ⚙️ TECHNOLOGY AND INFRASTRUCTURE

DappAtlas uses a modern full-stack architecture with separate client-facing and server-side responsibilities.

| Technology | Purpose |
|---|---|
| Bun | Package management and runtime tooling |
| React | User interface |
| TanStack Start | Full-stack application framework |
| Vite | Development and production builds |
| Supabase | Backend and database infrastructure |
| Drizzle | Database migrations |
| Zod | Input validation |
| TypeScript | Application development |
| DefiLlama | Protocol catalog data source |
| HTTP-only Cookies | Anonymous browser identity |

---

# 🚀 GETTING STARTED

## Prerequisites

Install:

- [Bun](https://bun.sh/)
- [Git](https://git-scm.com/)
- A compatible Node.js environment if required by your tooling.

## 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/dappatlas.git
cd dappatlas
```

## 2. Install dependencies

```bash
bun install --frozen-lockfile
```

## 3. Configure the environment

Create your local configuration file:

```bash
cp .env.example .env.local
```

Configure the appropriate backend values for your own deployment.

## 4. Start development

```bash
bun run dev
```

## 5. Run project verification

```bash
bun run test --maxWorkers=2
bun run check:credentials
bun run build
```

The fixed protocol catalog can operate without private backend credentials.

Community functionality requires a configured backend. Failed community reads are handled through unavailable-state messaging rather than bringing down the explorer.

---

# 🔑 ENVIRONMENT CONFIGURATION

DappAtlas separates public browser configuration from private server-side credentials.

| Variable | Visibility | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Public | Browser-facing backend URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public | Publishable backend key |
| `SUPABASE_URL` | Server configuration | Backend connection URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server configuration | Publishable server-side key |
| `SUPABASE_SERVICE_ROLE_KEY` | Private | Validated server-side operations |
| `COMMUNITY_SESSION_SECRET` | Private | Anonymous session cookie signing |

### Security requirements

- Never expose service-role credentials in browser code.
- Never place private secrets in `VITE_` variables.
- Never commit `.env.local` or private environment files.
- Use a minimum of 32 random characters for `COMMUNITY_SESSION_SECRET`.
- Keep database permissions and row-level security configured correctly.

### Lovable Cloud

Lovable Cloud provisions managed backend clients and server credentials.

Configure application-owned secrets through:

**Project Settings → Secrets**

Managed service credentials are not available for copying out of Lovable Cloud.

The platform-generated `.env` contains public connection configuration and is required for published builds. It is not an authorization boundary.

### Independent hosting

For independent deployment:

1. Provision your own backend.
2. Configure your own private credentials.
3. Reconstruct the community schema using `docs/architecture.md`.
4. Apply the included migrations through the hosting platform's migration workflow.
5. Verify database permissions and row-level security.
6. Test community submission and voting functionality.

Do not assume that applying the rate-limit migration to an empty database automatically creates the original catalog tables.

---

# 🛡️ SECURITY AND ABUSE PREVENTION

DappAtlas incorporates multiple layers of application and database protection.

### Request rate limits

| Operation | Limit |
|---|---:|
| Dapp submission attempts | 5 per hour |
| Vote attempts | 60 per minute |
| Anonymous session creation | 20 per minute |

### Voting integrity

The database voting system uses:

- Unique database constraints.
- Duplicate-vote prevention.
- Atomic vote-count triggers.
- Concurrent-request-safe counting.

### Application protection

- Shared input validation.
- Validated server-call entry points.
- Server-only persistence helpers.
- Protected anonymous session cookies.
- Separation of public and private credentials.
- Database-backed community operations.

### Important security limitations

Rate limits reduce abuse but do not guarantee complete protection against automated submissions, distributed bots, or identity manipulation.

Community voting should not be interpreted as a security audit, independent project verification, or proof that a Dapp is safe to use.

Security reporting: [`SECURITY.md`](SECURITY.md)

---

# 📂 PROJECT STRUCTURE

```text
DAPPATLAS/
│
├── src/
│   ├── routes/
│   │   └── Explorer and community launchpad
│   │
│   ├── components/
│   │   └── community.tsx
│   │
│   ├── lib/
│   │   ├── community.ts
│   │   ├── *.functions.ts
│   │   └── *.server.ts
│   │
│   ├── data/
│   │   └── protocols.json
│   │
│   └── test/
│       └── Catalog and community rules tests
│
├── scripts/
│   └── check-credentials.ts
│
├── drizzle/
│   └── migrations/
│
├── docs/
│   └── architecture.md
│
├── .env.example
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENSE
└── README.md
```

---

# 📦 AVAILABLE COMMANDS

| Command | Description |
|---|---|
| `bun install --frozen-lockfile` | Install locked dependencies |
| `bun run dev` | Start development server |
| `bun run test --maxWorkers=2` | Run project tests |
| `bun run check:credentials` | Check credential exposure |
| `bun run build` | Create production build |

---

# ☁️ DEPLOYMENT

DappAtlas is designed to support deployment through compatible full-stack hosting platforms.

### Deployment workflow

1. Import the GitHub repository.
2. Configure the repository root.
3. Configure Bun dependency installation.
4. Use `bun install --frozen-lockfile`.
5. Configure the production backend.
6. Add required private server-side secrets.
7. Apply database migrations.
8. Configure production environment variables.
9. Run the production build.
10. Verify protocol discovery, community submissions, anonymous sessions, and voting.

### Production verification

Before declaring a deployment production-ready, verify:

- Protocol catalog loads correctly.
- Search and filters work.
- Community submission validation works.
- Anonymous sessions are created securely.
- Duplicate votes are rejected.
- Concurrent votes are counted correctly.
- The 100-vote listing transition works.
- Backend failures display appropriate unavailable states.
- No private credentials are exposed in browser assets.

---

# 🗺️ DEVELOPMENT ROADMAP

DappAtlas is designed as an expandable, community-powered Web3 discovery platform.

### Protocol discovery

- [x] Import 4,948 protocol listings.
- [x] Structured protocol catalog.
- [x] Protocol name discovery.
- [x] Category and ecosystem organization.
- [x] Snapshot TVL information.
- [ ] Expand protocol data coverage.
- [ ] Introduce additional ecosystem metadata.
- [ ] Explore future live-data integrations.

### Community infrastructure

- [x] Public Dapp submissions.
- [x] Creator information collection.
- [x] Anonymous voting.
- [x] Duplicate-vote prevention.
- [x] Database-backed vote counting.
- [x] Automatic 100-vote listing threshold.
- [x] Submission and voting rate limits.
- [ ] Expand community moderation capabilities.
- [ ] Introduce additional project verification mechanisms.
- [ ] Expand community discovery features.

### Platform development

- [x] Fixed catalog availability without private backend credentials.
- [x] Backend error handling.
- [x] Credential validation checks.
- [x] Production build verification.
- [ ] Expand documentation.
- [ ] Introduce additional discovery tools.
- [ ] Expand supported protocol categories.

---

# 🤝 CONTRIBUTING

DappAtlas is an open-source project. Contributions from developers, Web3 builders, researchers, and independent creators are welcome.

### How to contribute

1. Fork the repository.
2. Create a dedicated feature branch.
3. Implement your improvements.
4. Run the available tests.
5. Verify credential safety.
6. Submit a pull request.

Please review:

- [`CONTRIBUTING.md`](CONTRIBUTING.md)
- [`SECURITY.md`](SECURITY.md)

Contributions should preserve the separation between source-attributed protocol data and community-submitted listings.

---

# 📊 DATA ATTRIBUTION AND LIMITATIONS

### DefiLlama protocol catalog

The fixed catalog is based on a DefiLlama snapshot imported on **December 29, 2026**.

It contains 4,948 protocol listings and is not a continuously refreshed live data feed.

Important considerations:

- Individual protocol versions may appear as separate listings.
- TVL values may include overlapping deposits.
- Snapshot values may become outdated.
- Protocol listings do not constitute security endorsements.

### Community data

Community-submitted applications are maintained separately from the source-attributed protocol catalog.

Creator details are self-submitted and not independently verified.

Community Dapps do not automatically receive TVL, trading statistics, or other financial metrics.

### Third-party rights

The MIT license applies to the DappAtlas project code.

Third-party protocol names, logos, websites, trademarks, and datasets retain their respective ownership and licensing rights.

---

# 📜 LICENSE

DappAtlas is released under the **MIT License**.

You are free to use, modify, distribute, and build upon the project in accordance with the license terms.

See [`LICENSE`](LICENSE) for the complete license.

---

# 🌐 EXPLORE DAPPATLAS

**Discover protocols. Support independent builders. Explore the decentralized ecosystem.**

DappAtlas brings Web3 discovery and community participation together in one open platform.

**The decentralized ecosystem is growing. Discover what's being built.**

🌌 **DAPPATLAS — EXPLORE THE WEB3 UNIVERSE.**
