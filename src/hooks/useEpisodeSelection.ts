import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router";
import type { EpisodeSelection, SeasonSummary } from "../types/tv";

function parseEpisode(params: URLSearchParams, seasons: SeasonSummary[]) {
  const season = params.get("season") ?? "";
  const number = params.get("episode") ?? "";
  if (!/^\d+$/.test(season) || !/^\d+$/.test(number)) return;

  const match = seasons.find((s) => s.season_number === Number(season));
  if (!match || Number(number) < 1 || Number(number) > match.episode_count)
    return;

  return { season: Number(season), number: Number(number) };
}

function useEpisodeSelection(id: number, seasons: SeasonSummary[]) {
  const [params, setParams] = useSearchParams();
  const storageKey = `movie-browser:episode:${id}`;
  const episode = parseEpisode(params, seasons);

  const selectEpisode = useCallback(
    (next: EpisodeSelection) => {
      const updated = new URLSearchParams(params);
      updated.set("season", String(next.season));
      updated.set("episode", String(next.number));
      setParams(updated, { replace: true, preventScrollReset: true });
    },
    [params, setParams],
  );

  useEffect(() => {
    if (episode) {
      try {
        localStorage.setItem(
          storageKey,
          `season=${episode.season}&episode=${episode.number}`,
        );
      } catch {
        // The URL still works when storage is disabled.
      }
      return;
    }

    const first = seasons.find((s) => s.season_number > 0) ?? seasons[0];
    if (!first) return;
    let initial = { season: first.season_number, number: 1 };
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved)
        initial = parseEpisode(new URLSearchParams(saved), seasons) ?? initial;
    } catch {
      // Start at the first episode if storage is unavailable.
    }
    selectEpisode(initial);
  }, [episode, seasons, storageKey, selectEpisode]);

  return { episode, selectEpisode };
}

export default useEpisodeSelection;
