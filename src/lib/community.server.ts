import { getCookie, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { canonicalWebsite, type CommunityFilters, type Submission } from "./community";
import { categories, chains, dapps } from "./catalog";
const fields =
  "id,name,website,description,category,chain,creator_name,links,votes,status,created_at" as const;
export async function readCommunity(filters: CommunityFilters) {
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
  let rows: NonNullable<Awaited<ReturnType<typeof query.range>>["data"]> = [];
  let total = 0;
  // Continue if the service returns less than a screenful.
  while (rows.length < size) {
    const { data, count, error } = await query
      .order("id")
      .range((page - 1) * size + rows.length, page * size - 1);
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
async function voterHash(create = true) {
  setResponseHeader("Cache-Control", "private, no-store");
  let token = getCookie("dappatlas-voter-v1");
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) return null;
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    setCookie("dappatlas-voter-v1", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
export async function readVoteState(ids: string[]) {
  const hash = await voterHash();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("community_votes")
    .select("community_dapp_id")
    .eq("voter_hash", hash!)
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
