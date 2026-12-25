import { useState } from "react";
import type { MediaType, MediaVideo } from "../../types/media";
import BookmarkIcon from "../Icons/BookmarkIcon";
import ImdbLogo from "../Icons/ImdbLogo";
import PlayIcon from "../Icons/PlayIcon";
import RedirectIcon from "../Icons/RedirectIcon";
import ShareIcon from "../Icons/ShareIcon";

interface PrimaryActionsProps {
  imdbId: string | null;
  mediaType: MediaType;
  videos?: MediaVideo[];
}

function PrimaryActions({
  imdbId,
  mediaType,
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
      {trailer && (
        <a
          href={`https://www.youtube.com/watch?v=${trailer.key}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-on-primary hover:bg-primary-hover bg-primary active:bg-primary-active outline-primary flex items-center justify-center gap-4 rounded-lg border border-transparent px-5 py-2.5 font-semibold outline-offset-3 focus-visible:outline-2"
        >
          <PlayIcon />
          Watch trailer
        </a>
      )}
      {mediaType === "movie" && (
        <button className="text-foreground hover:bg-surface border-border hover:border-border-hover active:bg-surface-hover active:border-border-active outline-primary flex cursor-pointer items-center justify-center gap-4 rounded-lg border-2 px-5 py-2.5 font-semibold outline-offset-3 focus-visible:outline-2">
          <BookmarkIcon />
          Add to watchlist
        </button>
      )}

      {imdbId && (
        <a
          href={`https://www.imdb.com/title/${imdbId}/`}
          target="_blank"
          className="text-foreground hover:bg-surface border-border hover:border-border-hover active:bg-surface-hover active:border-border-active outline-primary flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-5 py-2.5 outline-offset-3 focus-visible:outline-2"
        >
          <ImdbLogo />
          View on IMDb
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
