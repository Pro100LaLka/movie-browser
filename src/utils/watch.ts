import type { MediaType } from "../types/media";
import type { EpisodeSelection } from "../types/tv";

export function getWatchUrl(
  mediaType: MediaType,
  id: number,
  server: number,
  episode?: EpisodeSelection,
) {
  const isTv = mediaType === "tv";
  const season = episode?.season ?? 1;
  const number = episode?.number ?? 1;

  if (server === 2) {
    return isTv
      ? `https://autoembed.me/tv/tmdb/${id}-${season}-${number}`
      : `https://autoembed.me/movie/tmdb/${id}`;
  }

  if (server === 3) {
    return isTv
      ? `https://vidsrc.io/embed/tv/${id}/${season}/${number}`
      : `https://vidsrc.io/embed/movie/${id}`;
  }

  // Our servers 1, 4–8 correspond to Nunes servers 1–6.
  const nunesServer = server === 1 ? 1 : server - 2;
  const params = isTv ? `&s=${season}&e=${number}` : "";
  return `https://tmdbplayer.nunesnetwork.com/?type=${mediaType}&id=${id}${params}&server=${nunesServer}`;
}
