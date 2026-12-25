import { useInfiniteQuery } from "@tanstack/react-query";
import { selectSearchResults } from "../utils/select";
import type { SearchType } from "../types/media";
import { fetchSearchResults } from "../api/search";
import { TMDB_MAX_PAGE } from "../constants/media";

function useSearchQuery(query: string, type: SearchType, enabled = true) {
  return useInfiniteQuery({
    queryKey: ["search", query, type],
    queryFn: ({ signal, pageParam }) =>
      fetchSearchResults(query, type, pageParam, signal),
    enabled: enabled && !!query,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.page < Math.min(lastPage.total_pages, TMDB_MAX_PAGE))
        return lastPage.page + 1;
      return undefined;
    },
    select: selectSearchResults,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });
}

export default useSearchQuery;
