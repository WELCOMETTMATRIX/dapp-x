import { describe, expect, it } from "vitest";
import {
  canonicalWebsite,
  listingProgress,
  publicHttps,
  submissionSchema,
  visibleLinks,
} from "@/lib/community";
const valid = {
  name: "Independent Dapp",
  website: "https://independent.example.org",
  description: "A community dapp for exchanging useful decentralized information.",
  category: "Lending",
  chain: "Ethereum",
  creator_name: "Independent creator",
  links: {},
  consent: true,
};
describe("Community rules", () => {
  it("keeps 99 votes pending and lists exactly at 100", () => {
    expect(listingProgress(99)).toEqual({ percent: 99, remaining: 1, listed: false });
    expect(listingProgress(100)).toEqual({ percent: 100, remaining: 0, listed: true });
    expect(listingProgress(101)).toEqual({ percent: 100, remaining: 0, listed: true });
  });
  it("accepts a creator name with no social accounts or login", () => {
    const result = submissionSchema.parse(valid);
    expect(result.creator_name).toBe(valid.creator_name);
    expect(result.links.twitter).toBe("");
    expect(result).not.toHaveProperty("password");
  });
  it("requires public sharing consent", () => {
    expect(submissionSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
  it("rejects javascript, credentials, private hosts and IP addresses", () => {
    for (const website of [
      "javascript:alert(1)",
      "http://example.org",
      "https://user:password@example.org",
      "https://127.0.0.1",
      "https://localhost",
      "https://app.internal",
      "https://[::1]",
      "https://example.org:8443",
    ])
      expect(submissionSchema.safeParse({ ...valid, website }).success, website).toBe(false);
  });
  it("rejects misleading provider links", () => {
    expect(
      submissionSchema.safeParse({
        ...valid,
        links: { twitter: "https://x.com.attacker.example.org" },
      }).success,
    ).toBe(false);
    expect(
      submissionSchema.safeParse({
        ...valid,
        links: {
          twitter: "https://x.com/creator",
          youtube: "https://youtube.com/@creator",
          productHunt: "https://producthunt.com/products/dapp",
        },
      }).success,
    ).toBe(true);
  });
  it("normalizes website variants to prevent repeated root submissions", () => {
    expect(canonicalWebsite("https://www.Example.org/?ref=creator#about")).toBe(
      "https://example.org",
    );
    expect(canonicalWebsite("https://example.org/")).toBe("https://example.org");
  });
  it("does not display unexpected or unsafe creator links", () => {
    expect(
      visibleLinks({
        twitter: "javascript:alert(1)",
        other: "https://example.org",
        password: "private",
        toString: "https://example.org",
      }),
    ).toEqual([["other", "https://example.org"]]);
  });
  it("limits description length and strips submitted vote counts", () => {
    expect(submissionSchema.safeParse({ ...valid, description: "short" }).success).toBe(false);
    expect(submissionSchema.parse({ ...valid, votes: 100, status: "listed" })).not.toHaveProperty(
      "votes",
    );
    expect(submissionSchema.parse({ ...valid, status: "listed" })).not.toHaveProperty("status");
  });
  it("accepts public HTTPS dapp URLs", () => expect(publicHttps("https://aave.com")).toBe(true));
});
