// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { issueVoterCookie } from "@/lib/community-identity.server";
const mocks = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  allowed: true,
  duplicate: false,
  rpc: vi.fn(),
  setCookie: vi.fn(),
  setHeader: vi.fn(),
  insert: vi.fn(),
}));
vi.mock("@tanstack/react-start/server", () => ({
  getCookie: () => mocks.cookie,
  setCookie: mocks.setCookie,
  setResponseHeader: mocks.setHeader,
  getRequestIP: () => "unit-test-network",
  getRequestHeader: () => undefined,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: mocks.rpc, from: () => ({ insert: mocks.insert }) },
}));
import { castVote, createSubmission, readVoteState } from "@/lib/community.server";
import { submissionSchema } from "@/lib/community";
const testSecret = "unit-tests-only-not-a-deployment-credential";
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("COMMUNITY_SESSION_SECRET", testSecret);
  mocks.cookie = undefined;
  mocks.allowed = true;
  mocks.duplicate = false;
  mocks.rpc.mockImplementation(async (name: string) => ({
    data: name === "check_community_limit" ? mocks.allowed : !mocks.duplicate,
    error: null,
  }));
  mocks.insert.mockReturnValue({
    select: () => ({ single: async () => ({ data: { id: "test-result" }, error: null }) }),
  });
});
describe("Server-enforced community writes", () => {
  it("blocks voting without an issued cookie before persistence", async () => {
    expect((await castVote("00000000-0000-4000-8000-000000000001")).ok).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("blocks forged identities", async () => {
    mocks.cookie = "a".repeat(64) + "." + "b".repeat(64);
    expect((await castVote("00000000-0000-4000-8000-000000000001")).ok).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("passes only a verified, private hash to the atomic vote operation", async () => {
    mocks.cookie = await issueVoterCookie(testSecret);
    expect((await castVote("00000000-0000-4000-8000-000000000001")).ok).toBe(true);
    expect(mocks.rpc).toHaveBeenCalledWith("cast_community_vote", {
      p_dapp_id: "00000000-0000-4000-8000-000000000001",
      p_voter_hash: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    expect(mocks.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
  it("returns a duplicate without pretending another vote counted", async () => {
    mocks.cookie = await issueVoterCookie(testSecret);
    mocks.duplicate = true;
    const result = await castVote("00000000-0000-4000-8000-000000000001");
    expect(result.duplicate).toBe(true);
    expect(result.message).toContain("already voted");
  });
  it("fails closed when the request budget is exhausted", async () => {
    mocks.cookie = await issueVoterCookie(testSecret);
    mocks.allowed = false;
    expect((await castVote("00000000-0000-4000-8000-000000000001")).ok).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalledWith("cast_community_vote", expect.anything());
  });
  it("issues secure, http-only, partitioned cookies without returning their value", async () => {
    const result = await readVoteState([]);
    expect(result).toEqual({ ids: [], error: null });
    expect(mocks.setCookie).toHaveBeenCalledWith(
      "dappatlas-voter-v2",
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "none",
        partitioned: true,
        path: "/",
      }),
    );
  });
  it("rejects unknown ecosystems before inserting", async () => {
    const input = submissionSchema.parse({
      name: "Test independent dapp",
      website: "https://unit.example.org",
      description: "A sufficiently detailed decentralized app description.",
      category: "Lending",
      chain: "Not a real chain",
      creator_name: "Test creator",
      links: {},
      consent: true,
    });
    expect((await createSubmission(input)).ok).toBe(false);
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("blocks duplicate source-catalog submissions", async () => {
    const input = submissionSchema.parse({
      name: "Aave V3",
      website: "https://aave.com",
      description: "A sufficiently detailed decentralized app description.",
      category: "Lending",
      chain: "Ethereum",
      creator_name: "Test creator",
      links: {},
      consent: true,
    });
    expect((await createSubmission(input)).ok).toBe(false);
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("inserts only submission fields, not supplied vote counts or status", async () => {
    const input = submissionSchema.parse({
      name: "Unit independent dapp",
      website: "https://unit.example.org",
      description: "A sufficiently detailed decentralized app description.",
      category: "Lending",
      chain: "Ethereum",
      creator_name: "Test creator",
      links: {},
      consent: true,
      votes: 100,
      status: "listed",
    });
    expect((await createSubmission(input)).ok).toBe(true);
    expect(mocks.insert.mock.calls[0]?.[0]).not.toHaveProperty("votes");
    expect(mocks.insert.mock.calls[0]?.[0]).not.toHaveProperty("status");
  });
});
