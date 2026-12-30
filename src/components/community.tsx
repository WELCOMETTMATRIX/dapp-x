import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe2,
  Plus,
  Rocket,
  ShieldCheck,
  Users,
  X,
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
import { categories, chains } from "@/lib/catalog";
import { getVoteState, submitDapp, voteDapp } from "@/lib/community.functions";
import {
  listingProgress,
  socialLabels,
  submissionSchema,
  visibleLinks,
  type CommunityDapp,
} from "@/lib/community";

export function SubmitDappDialog({
  open,
  onOpenChange,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: (name: string) => void;
}) {
  const client = useQueryClient();
  const submit = useServerFn(submitDapp);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (result.ok) void client.invalidateQueries({ queryKey: ["community"] });
    },
  });
  const close = (value: boolean) => {
    if (mutation.isPending) return;
    onOpenChange(value);
    if (!value) {
      mutation.reset();
      setError("");
    }
  };
  const handle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    mutation.reset();
    const f = new FormData(e.currentTarget);
    const links = Object.fromEntries(Object.keys(socialLabels).map((k) => [k, f.get(k) ?? ""]));
    const result = submissionSchema.safeParse({
      name: f.get("name"),
      website: f.get("website"),
      description: f.get("description"),
      category: f.get("category"),
      chain: f.get("chain"),
      creator_name: f.get("creator_name"),
      links,
      consent: f.get("consent") === "on",
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your submission.");
      return;
    }
    setName(result.data.name);
    mutation.mutate({ data: result.data });
  };
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="submission-dialog">
        <DialogHeader>
          <span className="community-icon">
            <Rocket size={24} />
          </span>
          <DialogTitle>
            {mutation.data?.ok ? "Your next chapter starts here." : "Put your dapp on the map."}
          </DialogTitle>
          <DialogDescription>
            No account. No listing fee. Let the community decide.
          </DialogDescription>
        </DialogHeader>
        {mutation.data?.ok ? (
          <div className="submission-success">
            <CheckCircle2 size={42} />
            <h3>{name} is in community voting</h3>
            <p>{mutation.data.message}</p>
            <button
              className="primary-button"
              onClick={() => {
                close(false);
                onSubmitted?.(name);
              }}
            >
              View your submission <ArrowUpRight size={16} />
            </button>
          </div>
        ) : (
          <form className="submission-form" onSubmit={handle}>
            <div className="form-section-title">
              01 <span>The dapp</span>
            </div>
            <div className="form-columns">
              <label>
                Dapp name
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Your dapp’s name"
                />
              </label>
              <label>
                Website
                <input
                  name="website"
                  type="url"
                  required
                  maxLength={500}
                  placeholder="https://your-dapp.com"
                />
              </label>
            </div>
            <label>
              What does it do?
              <textarea
                name="description"
                required
                minLength={30}
                maxLength={1200}
                rows={3}
                placeholder="Tell the community what makes your dapp useful. At least 30 characters."
              />
            </label>
            <div className="form-columns">
              <label>
                Category
                <Select name="category" required>
                  <SelectTrigger aria-label="Submission category">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label>
                Ecosystem
                <Select name="chain" required>
                  <SelectTrigger aria-label="Submission ecosystem">
                    <SelectValue placeholder="Choose an ecosystem" />
                  </SelectTrigger>
                  <SelectContent>
                    {chains.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>
            <div className="form-section-title">
              02 <span>The creator</span>
            </div>
            <label>
              Creator name
              <input
                name="creator_name"
                required
                minLength={2}
                maxLength={80}
                placeholder="Your name, handle, or team"
              />
            </label>
            <p className="form-hint">
              Give people a way to discover your work. All links below are optional and public.
            </p>
            <div className="form-columns">
              {Object.entries(socialLabels).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input name={key} type="url" maxLength={500} placeholder="https://…" />
                </label>
              ))}
            </div>
            <label className="consent-label">
              <input type="checkbox" name="consent" required />
              <span>
                I have permission to share this dapp and these creator details publicly. I
                understand that 100 votes means a community listing, not a safety endorsement.
              </span>
            </label>
            {(error || (mutation.data && !mutation.data.ok) || mutation.isError) && (
              <p role="alert" className="form-error">
                {error || mutation.data?.message || "Submission failed. Please try again."}
              </p>
            )}
            <div className="submission-footer">
              <span>
                <ShieldCheck size={14} />
                100 votes → automatically listed
              </span>
              <button className="primary-button" type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Submitting…" : "Submit for voting"}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CommunityCards({
  items,
  voting = true,
}: {
  items: CommunityDapp[];
  voting?: boolean;
}) {
  const client = useQueryClient();
  const getState = useServerFn(getVoteState);
  const vote = useServerFn(voteDapp);
  const [selected, setSelected] = useState<CommunityDapp | null>(null);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const state = useMutation({ mutationFn: getState });
  const [confirmedVotes, setConfirmedVotes] = useState<string[]>([]);
  const { mutate: initialize } = state;
  const ids = items.map((d) => d.id).join(",");
  useEffect(() => {
    if (voting) initialize({ data: { ids: ids ? ids.split(",") : [] } });
  }, [ids, voting, initialize]);
  const mutation = useMutation({
    mutationFn: (variables: { data: { id: string } }) => vote(variables),
    onSuccess: (result, variables) => {
      setMessage(result.message);
      if (result.ok) {
        setConfirmedVotes((previous) => [...new Set([...previous, variables.data.id])]);
        void client.invalidateQueries({ queryKey: ["community"] });
        initialize({ data: { ids: ids ? ids.split(",") : [] } });
      }
    },
  });
  const current = items.find((d) => d.id === selected?.id) ?? selected;
  const cast = (id: string) => {
    setMessage("");
    mutation.mutate({ data: { id } });
  };
  const voteButton = (d: CommunityDapp) => {
    const voted = state.data?.ids.includes(d.id) || confirmedVotes.includes(d.id);
    return (
      <button
        className={`vote-button ${voted ? "voted" : ""}`}
        aria-label={`${voted ? "Voted for" : "Vote for"} ${d.name}`}
        disabled={!state.data || !!state.data.error || mutation.isPending || voted}
        onClick={() => cast(d.id)}
      >
        {voted ? <Check size={16} /> : <ArrowUp size={16} />}
        <span>
          {voted
            ? "Voted"
            : mutation.isPending && mutation.variables?.data.id === d.id
              ? "Voting…"
              : "Vote"}
        </span>
        <strong>{d.votes}</strong>
      </button>
    );
  };
  return (
    <>
      {(message || mutation.isError || state.isError || state.data?.error) && (
        <p role="status" className="community-notice">
          {message ||
            state.data?.error ||
            "Voting could not connect. Refresh the page to try again."}
        </p>
      )}
      <div className="community-grid">
        {items.map((d) => {
          const progress = listingProgress(d.votes);
          return (
            <article className="community-card" key={d.id}>
              <div className="community-card-top">
                <span className="community-avatar">{d.name.slice(0, 1).toUpperCase()}</span>
                <div>
                  <button
                    className="community-name"
                    onClick={() => {
                      setSelected(d);
                      setCopied(false);
                    }}
                  >
                    {d.name}
                    <ArrowUpRight size={14} />
                  </button>
                  <span className="creator-byline">by {d.creator_name}</span>
                </div>
                <span className={`community-status ${progress.listed ? "listed" : ""}`}>
                  {progress.listed ? <CheckCircle2 size={12} /> : <Users size={12} />}{" "}
                  {progress.listed ? "Listed" : "In voting"}
                </span>
              </div>
              <p className="community-description">{d.description}</p>
              <div className="community-tags">
                <span>{d.category}</span>
                <span>
                  <Globe2 size={11} />
                  {d.chain}
                </span>
              </div>
              <div className="vote-progress">
                <div>
                  <strong>
                    {d.votes} <span>/ 100 votes</span>
                  </strong>
                  <span>
                    {progress.listed ? "Community approved" : `${progress.remaining} to go`}
                  </span>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${d.name} listing progress`}
                  aria-valuenow={Math.min(d.votes, 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${progress.percent}%` }} />
                </div>
              </div>
              <div className="community-card-footer">
                {voting ? (
                  voteButton(d)
                ) : (
                  <span className="listed-label">
                    <CheckCircle2 size={14} />
                    Community listed
                  </span>
                )}
                <button
                  className="community-detail-button"
                  onClick={() => {
                    setSelected(d);
                    setCopied(false);
                  }}
                >
                  View dapp <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="detail-dialog">
          {current && (
            <>
              <DialogHeader>
                <span className="community-avatar large">
                  {current.name.slice(0, 1).toUpperCase()}
                </span>
                <DialogTitle>{current.name}</DialogTitle>
                <DialogDescription>
                  {current.category} · {current.chain} · by {current.creator_name}
                </DialogDescription>
              </DialogHeader>
              <p className="detail-description">{current.description}</p>
              <div className="detail-metrics">
                <div>
                  <span>Community votes</span>
                  <strong>{current.votes} / 100</strong>
                </div>
                <div>
                  <span>Listing status</span>
                  <strong>{current.votes >= 100 ? "Listed" : "In voting"}</strong>
                </div>
              </div>
              <div className="creator-links">
                {visibleLinks(current.links).map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                    {socialLabels[key as keyof typeof socialLabels]}
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
              <p className="risk-note">
                <ShieldCheck size={18} />
                Creator information is self-submitted, not verified. Community votes are not a
                security audit. Research before connecting a wallet.
              </p>
              <a
                className="primary-button"
                href={current.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit dapp
                <ExternalLink size={16} />
              </a>
              <div className="community-detail-footer">
                {voting && voteButton(current)}
                <button
                  className="community-detail-button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        `${window.location.origin}/community?q=${encodeURIComponent(current.name)}`,
                      );
                      setCopied(true);
                    } catch {
                      setMessage("Copy the address from your browser to share this dapp.");
                    }
                  }}
                >
                  <Copy size={14} />
                  {copied ? "Link copied" : "Copy discovery link"}
                </button>
              </div>
              {message && (
                <p role="status" className="community-notice">
                  {message}
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
