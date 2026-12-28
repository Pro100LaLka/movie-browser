import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import clsx from "clsx";
import type { MediaSummary } from "../../types/media";
import { formatDate, formatRating } from "../../utils/format";
import MovieIcon from "../Icons/MovieIcon";
import FilmReelIcon from "../Icons/FilmReelIcon";
import StarIcon from "../Icons/StarIcon";
import TvIcon from "../Icons/TvIcon";

interface MediaCardProps {
  media: MediaSummary;
  landscape?: boolean;
  caption?: "votes" | "release";
}

function MediaCard({ media, landscape, caption }: MediaCardProps) {
  const { t, i18n } = useTranslation();

  const isMovie = "title" in media;

  const title = (isMovie ? media.title : media.name) || t("untitled");
  const date = isMovie ? media.release_date : media.first_air_date;
  const image =
    landscape && media.backdrop_path ? media.backdrop_path : media.poster_path;
  let subtitle = date ? date.slice(0, 4) : t("unknownDate");
  if (caption === "votes")
    subtitle =
      media.vote_count.toLocaleString(i18n.language) +
      " " +
      t("votes", { count: media.vote_count });
  if (caption === "release") subtitle = formatDate(date);

  return (
    <Link
      to={`/${isMovie ? "movies" : "tv"}/${media.id}`}
      className="group focus-visible:outline-primary block rounded-lg outline-offset-4 transition-transform duration-300 hover:-translate-y-px"
    >
      <div
        className={clsx(
          "group-hover:outline-primary bg-surface relative overflow-hidden rounded-lg outline-2 outline-transparent transition-colors duration-300",
          landscape ? "aspect-video" : "aspect-2/3",
        )}
      >
        {landscape && !media.backdrop_path && image && (
          <img
            className="absolute size-full object-cover opacity-50 blur-lg"
            loading="lazy"
            src={`https://image.tmdb.org/t/p/w300${image}`}
            alt=""
          />
        )}
        {image ? (
          <img
            loading="lazy"
            className={clsx(
              "pointer-events-none relative size-full transition-transform duration-300 group-hover:scale-105",
              landscape && !media.backdrop_path
                ? "object-contain"
                : "object-cover",
            )}
            src={`https://image.tmdb.org/t/p/${landscape && media.backdrop_path ? "w780" : "w300"}${image}`}
            alt=""
          />
        ) : (
          <div className="text-muted grid size-full place-items-center text-6xl">
            <FilmReelIcon />
          </div>
        )}
        {caption !== "release" && (
          <div className="bg-background/90 absolute top-2.5 right-2.5 flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-white shadow-sm backdrop-blur-sm">
            {media.vote_average === 0 ? (
              t("unrated")
            ) : (
              <>
                <StarIcon />
                <span className="sr-only">{t("rating")} </span>
                {formatRating(media.vote_average)}
              </>
            )}
          </div>
        )}
      </div>
      <div className="mt-2.5 flex items-center gap-2.5">
        <div
          className={clsx(
            "flex h-9.5 w-8.5 shrink-0 items-center justify-center rounded-lg",
            isMovie
              ? "text-foreground/80 bg-white/5"
              : "text-primary bg-primary/10",
          )}
        >
          {isMovie ? <MovieIcon /> : <TvIcon />}
        </div>
        <div className="min-w-0">
          <h3
            title={title}
            className="text-foreground group-hover:text-primary-hover truncate text-[17px] leading-6.5 font-semibold transition-colors duration-300"
          >
            {title}
          </h3>
          <p className="text-muted flex flex-wrap gap-x-2 text-sm">
            <span className="text-foreground/90">
              {isMovie ? t("movie") : t("show")}
            </span>
            <span>·</span>
            <span>{subtitle}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export default MediaCard;
