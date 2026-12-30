// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  hashPrivateIdentity,
  issueVoterCookie,
  verifyVoterCookie,
} from "@/lib/community-identity.server";
// A deliberately fake, test-only signing value, never a deployment credential.
const testSecret = "unit-tests-only-not-a-deployment-credential";
describe("Anonymous signed identity", () => {
  it("accepts a server-signed identity and returns only its keyed hash", async () => {
    const cookie = await issueVoterCookie(testSecret);
    const identity = await verifyVoterCookie(cookie, testSecret);
    expect(identity).toMatch(/^[a-f0-9]{64}$/);
    expect(identity).not.toBe(cookie.split(".")[0]);
    expect(await verifyVoterCookie(cookie, testSecret)).toBe(identity);
  });
  it("rejects a forged cookie and modified signatures", async () => {
    expect(await verifyVoterCookie("a".repeat(64), testSecret)).toBeNull();
    const cookie = await issueVoterCookie(testSecret);
    const altered = (cookie.startsWith("a") ? "b" : "a") + cookie.slice(1);
    expect(await verifyVoterCookie(altered, testSecret)).toBeNull();
    expect(await verifyVoterCookie(undefined, testSecret)).toBeNull();
  });
  it("does not accept an identity signed by a different secret", async () => {
    const cookie = await issueVoterCookie(testSecret);
    expect(await verifyVoterCookie(cookie, testSecret + "other")).toBeNull();
  });
  it("separates network and voter hashes", async () => {
    expect(await hashPrivateIdentity("network:value", testSecret)).not.toBe(
      await hashPrivateIdentity("identity:value", testSecret),
    );
  });
  it("requires a sufficiently long secret", async () => {
    await expect(issueVoterCookie("short")).rejects.toThrow("not configured");
  });
});
