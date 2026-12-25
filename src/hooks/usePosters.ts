import { useState } from "react";
import type { MediaType } from "../types/media";
import type { MovieDetails } from "../types/movies";
import type { TvDetails } from "../types/tv";

export default function usePosters(
  type: MediaType,
  id: number,
  media?: MovieDetails | TvDetails,
) {
  const key = `movie-browser:poster:${type}:${id}`;
  const [preferred, setPreferred] = useState(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });

  // Keep the original first, even if TMDB also lists it in images.
  const paths = new Set<string>();
  if (media?.poster_path) paths.add(media.poster_path);
  for (const poster of media?.images?.posters ?? [])
    paths.add(poster.file_path);
  const posters = [...paths];
  const index = preferred ? Math.max(0, posters.indexOf(preferred)) : 0;

  function select(index: number) {
    const path = posters[index];
    if (!path) return;
    setPreferred(path);
    try {
      // TMDB may reorder images, so remember the file instead of its index.
      if (index === 0) localStorage.removeItem(key);
      else localStorage.setItem(key, path);
    } catch {
      // Switching still works when storage is disabled.
    }
  }

  return { path: posters[index], posters, index, select };
}
