import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";
export const LISTING_THRESHOLD = 100;
export type CommunityDapp = Tables<"community_dapps">;
export const socialLabels = {
  twitter: "Twitter / X",
  youtube: "YouTube",
  facebook: "Facebook",
  productHunt: "Product Hunt",
  discord: "Discord",
  github: "GitHub",
  other: "Other link",
};
export const socialHosts: Record<string, string[]> = {
  twitter: ["twitter.com", "x.com"],
  youtube: ["youtube.com", "youtu.be"],
  facebook: ["facebook.com", "fb.com"],
  productHunt: ["producthunt.com"],
  discord: ["discord.gg", "discord.com"],
  github: ["github.com"],
};
export function publicHttps(value: string) {
  try {
    const u = new URL(value);
    const h = u.hostname.toLowerCase();
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      h.includes(".") &&
      !h.includes(":") &&
      !/^\d+(\.\d+){3}$/.test(h) &&
      !["localhost", "local", "internal", "test", "invalid"].some(
        (s) => h === s || h.endsWith(`.${s}`),
      )
    );
  } catch {
    return false;
  }
}
export function canonicalWebsite(value: string) {
  const u = new URL(value);
  u.hash = "";
  u.search = "";
  u.hostname = u.hostname.toLowerCase().replace(/^www\./, "");
  return u.href.replace(/\/$/, "");
}
const https = z
  .string()
  .trim()
  .max(500)
  .refine(publicHttps, "Use a public HTTPS website, without credentials or a custom port.");
const social = (key: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) =>
        !value ||
        (publicHttps(value) &&
          (!socialHosts[key] ||
            socialHosts[key].some((host) => {
              const h = new URL(value).hostname;
              return h === host || h.endsWith(`.${host}`);
            }))),
      `Enter a valid HTTPS ${socialLabels[key as keyof typeof socialLabels]} link, or leave it blank.`,
    )
    .default("");
export const submissionSchema = z.object({
  name: z.string().trim().min(2, "Dapp name must have at least 2 characters.").max(80),
  website: https.transform(canonicalWebsite),
  description: z.string().trim().min(30, "Describe your dapp in at least 30 characters.").max(1200),
  category: z.string().trim().min(1, "Choose a category.").max(80),
  chain: z.string().trim().min(1, "Choose an ecosystem.").max(80),
  creator_name: z.string().trim().min(2, "Add a creator name with at least 2 characters.").max(80),
  links: z.object({
    twitter: social("twitter"),
    youtube: social("youtube"),
    facebook: social("facebook"),
    productHunt: social("productHunt"),
    discord: social("discord"),
    github: social("github"),
    other: social("other"),
  }),
  consent: z.literal(true, {
    error: "Confirm that your submission and creator links can be public.",
  }),
});
export type Submission = z.infer<typeof submissionSchema>;
export interface CommunityFilters {
  q?: string | undefined;
  status?: string | undefined;
  sort?: string | undefined;
  page?: number | undefined;
  chain?: string | undefined;
  category?: string | undefined;
}
export const communityFilterSchema = z.object({
  q: z.string().max(200).optional(),
  status: z.enum(["all", "pending", "listed"]).optional(),
  sort: z.enum(["votes", "new"]).optional(),
  page: z.number().int().min(1).max(100000).optional(),
  chain: z.string().max(80).optional(),
  category: z.string().max(80).optional(),
});
export function listingProgress(votes: number) {
  return {
    percent: Math.min(100, Math.max(0, votes)),
    remaining: Math.max(0, LISTING_THRESHOLD - votes),
    listed: votes >= LISTING_THRESHOLD,
  };
}
export function visibleLinks(links: CommunityDapp["links"]) {
  if (!links || typeof links !== "object" || Array.isArray(links)) return [];
  return Object.entries(links).filter(
    (entry): entry is [string, string] =>
      typeof entry[1] === "string" &&
      publicHttps(entry[1]) &&
      Object.hasOwn(socialLabels, entry[0]),
  );
}
