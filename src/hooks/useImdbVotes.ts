import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchImdbVotes } from "../api/omdb";
import type { EpisodeSelection } from "../types/tv";
import { ratingsCacheTime } from "./useImdbRatings";

interface CachedVotes {
  votes: number;
  fetchedAt: number;
  finished: boolean;
}

function readVotes(key: string): CachedVotes | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      Number.isSafeInteger(saved?.votes) &&
      saved.votes > 0 &&
      Number.isFinite(saved.fetchedAt) &&
      saved.fetchedAt <= Date.now()
    )
      return saved;
  } catch {
    // Ignore unavailable storage or invalid saved data.
  }
  return undefined;
}

function useImdbVotes(
  imdbId: string | null,
  { season, number }: EpisodeSelection,
  finished: boolean,
  enabled: boolean,
) {
  const key = `imdb-votes:${imdbId}:${season}:${number}`;
  const cached = useMemo(() => readVotes(key), [key]);
  return useQuery({
    queryKey: ["imdb-votes", imdbId, season, number],
    enabled: enabled && !!imdbId && !!import.meta.env.VITE_OMDB_API_KEY,
    retry: false,
    initialData: cached,
    initialDataUpdatedAt: cached?.fetchedAt,
    staleTime: (query) => ratingsCacheTime(query.state.data?.finished),
    queryFn: async () => {
      if (!imdbId) throw new Error("Missing IMDb ID");
      const votes = await fetchImdbVotes(imdbId, season, number);
      const data = { votes, fetchedAt: Date.now(), finished };
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        // The in-memory cache still works.
      }
      return data;
    },
  });
}

export default useImdbVotes;
