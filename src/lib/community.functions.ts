import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { communityFilterSchema, submissionSchema } from "./community";
export const getCommunity = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => communityFilterSchema.parse(data))
  .handler(async ({ data }) => {
    const { readCommunity } = await import("./community.server");
    return readCommunity(data);
  });
export const submitDapp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => submissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { createSubmission } = await import("./community.server");
    return createSubmission(data);
  });
export const voteDapp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { castVote } = await import("./community.server");
    return castVote(data.id);
  });
export const getVoteState = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ ids: z.array(z.string().uuid()).max(12) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { readVoteState } = await import("./community.server");
    return readVoteState(data.ids);
  });
