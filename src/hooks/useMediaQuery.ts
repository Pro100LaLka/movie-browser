import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchMovieBatch } from "../api/movies";
import { fetchTvBatch } from "../api/tv";
import { TMDB_MAX_PAGE, type MediaSort } from "../constants/media";
import type {
  MediaBatch,
  MediaFilters,
  MediaSummary,
  MediaType,
} from "../types/media";

function useMediaQuery(
  mediaType: MediaType,
  genreId: number,
  sorting: MediaSort,
  filters: MediaFilters,
  enabled: boolean,
) {
  const fetchBatch = mediaType === "tv" ? fetchTvBatch : fetchMovieBatch;

  return useInfiniteQuery({
    queryKey: [mediaType, "infinite", genreId, sorting, filters],
    queryFn: ({ pageParam }): Promise<MediaBatch<MediaSummary>> =>
      fetchBatch(genreId, sorting, filters, pageParam),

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

export default useMediaQuery;
