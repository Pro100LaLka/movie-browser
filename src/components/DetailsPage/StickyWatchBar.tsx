import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import type { MovieDetails } from "../../types/movies";
import type { TvDetails } from "../../types/tv";
import { formatMovieLength } from "../../utils/format";

interface StickyWatchBarProps {
  media: MovieDetails | TvDetails;
  posterPath?: string;
  children: ReactNode;
}

function getMetadata(t: TFunction, media: MovieDetails | TvDetails) {
  if ("title" in media) {
    return [
      media.release_date?.slice(0, 4),
      media.runtime ? formatMovieLength(media.runtime) : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }

  const start = media.first_air_date?.slice(0, 4);
  const end = media.in_production
    ? t("present")
    : media.last_air_date?.slice(0, 4);
  const years = start && end && start !== end ? `${start} – ${end}` : start;
  const seasons = media.number_of_seasons;
  const episodes = media.number_of_episodes;
  return [
    years,
    seasons + " " + t("seasonCount", { count: seasons }),
    episodes + " " + t("episodeCount", { count: episodes }),
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function StickyWatchBar({
  media,
  posterPath,
  children,
}: StickyWatchBarProps) {
  const { t } = useTranslation();

  const [top, setTop] = useState(0);
  const [pastPoster, setPastPoster] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = pastPoster && !dismissed;

  useEffect(() => {
    if (dismissed) return;
    const header = document.querySelector("header");
    const marker =
      document.getElementById("details-poster") ??
      document.getElementById("primary-actions");
    if (!header || !marker) return;

    const updatePosition = () => {
      const bottom = header.getBoundingClientRect().bottom;
      setTop(bottom);
      setPastPoster(marker.getBoundingClientRect().bottom <= bottom);
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [dismissed]);

  const title = "title" in media ? media.title : media.name;
  return (
    <aside
      aria-label={t("quickWatch")}
      inert={!visible}
      style={{ top }}
      className={clsx(
        "watch-bar group bg-surface/98 text-foreground fixed inset-x-0 z-40 border-b border-white/10 px-3 py-3 shadow-lg shadow-black/25 sm:px-8 lg:px-15",
        "motion-safe:transition-[opacity,translate] motion-safe:duration-200",
        visible ? "translate-y-0 opacity-100" : "-translate-y-[18px] opacity-0",
      )}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:gap-4">
        {posterPath && (
          <img
            className="hidden h-15 w-10 rounded-md object-cover sm:block"
            src={`https://image.tmdb.org/t/p/w500${posterPath}`}
            alt=""
          />
        )}
        <div className="mr-auto min-w-0">
          <p
            className="truncate text-base font-semibold sm:text-xl"
            title={title}
          >
            {title}
          </p>
          <p className="text-muted mt-0.5 truncate text-sm">
            {getMetadata(t, media)}
          </p>
        </div>
        <div className="col-span-2 row-start-2 shrink-0 justify-self-end">
          {children}
        </div>
        <button
          aria-label={t("dismiss")}
          onClick={() => setDismissed(true)}
          className="text-muted hover:text-foreground hover:bg-surface-hover focus-visible:outline-primary grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-2xl focus-visible:outline-2"
        >
          ×
        </button>
      </div>
    </aside>
  );
}
