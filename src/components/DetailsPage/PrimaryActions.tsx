import { useState } from "react";
import type { EpisodeSelection } from "../../types/tv";
import type { MediaType, MediaVideo } from "../../types/media";
import WatchMenu from "./WatchMenu";
import ImdbLogo from "../Icons/ImdbLogo";
import PlayIcon from "../Icons/PlayIcon";
import RedirectIcon from "../Icons/RedirectIcon";
import ShareIcon from "../Icons/ShareIcon";

interface PrimaryActionsProps {
  id: number;
  imdbId: string | null;
  mediaType: MediaType;
  episode?: EpisodeSelection;
  videos?: MediaVideo[];
}

function PrimaryActions({
  id,
  imdbId,
  mediaType,
  episode,
  videos = [],
}: PrimaryActionsProps) {
  const [copied, setCopied] = useState(false);
  const trailers = videos.filter(
    (video) =>
      video.site === "YouTube" && video.type === "Trailer" && video.key,
  );
  const trailer = trailers.find((video) => video.official) ?? trailers[0];

  async function shareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      window.prompt("Copy this link", window.location.href);
    }
  }

  return (
    <div className="flex w-full flex-wrap gap-3">
      {import.meta.env.VITE_ENABLE_WATCH !== "false" &&
        (mediaType === "movie" || episode) && (
          <WatchMenu id={id} mediaType={mediaType} episode={episode} />
        )}
      {trailer && (
        <a
          href={`https://www.youtube.com/watch?v=${trailer.key}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground bg-surface hover:bg-surface-hover active:bg-surface-active border-border hover:border-border-hover outline-primary flex items-center justify-center gap-3 rounded-lg border px-5 py-2.5 font-semibold outline-offset-3 focus-visible:outline-2"
        >
          <PlayIcon />
          Watch trailer
        </a>
      )}

      {imdbId && (
        <a
          href={`https://www.imdb.com/title/${imdbId}/`}
          aria-label="View on IMDb"
          title="View on IMDb"
          target="_blank"
          className="text-foreground hover:bg-surface border-border hover:border-border-hover active:bg-surface-hover active:border-border-active outline-primary flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-5 py-2.5 outline-offset-3 focus-visible:outline-2"
        >
          <ImdbLogo />
          <RedirectIcon />
        </a>
      )}
      <button
        onClick={shareLink}
        onBlur={() => setCopied(false)}
        className="text-foreground hover:bg-surface border-border hover:border-border-hover active:bg-surface-hover active:border-border-active outline-primary flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-5 py-2.5 outline-offset-3 focus-visible:outline-2"
      >
        <ShareIcon />
        {copied ? "Link copied" : "Share"}
      </button>
    </div>
  );
}

export default PrimaryActions;
