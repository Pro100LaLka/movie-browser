import { useState } from "react";
import type { EpisodeSelection, TvDetails } from "../../types/tv";
import type { MovieDetails } from "../../types/movies";
import StickyWatchBar from "./StickyWatchBar";
import useWatchServer from "../../hooks/useWatchServer";
import WatchMenu from "./WatchMenu";
import ImdbLogo from "../Icons/ImdbLogo";
import PlayIcon from "../Icons/PlayIcon";
import RedirectIcon from "../Icons/RedirectIcon";
import ShareIcon from "../Icons/ShareIcon";

interface PrimaryActionsProps {
  media: MovieDetails | TvDetails;
  posterPath?: string;
  episode?: EpisodeSelection;
}

function PrimaryActions({ media, posterPath, episode }: PrimaryActionsProps) {
  const mediaType = "title" in media ? "movie" : "tv";
  const imdbId = "title" in media ? media.imdb_id : media.external_ids?.imdb_id;
  const videos = media.videos?.results ?? [];
  const { server, selectServer } = useWatchServer();
  const watchMenu = import.meta.env.VITE_ENABLE_WATCH !== "false" &&
    (mediaType === "movie" || episode) && (
      <WatchMenu
        id={media.id}
        mediaType={mediaType}
        episode={episode}
        server={server}
        onSelect={selectServer}
      />
    );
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
    <div id="primary-actions" className="flex w-full flex-wrap gap-3">
      {watchMenu}
      {watchMenu && (
        <StickyWatchBar key={media.id} media={media} posterPath={posterPath}>
          {watchMenu}
        </StickyWatchBar>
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
