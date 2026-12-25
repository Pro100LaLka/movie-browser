import type { MediaType } from "../types/media";

export function getWatchUrl(mediaType: MediaType, id: number, server: number) {
  const isTv = mediaType === "tv";

  if (server === 2) {
    return isTv
      ? `https://autoembed.me/tv/tmdb/${id}-1-1`
      : `https://autoembed.me/movie/tmdb/${id}`;
  }

  if (server === 3) {
    return isTv
      ? `https://vidsrc.io/embed/tv/${id}/1/1`
      : `https://vidsrc.io/embed/movie/${id}`;
  }

  // Our servers 1, 4–8 correspond to Nunes servers 1–6.
  const nunesServer = server === 1 ? 1 : server - 2;
  const episode = isTv ? "&s=1&e=1" : "";
  return `https://tmdbplayer.nunesnetwork.com/?type=${mediaType}&id=${id}${episode}&server=${nunesServer}`;
}
