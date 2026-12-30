import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CommunityCards } from "@/components/community";
import { communityQuery } from "@/lib/community.queries";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Globe2,
  Grid2X2,
  Users as UsersIcon,
  Layers3,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  categories,
  chains,
  dapps,
  filterDapps,
  money,
  pageSize,
  safeUrl,
  type CatalogFilters,
  type Dapp,
} from "@/lib/catalog";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): CatalogFilters => ({
    ...(typeof s["q"] === "string" ? { q: s["q"].slice(0, 200) } : {}),
    ...(typeof s["category"] === "string" ? { category: s["category"].slice(0, 80) } : {}),
    ...(typeof s["chain"] === "string" ? { chain: s["chain"].slice(0, 80) } : {}),
    ...(typeof s["sort"] === "string" ? { sort: s["sort"] } : {}),
    ...(typeof s["view"] === "string" ? { view: s["view"] } : {}),
    ...(typeof s["tab"] === "string" ? { tab: s["tab"] } : {}),
    ...(Number.isFinite(Number(s["page"])) && Number(s["page"]) > 0
      ? { page: Math.min(100000, Math.floor(Number(s["page"]))) }
      : {}),
  }),
  loaderDeps: ({ search }) => ({
    q: search.q ?? "",
    chain: search.chain ?? "",
    category: search.category ?? "",
  }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(communityQuery({ ...deps, status: "listed" })),
  errorComponent: () => (
    <div className="empty-state">
      <h3>The explorer couldn’t load.</h3>
      <button onClick={() => window.location.reload()}>Try again</button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="empty-state">
      <h3>Page not found.</h3>
      <Link to="/">Back to explorer</Link>
    </div>
  ),
  head: () => ({
    meta: [
      { title: "DappAtlas — Discover the decentralized world" },
      {
        name: "description",
        content:
          "Explore thousands of real decentralized protocols and community-listed dapps. Discover, compare, submit and vote with DappAtlas.",
      },
      { property: "og:title", content: "DappAtlas — Discover the decentralized world" },
      {
        property: "og:description",
        content:
          "Your starting point for the decentralized world. Discover real protocols and community-supported dapps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explorer,
});

function DappIcon({ dapp, large = false }: { dapp: Dapp; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`dapp-icon ${large ? "large" : ""}`} data-tone={Number(dapp.id) % 5}>
      {!failed && dapp.logo ? (
        <img src={dapp.logo} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span>{dapp.name.slice(0, 1)}</span>
      )}
    </div>
  );
}

function Explorer() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: community, refetch: refreshCommunity } = useSuspenseQuery(
    communityQuery({
      q: filters.q ?? "",
      chain: filters.chain ?? "",
      category: filters.category ?? "",
      status: "listed",
    }),
  );
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<Dapp | null>(null);
  const [info, setInfo] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  const update = (patch: Partial<CatalogFilters>) => {
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }) });
  };
  const results = useMemo(() => filterDapps(dapps, filters, saved), [filters, saved]);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(filters.page ?? 1)));
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  const totalTVL = dapps.reduce((sum, d) => sum + d.tvl, 0);
  const toggleSave = (id: string) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const reset = () => {
    void navigate({ to: ".", search: {} });
  };
  const goCatalog = () =>
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  const topCategories = ["Dexs", "Lending", "Yield", "Liquid Staking", "Bridge", "Derivatives"];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <span className="brand-mark">
            <Boxes size={23} />
          </span>
          Dapp<span>Atlas</span>
          <span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">YOUR WEB3 COMPASS</div>
        <nav aria-label="Main navigation">
          <button className={!filters.tab ? "nav-item active" : "nav-item"} onClick={reset}>
            <Compass size={19} />
            Explore
            <span className="nav-active-dot" />
          </button>
          <button
            className={filters.tab === "rankings" ? "nav-item active" : "nav-item"}
            onClick={() => {
              update({ tab: "rankings", sort: "tvl" });
              goCatalog();
            }}
          >
            <TrendingUp size={19} />
            Rankings
          </button>
          <button
            className={filters.tab === "new" ? "nav-item active" : "nav-item"}
            onClick={() => {
              update({ tab: "new", sort: "new" });
              goCatalog();
            }}
          >
            <Sparkles size={19} />
            New dapps<span className="small-new">NEW</span>
          </button>
          <button
            className={filters.tab === "saved" ? "nav-item active" : "nav-item"}
            onClick={() => {
              update({ tab: "saved" });
              goCatalog();
            }}
          >
            <Bookmark size={19} />
            Saved dapps<span className="saved-count">{saved.length}</span>
          </button>
          <Link to="/community" className="nav-item community-nav">
            <UsersIcon />
            Community<span className="small-new">VOTE</span>
          </Link>
        </nav>
        <div className="side-heading">ECOSYSTEMS</div>
        {["Ethereum", "Solana", "BSC", "Polygon", "Arbitrum", "Base"].map((chain, i) => (
          <button
            key={chain}
            className={`chain-nav ${filters.chain === chain ? "chosen" : ""}`}
            onClick={() => {
              update({ chain });
              goCatalog();
            }}
          >
            <span className={`chain-symbol chain-${i}`}>{["◆", "≋", "◈", "⬡", "▲", "−"][i]}</span>
            {chain === "BSC" ? "BNB Chain" : chain}
            <ChevronRight size={14} />
          </button>
        ))}
        <button
          className="all-networks"
          onClick={() => {
            update({ chain: "" });
            goCatalog();
          }}
        >
          View all ecosystems
          <ArrowUpRight size={14} />
        </button>
        <div className="sidebar-bottom">
          <div className="web3-note">
            <span className="note-icon">
              <Globe2 size={21} />
            </span>
            <h3>A world without limits.</h3>
            <p>Find your next favorite corner of Web3.</p>
            <button onClick={() => setInfo(true)}>
              About DappAtlas <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="source-status">
            <span />
            Powered by DefiLlama
            <ExternalLink size={11} />
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            Discover <ChevronRight size={13} />
            <span>Explore dapps</span>
          </div>
          <div className="topbar-right">
            <span className="data-status">
              <span />
              Public protocol data
            </span>
            <Link className="top-about community-header-link" to="/community">
              Submit & vote <ArrowUpRight size={14} />
            </Link>
            <button className="top-about" onClick={() => setInfo(true)}>
              About the explorer <ArrowUpRight size={14} />
            </button>
          </div>
        </header>
        <main>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">
                <span /> THE DECENTRALIZED WORLD, DISCOVERED
              </span>
              <h1>
                Your next discovery.
                <br />
                <span>One dapp away.</span>
              </h1>
              <p>
                Explore the apps shaping a more open internet.
                <br />
                Find your place in the decentralized world.
              </p>
              <button className="primary-button" onClick={goCatalog}>
                Explore dapps <ArrowRight size={17} />
              </button>
              <div className="hero-foot">
                <ShieldCheck size={14} /> Real protocols. Open data. Endless possibilities.
              </div>
            </div>
            <div className="orbital-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="planet-glow" />
              <div className="atlas-core">
                <Boxes />
              </div>
              <span className="floating-tile tile-eth">◆</span>
              <span className="floating-tile tile-sol">≋</span>
              <span className="floating-tile tile-base">−</span>
              <span className="floating-tile tile-poly">⬡</span>
              <span className="orb-dot dot-one" />
              <span className="orb-dot dot-two" />
              <span className="orb-dot dot-three" />
              <span className="art-caption">ONE ATLAS. EVERY ECOSYSTEM.</span>
            </div>
          </section>
          <section className="stats" aria-label="Catalog statistics">
            <div>
              <span className="stat-icon">
                <Boxes size={19} />
              </span>
              <div>
                <strong>
                  {dapps.length.toLocaleString()}
                  <span>+</span>
                </strong>
                <p>Dapps to discover</p>
              </div>
              <span className="stat-note">Real listings</span>
            </div>
            <div>
              <span className="stat-icon">
                <Layers3 size={19} />
              </span>
              <div>
                <strong>
                  {chains.length}
                  <span>+</span>
                </strong>
                <p>Blockchain ecosystems</p>
              </div>
            </div>
            <div>
              <span className="stat-icon">
                <Grid2X2 size={19} />
              </span>
              <div>
                <strong>{categories.length}</strong>
                <p>Dapp categories</p>
              </div>
            </div>
            <div>
              <span className="stat-icon">
                <TrendingUp size={19} />
              </span>
              <div>
                <strong>{money(totalTVL)}</strong>
                <p>Reported protocol TVL</p>
              </div>
            </div>
          </section>
          <section className="featured-section">
            <div className="section-heading">
              <div>
                <h2>
                  In the spotlight <Sparkles size={17} />
                </h2>
                <p>Established names. New possibilities.</p>
              </div>
              <button
                onClick={() => {
                  update({ sort: "tvl", tab: "rankings" });
                  goCatalog();
                }}
              >
                View rankings <ArrowRight size={15} />
              </button>
            </div>
            <div className="spotlights">
              {["uniswap-v3", "aave-v3", "lido-liquid-staking"].map((slug, i) => {
                const d = dapps.find((x) => x.slug === slug) ?? dapps[i];
                if (!d) return null;
                return (
                  <button
                    key={d.id}
                    className={`spotlight spotlight-${i}`}
                    onClick={() => setSelected(d)}
                  >
                    <div className="spotlight-top">
                      <DappIcon dapp={d} />
                      <span>
                        <Zap size={11} />{" "}
                        {["COMMUNITY FAVORITE", "DEFI ESSENTIAL", "STAKING LEADER"][i]}
                      </span>
                      <ArrowUpRight size={18} />
                    </div>
                    <h3>{d.name}</h3>
                    <p>
                      {
                        [
                          "Trade tokens. Without the middleman.",
                          "Put your assets to work.",
                          "A simpler way to stake Ethereum.",
                        ][i]
                      }
                    </p>
                    <div className="spotlight-bottom">
                      <span>{d.category === "Dexs" ? "DEX" : d.category}</span>
                      <span>
                        {d.chains.length} ecosystems <ArrowRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="explorer-community-banner">
            <span className="community-icon">
              <UsersIcon size={24} />
            </span>
            <div>
              <h2>Your dapp. The community’s next discovery.</h2>
              <p>Submit without an account. Reach 100 votes and join the atlas.</p>
            </div>
            <Link className="primary-button" to="/community">
              Community launchpad <ArrowRight size={16} />
            </Link>
          </section>
          <section id="catalog" className="catalog-section">
            <div className="section-heading">
              <div>
                <h2>
                  {filters.tab === "saved"
                    ? "Your saved dapps"
                    : filters.tab === "new"
                      ? "New discoveries"
                      : filters.tab === "rankings"
                        ? "Dapp rankings"
                        : "Explore all dapps"}
                </h2>
                <p>A whole world of possibilities. Make it yours.</p>
              </div>
              <span className="catalog-total">
                {dapps.length.toLocaleString()} dapps in the atlas
              </span>
            </div>
            <div className="filterbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  aria-label="Search dapps"
                  placeholder="Search dapps, categories, or ecosystems..."
                  value={filters.q ?? ""}
                  onChange={(e) => update({ q: e.target.value })}
                />
                {filters.q ? (
                  <button aria-label="Clear search" onClick={() => update({ q: "" })}>
                    <X size={15} />
                  </button>
                ) : (
                  <span className="search-key">/</span>
                )}
              </div>
              <Select
                value={filters.chain || "all"}
                onValueChange={(chain) => update({ chain: chain === "all" ? "" : chain })}
              >
                <SelectTrigger aria-label="Filter by ecosystem" className="network-select">
                  <Globe2 size={15} />
                  <SelectValue placeholder="All ecosystems" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ecosystems</SelectItem>
                  {chains.map((chain) => (
                    <SelectItem key={chain} value={chain}>
                      {chain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={filters.category || "all"}
                onValueChange={(category) =>
                  update({ category: category === "all" ? "" : category })
                }
              >
                <SelectTrigger aria-label="Filter by category" className="category-select">
                  <SlidersHorizontal size={15} />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="category-tabs">
              <button
                className={!filters.category ? "selected" : ""}
                onClick={() => update({ category: "" })}
              >
                <Grid2X2 size={14} />
                All dapps
              </button>
              {topCategories.map((c) => (
                <button
                  key={c}
                  className={filters.category === c ? "selected" : ""}
                  onClick={() => update({ category: c })}
                >
                  {c === "Dexs" ? "Exchanges" : c}
                </button>
              ))}
            </div>
            <div className="results-bar">
              <span data-testid="result-count">
                {results.length.toLocaleString()} dapps{" "}
                <span className="results-muted">
                  {filters.q || filters.category || filters.chain
                    ? "matching your filters"
                    : "waiting to be explored"}
                </span>
              </span>
              <div className="result-controls">
                <span>Sort by</span>
                <Select value={filters.sort || "tvl"} onValueChange={(sort) => update({ sort })}>
                  <SelectTrigger aria-label="Sort dapps" className="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tvl">Highest TVL</SelectItem>
                    <SelectItem value="growth">24h TVL growth</SelectItem>
                    <SelectItem value="new">Recently listed</SelectItem>
                    <SelectItem value="name">Name: A–Z</SelectItem>
                  </SelectContent>
                </Select>
                <div className="view-toggle">
                  <button
                    aria-label="Grid view"
                    aria-pressed={filters.view !== "list"}
                    onClick={() => update({ view: "grid" })}
                  >
                    <Grid2X2 size={16} />
                  </button>
                  <button
                    aria-label="List view"
                    aria-pressed={filters.view === "list"}
                    onClick={() => update({ view: "list" })}
                  >
                    <List size={17} />
                  </button>
                </div>
              </div>
            </div>
            {filters.tab !== "saved" && (
              <section className="explorer-community-listings">
                <div className="section-heading">
                  <div>
                    <h2>
                      Community-listed dapps <ShieldCheck size={17} />
                    </h2>
                    <p>100+ votes from the community. Creator-submitted, not audited.</p>
                  </div>
                  <Link to="/community" search={{ status: "listed", q: filters.q ?? "" }}>
                    View all <ArrowRight size={14} />
                  </Link>
                </div>
                {community.error ? (
                  <p role="status" className="community-notice">
                    Community listings couldn’t load.{" "}
                    <button onClick={() => void refreshCommunity()}>Retry</button>
                  </p>
                ) : community.items.length ? (
                  <CommunityCards items={community.items.slice(0, 6)} voting={false} />
                ) : (
                  <p className="community-listings-empty">
                    {filters.q || filters.chain || filters.category
                      ? "No community-listed dapps match these filters."
                      : "Dapps appear here automatically once they reach 100 votes."}{" "}
                    <Link to="/community">
                      Discover & support submissions <ArrowUpRight size={13} />
                    </Link>
                  </p>
                )}
              </section>
            )}
            <div
              className={`dapp-grid ${filters.view === "list" ? "list-view" : ""}`}
              data-testid="dapp-grid"
            >
              {visible.map((d) => (
                <article className="dapp-card" key={d.id}>
                  <div className="card-top">
                    <DappIcon dapp={d} />
                    <button
                      className="card-name"
                      aria-label={d.name}
                      onClick={() => setSelected(d)}
                    >
                      <h3>
                        {d.name}
                        <ArrowUpRight size={13} />
                      </h3>
                      <span>{d.category}</span>
                    </button>
                    <button
                      className={`save-button ${saved.includes(d.id) ? "is-saved" : ""}`}
                      aria-label={`${saved.includes(d.id) ? "Unsave" : "Save"} ${d.name}`}
                      onClick={() => toggleSave(d.id)}
                    >
                      <Bookmark size={17} fill={saved.includes(d.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <p className="card-description">{d.description}</p>
                  <div className="chain-badges">
                    {d.chains.slice(0, 2).map((c) => (
                      <span key={c}>
                        <span className="badge-dot" />
                        {c === "BSC" ? "BNB Chain" : c}
                      </span>
                    ))}
                    {d.chains.length > 2 && <span>+{d.chains.length - 2}</span>}
                    {!d.chains.length && <span>Multi-chain</span>}
                  </div>
                  <div className="card-metrics">
                    <div>
                      <span>Total value locked</span>
                      <strong>{money(d.tvl)}</strong>
                    </div>
                    <div
                      className={d.change !== null && d.change < 0 ? "change negative" : "change"}
                    >
                      {d.change === null ? (
                        <span>24h unavailable</span>
                      ) : (
                        <>
                          <span>
                            {d.change >= 0 ? <TrendingUp size={12} /> : <ArrowDown size={12} />}{" "}
                            {d.change >= 0 ? "+" : ""}
                            {d.change.toFixed(2)}%
                          </span>
                          <small>24h TVL</small>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!results.length && (
              <div className="empty-state">
                <Search size={30} />
                <h3>
                  {filters.tab === "saved" ? "Your next favorites belong here." : "No dapps found."}
                </h3>
                <p>
                  {filters.tab === "saved"
                    ? "Bookmark any dapp to keep it here during this visit."
                    : "Try a different search or broaden your filters."}
                </p>
                <button onClick={reset}>
                  Explore all dapps <ArrowRight size={14} />
                </button>
              </div>
            )}
            {!!results.length && (
              <div className="pagination">
                <span>
                  Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} of{" "}
                  {results.length.toLocaleString()} dapps
                </span>
                <div>
                  <button
                    aria-label="Previous page"
                    disabled={page === 1}
                    onClick={() => update({ page: page - 1 })}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from(
                    { length: Math.min(5, pages) },
                    (_, i) => Math.max(1, Math.min(page - 2, pages - 4)) + i,
                  ).map((n) => (
                    <button
                      key={n}
                      aria-label={`Page ${n}`}
                      aria-current={page === n ? "page" : undefined}
                      onClick={() => update({ page: n })}
                    >
                      {n}
                    </button>
                  ))}
                  {pages > 5 && (
                    <>
                      <span>…</span>
                      <button aria-label={`Page ${pages}`} onClick={() => update({ page: pages })}>
                        {pages}
                      </button>
                    </>
                  )}
                  <button
                    aria-label="Next page"
                    disabled={page === pages}
                    onClick={() => update({ page: page + 1 })}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>
          <footer>
            <span className="footer-brand">
              <Boxes size={16} />
              DappAtlas<span>Discover what’s next.</span>
            </span>
            <button onClick={() => setInfo(true)}>
              Data & methodology <ArrowUpRight size={12} />
            </button>
          </footer>
        </main>
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="detail-dialog">
          {selected && (
            <>
              <DialogHeader>
                <DappIcon dapp={selected} large />
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  {selected.category} · {selected.chains.length} ecosystems
                </DialogDescription>
              </DialogHeader>
              <p className="detail-description">{selected.description}</p>
              <div className="detail-metrics">
                <div>
                  <span>Reported TVL</span>
                  <strong>{money(selected.tvl)}</strong>
                </div>
                <div>
                  <span>24h TVL change</span>
                  <strong>
                    {selected.change === null ? "Unavailable" : `${selected.change.toFixed(2)}%`}
                  </strong>
                </div>
              </div>
              <div className="detail-chains">
                {selected.chains.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
              <p className="risk-note">
                <ShieldCheck size={18} />A listing is not an endorsement. Research risks before
                connecting a wallet. Data is a catalog snapshot, not a live feed.
              </p>
              <a
                className="primary-button"
                href={safeUrl(selected.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit dapp <ExternalLink size={16} />
              </a>
              <button className="detail-save" onClick={() => toggleSave(selected.id)}>
                <Bookmark size={16} />
                {saved.includes(selected.id) ? "Remove from saved" : "Save for this visit"}
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={info} onOpenChange={setInfo}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your compass for the decentralized world.</DialogTitle>
            <DialogDescription>About DappAtlas & its data</DialogDescription>
          </DialogHeader>
          <p className="about-copy">
            DappAtlas brings together {dapps.length.toLocaleString()} real protocol listings from
            DefiLlama’s public catalog. Centralized exchanges and chain-only listings are excluded.
            The catalog focuses on DeFi; protocol versions may have separate listings.
          </p>
          <p className="about-copy">
            TVL and 24-hour changes are a snapshot imported on December 29, 2026, not live prices or
            user-activity metrics. Totals may include overlapping deposits across protocols.
            Listings do not guarantee that a project is safe or its website is still active. Saved
            dapps last for this visit only. Community submissions are stored separately and become
            publicly listed at 100 anonymous browser votes; creator details are self-submitted, not
            verified.
          </p>
          <a
            className="source-link"
            href="https://defillama.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore the source: DefiLlama <ExternalLink size={15} />
          </a>
        </DialogContent>
      </Dialog>
      {ready && (
        <span className="sr-only" data-testid="explorer-ready">
          Explorer ready
        </span>
      )}
    </div>
  );
}
