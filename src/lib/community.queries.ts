import { queryOptions } from "@tanstack/react-query";
import { getCommunity } from "./community.functions";
import type { CommunityFilters } from "./community";
export const communityQuery = (filters: CommunityFilters = {}) =>
  queryOptions({
    queryKey: ["community", filters],
    queryFn: () => getCommunity({ data: filters }),
    staleTime: 15000,
  });
