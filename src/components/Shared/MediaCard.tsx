import { Link } from "react-router";
import clsx from "clsx";
import type { MediaSummary } from "../../types/media";
import { formatRating } from "../../utils/format";
import MovieIcon from "../Icons/MovieIcon";
import StarIcon from "../Icons/StarIcon";
import TvIcon from "../Icons/TvIcon";

interface MediaCardProps {
  media: MediaSummary;
}

function MediaCard({ media }: MediaCardProps) {
  const isMovie = "title" in media;

  const title = isMovie ? media.title : media.name;
  const date = isMovie ? media.release_date : media.first_air_date;

  return (
    <Link
      to={`/${isMovie ? "movies" : "tv"}/${media.id}`}
      className="group focus-visible:outline-primary block rounded-lg outline-offset-4 transition-transform duration-300 hover:-translate-y-px"
    >
      <div className="group-hover:outline-primary bg-surface relative aspect-2/3 overflow-hidden rounded-lg outline-2 outline-transparent transition-colors duration-300">
        {media.poster_path && (
          <img
            className="pointer-events-none size-full object-cover transition-transform duration-300 group-hover:scale-105"
            src={`https://image.tmdb.org/t/p/w300${media.poster_path}`}
            alt=""
          />
        )}
        <div className="bg-background/90 absolute top-2.5 right-2.5 flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-white shadow-sm backdrop-blur-sm">
          {media.vote_average === 0 ? (
            "Not rated"
          ) : (
            <>
              <StarIcon />
              <span className="sr-only">Rating </span>
              {formatRating(media.vote_average)}
            </>
          )}
        </div>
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
          <p className="text-muted flex gap-2 text-sm">
            <span className="text-foreground/90">
              {isMovie ? "Movie" : "TV Show"}
            </span>
            <span>·</span>
            <span>{date ? date.slice(0, 4) : "TBA"}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export default MediaCard;
