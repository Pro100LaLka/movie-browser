import type { MediaSummary } from "../../types/media";
import MediaCard from "./MediaCard";

interface MediaListProps {
  mediaList: MediaSummary[] | undefined;
}

function MediaList({ mediaList }: MediaListProps) {
  if (!mediaList) return null;

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6">
      {mediaList.map((media) => (
        <li key={`${"title" in media ? "movie" : "tv"}-${media.id}`}>
          <MediaCard media={media} />
        </li>
      ))}
    </ul>
  );
}

export default MediaList;
