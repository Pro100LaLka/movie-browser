import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchImdbRatings } from "../api/omdb";

interface CachedSeason {
  ratings: Record<number, number>;
  fetchedAt: number;
  finished: boolean;
}

function readCache(key: string): CachedSeason | undefined {
  try {
    const cached = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      cached?.ratings &&
      Number.isFinite(cached.fetchedAt) &&
      cached.fetchedAt <= Date.now() &&
      Object.values(cached.ratings).every(Number.isFinite)
    )
      return cached;
  } catch {
    // Storage may be disabled or contain invalid JSON.
  }
  return undefined;
}

export function ratingsCacheTime(finished?: boolean) {
  return finished ? 24 * 60 * 60 * 1000 : 15 * 60 * 1000;
}

function useImdbRatings(
  imdbId: string | null,
  season: number,
  episodeCount: number,
  enabled: boolean,
) {
  const key = `imdb-ratings:${imdbId}:${season}`;
  const cached = useMemo(() => readCache(key), [key]);
  const available = !!imdbId && !!import.meta.env.VITE_OMDB_API_KEY;
  const query = useQuery({
    queryKey: ["imdb-ratings", imdbId, season],
    enabled: enabled && available && episodeCount > 0,
    retry: false,
    initialData: cached,
    initialDataUpdatedAt: cached?.fetchedAt,
    staleTime: (query) => ratingsCacheTime(query.state.data?.finished),
    queryFn: async ({ client, queryKey }) => {
      if (!imdbId) throw new Error("Missing IMDb ID");
      const { ratings, releaseDates } = await fetchImdbRatings(imdbId, season);
      // An upcoming season can be entirely unrated. Don't erase existing scores.
      const previous = client.getQueryData<CachedSeason>(queryKey);
      if (
        !Object.keys(ratings).length &&
        previous &&
        Object.keys(previous.ratings).length
      )
        throw new Error("IMDb returned no scores");
      const today = new Date().toISOString().slice(0, 10);
      // Keep refreshing through the day the finale airs.
      const finished =
        releaseDates.length >= episodeCount &&
        releaseDates.every((date) => date && date !== "N/A" && date < today);
      const data = { ratings, fetchedAt: Date.now(), finished };
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        // TanStack Query still keeps the ratings in memory.
      }
      return data;
    },
  });

  return { query, available };
}

export default useImdbRatings;
