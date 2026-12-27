import type { MediaVideo } from "../types/media";

export default function getTrailer(videos: MediaVideo[] = []) {
  const trailers = videos.filter(
    (video) =>
      video.site === "YouTube" && video.type === "Trailer" && video.key,
  );
  return trailers.find((video) => video.official) ?? trailers[0];
}
