import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CommunityCards, SubmitDappDialog } from "@/components/community";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { communityQuery } from "@/lib/community.queries";
import type { CommunityFilters } from "@/lib/community";
function normalize(s: Record<string, unknown>): CommunityFilters {
  return {
    q: typeof s["q"] === "string" ? s["q"].slice(0, 200) : "",
    status: s["status"] === "listed" ? "listed" : s["status"] === "all" ? "all" : "pending",
    sort: s["sort"] === "new" ? "new" : "votes",
    page: Number.isFinite(Number(s["page"]))
      ? Math.max(1, Math.min(100000, Math.floor(Number(s["page"]))))
      : 1,
  };
}
export const Route = createFileRoute("/community")({
  validateSearch: normalize,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(communityQuery(deps)),
  head: () => ({
    meta: [
      { title: "Community launchpad — DappAtlas" },
      {
        name: "description",
        content:
          "Submit your dapp without an account. Support independent creators with anonymous votes. At 100 votes, a dapp is automatically listed.",
      },
      { property: "og:title", content: "Community launchpad — DappAtlas" },
      {
        property: "og:description",
        content: "Discover the next wave of Web3. No accounts. 100 votes to get listed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <div className="community-page">
      <h1>Community couldn’t load.</h1>
      <p>Refresh to try again.</p>
      <Link to="/">Back to explorer</Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="community-page">
      <h1>Page not found.</h1>
      <Link to="/">Back to explorer</Link>
    </div>
  ),
  component: Community,
});
function Community() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, refetch, isFetching } = useSuspenseQuery(communityQuery(filters));
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const update = (patch: CommunityFilters) => {
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }) });
  };
  const page = filters.page ?? 1;
  const pages = Math.max(1, Math.ceil(data.total / 12));
  return (
    <div className="community-page">
      <header className="community-header">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Boxes size={24} />
          </span>
          Dapp<span>Atlas</span>
          <span className="brand-dot">.</span>
        </Link>
        <Link className="back-link" to="/">
          <ArrowLeft size={15} />
          Back to explorer
        </Link>
      </header>
      <main className="community-main">
        <section className="community-hero">
          <div>
            <span className="eyebrow">
              <span />
              BUILT BY CREATORS. CHOSEN BY YOU.
            </span>
            <h1>
              The next big thing.
              <br />
              <span>Starts with the community.</span>
            </h1>
            <p>
              Give independent dapps a place to be discovered.
              <br />
              Submit your work. Support a creator. Shape the atlas.
            </p>
            <button className="primary-button" onClick={() => setOpen(true)}>
              <Plus size={17} />
              Submit your dapp
            </button>
            <span className="community-no-login">
              <ShieldCheck size={14} />
              No login. No listing fee.
            </span>
          </div>
          <div className="launchpad-art" aria-hidden="true">
            <Rocket size={68} />
            <strong>100</strong>
            <span>VOTES TO GET LISTED</span>
            <div className="launchpad-orbit" />
          </div>
        </section>
        <section className="community-steps" aria-label="How community listing works">
          <div>
            <span>01</span>
            <div>
              <strong>Submit your dapp</strong>
              <p>Add your story and creator links.</p>
            </div>
          </div>
          <ArrowRight size={18} />
          <div>
            <span>02</span>
            <div>
              <strong>Earn community support</strong>
              <p>Anonymous votes. One per browser.</p>
            </div>
          </div>
          <ArrowRight size={18} />
          <div>
            <span>03</span>
            <div>
              <strong>Join the atlas at 100</strong>
              <p>Automatically listed. No waiting.</p>
            </div>
          </div>
        </section>
        <section className="community-board">
          <div className="community-board-heading">
            <div>
              <h2>
                Community launchpad <Users size={20} />
              </h2>
              <p>Real ideas, ready for your support.</p>
            </div>
            <div className="community-counters">
              <span>
                <strong>{data.pending}</strong> in voting
              </span>
              <span>
                <CheckCircle2 size={14} />
                <strong>{data.listed}</strong> listed
              </span>
            </div>
          </div>
          <div className="community-toolbar">
            <div className="community-tabs" aria-label="Community status">
              {[
                ["pending", "In voting"],
                ["listed", "Community listed"],
                ["all", "All submissions"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  aria-pressed={filters.status === value}
                  onClick={() => update({ status: value ?? "pending" })}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              className="refresh-community"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              {isFetching ? "Refreshing…" : "Refresh votes"}
            </button>
          </div>
          <div className="community-search-row">
            <div className="search-box">
              <Search size={17} />
              <input
                aria-label="Search community dapps"
                placeholder="Search dapps or creators…"
                maxLength={200}
                value={filters.q ?? ""}
                onChange={(e) => update({ q: e.target.value })}
              />
            </div>
            <Select value={filters.sort ?? "votes"} onValueChange={(sort) => update({ sort })}>
              <SelectTrigger aria-label="Sort community dapps">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="votes">Most supported</SelectItem>
                <SelectItem value="new">Newest submissions</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {data.error ? (
            <div role="alert" className="empty-state">
              <h3>Community is temporarily unavailable.</h3>
              <p>{data.error}</p>
              <button onClick={() => void refetch()}>Try again</button>
            </div>
          ) : (
            <>
              <p className="community-result-count">
                {data.total} {data.total === 1 ? "dapp" : "dapps"}{" "}
                {filters.status === "listed" ? "community listed" : "to discover"}
              </p>
              <CommunityCards items={data.items} />
              {!data.items.length && (
                <div className="empty-state">
                  <Rocket size={34} />
                  <h3>
                    {filters.q
                      ? "No matching submissions."
                      : filters.status === "listed"
                        ? "The next community listing could be yours."
                        : "Fresh ideas belong here."}
                  </h3>
                  <p>
                    {filters.q
                      ? "Try another dapp or creator name."
                      : filters.status === "listed"
                        ? "Dapps appear here automatically when they reach 100 votes."
                        : "Be the first to put your dapp on the community map."}
                  </p>
                  <button
                    onClick={() =>
                      filters.q || page > 1 ? update({ q: "", page: 1 }) : setOpen(true)
                    }
                  >
                    {filters.q || page > 1 ? "Reset search" : "Submit your dapp"}
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
              {(data.total > 12 || page > 1) && (
                <div className="pagination">
                  <span>
                    Page {page} of {pages} · {data.total} submissions
                  </span>
                  <div>
                    <button
                      aria-label="Previous community page"
                      disabled={page <= 1}
                      onClick={() => update({ page: page - 1 })}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      aria-label="Next community page"
                      disabled={page >= pages}
                      onClick={() => update({ page: page + 1 })}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
        <aside className="community-trust">
          <ShieldCheck size={20} />
          <div>
            <strong>Community support is not a safety guarantee.</strong>
            <p>
              Creator details are self-submitted. Votes are anonymous to other visitors; a private
              browser cookie prevents repeat votes from that browser. Clearing cookies or changing
              browsers can bypass this, so votes do not prove 100 unique people. Research every dapp
              before connecting a wallet.
            </p>
          </div>
        </aside>
        <footer>
          <span className="footer-brand">
            <Boxes size={16} />
            DappAtlas<span>Discover what’s next.</span>
          </span>
          <Link to="/">
            Explore the atlas <ArrowRight size={13} />
          </Link>
        </footer>
      </main>
      <SubmitDappDialog
        open={open}
        onOpenChange={setOpen}
        onSubmitted={(name) => update({ q: name, status: "pending", sort: "new" })}
      />
      {ready && (
        <span className="sr-only" data-testid="community-ready">
          Community ready
        </span>
      )}
    </div>
  );
}
