import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchMovieBatch } from "../api/movies";
import { TMDB_MAX_PAGE } from "../constants/movies";
import type { MediaSort } from "../constants/media";
import type { MovieFilters } from "../types/movies";

function useMoviesQuery(
  genreId: number,
  sorting: MediaSort,
  filters: MovieFilters,
  enabled: boolean,
) {
  return useInfiniteQuery({
    queryKey: ["movies", "infinite", genreId, sorting, filters],
    queryFn: ({ pageParam }) =>
      fetchMovieBatch(genreId, sorting, filters, pageParam),

    initialPageParam: 1,
    getNextPageParam: (lastBatch) => {
      const next = lastBatch.endPage + 1;
      return next <= Math.min(lastBatch.totalPages, TMDB_MAX_PAGE)
        ? next
        : undefined;
    },

    enabled,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });
}

export default useMoviesQuery;
