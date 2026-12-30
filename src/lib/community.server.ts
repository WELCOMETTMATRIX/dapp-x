import {
  getCookie,
  setCookie,
  setResponseHeader,
  getRequestIP,
  getRequestHeader,
} from "@tanstack/react-start/server";
import { canonicalWebsite, type CommunityFilters, type Submission } from "./community";
import { categories, chains, dapps } from "./catalog";
import {
  hashPrivateIdentity,
  issueVoterCookie,
  verifyVoterCookie,
} from "./community-identity.server";
const fields =
  "id,name,website,description,category,chain,creator_name,links,votes,status,created_at" as const;
export async function readCommunity(filters: CommunityFilters) {
  try {
    return await readCommunityData(filters);
  } catch {
    return {
      items: [],
      total: 0,
      pending: 0,
      listed: 0,
      error: "Community data is temporarily unavailable. Please retry.",
    };
  }
}
async function readCommunityData(filters: CommunityFilters) {
  const { supabasePublic } = await import("@/integrations/supabase/client.server");
  const page = filters.page ?? 1,
    size = 12;
  let query = supabasePublic.from("community_dapps").select(fields, { count: "exact" });
  if (filters.status && filters.status !== "all") query = query.eq("status", filters.status);
  if (filters.chain) query = query.eq("chain", filters.chain);
  if (filters.category) query = query.eq("category", filters.category);
  const q = (filters.q ?? "").trim().replace(/[^\p{L}\p{N} -]/gu, " ");
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%,creator_name.ilike.%${q}%`);
  query =
    filters.sort === "new"
      ? query.order("created_at", { ascending: false })
      : query.order("votes", { ascending: false });
  query = query.order("id");
  let rows: NonNullable<Awaited<ReturnType<typeof query.range>>["data"]> = [];
  let total = 0;
  // Continue if the service returns less than a screenful.
  while (rows.length < size) {
    const { data, count, error } = await query.range(
      (page - 1) * size + rows.length,
      page * size - 1,
    );
    if (error) {
      console.error("Community read failed", error.code);
      return {
        items: [],
        total: 0,
        pending: 0,
        listed: 0,
        error: "Community data is temporarily unavailable. Please retry.",
      };
    }
    total = count ?? 0;
    if (!data?.length) break;
    rows.push(...data);
    if ((page - 1) * size + rows.length >= total) break;
  }
  const [pending, listed] = await Promise.all(
    ["pending", "listed"].map((status) =>
      supabasePublic
        .from("community_dapps")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );
  return {
    items: rows,
    total,
    pending: pending?.count ?? 0,
    listed: listed?.count ?? 0,
    error: null as string | null,
  };
}
function sessionSecret() {
  const secret = process.env["COMMUNITY_SESSION_SECRET"];
  if (!secret || secret.length < 32)
    throw new Error("Anonymous sessions are temporarily unavailable.");
  return secret;
}
async function allowRequest(action: "submit" | "vote" | "session") {
  // cf-connecting-ip must be overwritten by the trusted hosting proxy. Never use client-supplied forwarding headers.
  const address = getRequestHeader("cf-connecting-ip") || getRequestIP() || "unknown-network";
  const actor = await hashPrivateIdentity(`network:${address}`, sessionSecret());
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("check_community_limit", {
    p_actor_hash: actor,
    p_action: action,
  });
  return !error && data === true;
}
async function voterHash(create = true) {
  setResponseHeader("Cache-Control", "private, no-store");
  const secret = sessionSecret();
  const existing = await verifyVoterCookie(getCookie("dappatlas-voter-v2"), secret);
  if (existing || !create) return existing;
  if (!(await allowRequest("session"))) return null;
  const cookie = await issueVoterCookie(secret);
  setCookie("dappatlas-voter-v2", cookie, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return verifyVoterCookie(cookie, secret);
}
export async function readVoteState(ids: string[]) {
  const hash = await voterHash();
  if (!hash)
    return { ids: [], error: "Too many anonymous sessions. Please wait a minute and retry." };
  if (!ids.length) return { ids: [], error: null as string | null };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("community_votes")
    .select("community_dapp_id")
    .eq("voter_hash", hash)
    .in("community_dapp_id", ids);
  if (error) return { ids: [], error: "Could not check your votes. Please retry." };
  return { ids: (data ?? []).map((row) => row.community_dapp_id), error: null as string | null };
}
export async function createSubmission(data: Submission) {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!categories.includes(data.category) || !chains.includes(data.chain))
    return { ok: false, message: "Choose an available category and ecosystem." };
  if (
    dapps.some(
      (d) =>
        canonicalWebsite(d.url) === data.website ||
        d.name.toLowerCase() === data.name.toLowerCase(),
    )
  )
    return {
      ok: false,
      message: "This dapp is already in the atlas. Search the explorer to find it.",
    };
  if (!(await allowRequest("submit")))
    return {
      ok: false,
      message: "Too many submissions from this network. Please wait an hour and try again.",
    };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin
    .from("community_dapps")
    .insert({
      name: data.name,
      website: data.website,
      description: data.description,
      category: data.category,
      chain: data.chain,
      creator_name: data.creator_name,
      links: data.links,
    })
    .select("id")
    .single();
  if (error)
    return {
      ok: false,
      message:
        error.code === "23505"
          ? "This website has already been submitted. Support its existing entry."
          : "Your submission could not be saved. Please try again.",
    };
  return {
    ok: true,
    message: "Your dapp is now in community voting. At 100 votes, it will be listed automatically.",
    id: row.id,
  };
}
export async function castVote(id: string) {
  // A vote requires the server-issued cookie from the vote-state initialization.
  const hash = await voterHash(false);
  if (!hash)
    return {
      ok: false,
      duplicate: false,
      message:
        "Allow cookies, then refresh before voting. You can also open the app in its own tab.",
    };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (!(await allowRequest("vote")))
    return {
      ok: false,
      duplicate: false,
      message: "Too many vote requests from this network. Wait a minute and try again.",
    };
  const { data, error } = await supabaseAdmin.rpc("cast_community_vote", {
    p_dapp_id: id,
    p_voter_hash: hash,
  });
  if (error)
    return {
      ok: false,
      duplicate: false,
      message:
        error.code === "23503"
          ? "This dapp is no longer available. Refresh the community."
          : "Your vote could not be saved. Please try again.",
    };
  return {
    ok: true,
    duplicate: !data,
    message: data
      ? "Your vote counted. Thank you for supporting this dapp!"
      : "You already voted for this dapp from this browser.",
  };
}
