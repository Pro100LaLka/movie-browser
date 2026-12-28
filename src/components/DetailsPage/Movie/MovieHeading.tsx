import type { MovieDetails } from "../../../types/movies";
import { formatMovieLength } from "../../../utils/format";
import AgeRating from "../AgeRating";
import OriginalTitle from "../OriginalTitle";

interface MovieHeadingProps {
  movieDetails: MovieDetails;
}

function MovieHeading({ movieDetails }: MovieHeadingProps) {
  const releases = movieDetails.release_dates?.results.find(
    (country) => country.iso_3166_1 === "DE",
  )?.release_dates;
  // TMDB uses type 3 for theatrical releases.
  const ageRating =
    releases?.find((release) => release.type === 3 && release.certification)
      ?.certification ??
    releases?.find((release) => release.certification)?.certification;

  return (
    <>
      {movieDetails.tagline && (
        <p className="text-muted min-h-5 tracking-wider uppercase">
          {movieDetails.tagline}
        </p>
      )}
      <h1 className="text-foreground font-barlow mt-2 origin-left text-6xl font-bold tracking-tight text-balance wrap-anywhere uppercase lg:text-8xl">
        {movieDetails.title}
      </h1>
      <OriginalTitle
        title={movieDetails.title}
        original={movieDetails.original_title}
      />
      <div className="text-foreground mt-6 flex flex-wrap items-center gap-5">
        {movieDetails.release_date && (
          <p className="text-xl">{movieDetails.release_date.slice(0, 4)}</p>
        )}
        {movieDetails.release_date && movieDetails.runtime !== 0 && (
          <span className="text-muted font-sans text-xs font-light">|</span>
        )}
        {movieDetails.runtime !== 0 && (
          <p className="text-xl">{formatMovieLength(movieDetails.runtime)}</p>
        )}
        <AgeRating rating={ageRating} />
        <ul className="flex flex-wrap gap-2">
          {movieDetails.genres.map((genre) => (
            <li
              key={genre.id}
              className="border-border bg-surface text-foreground rounded-full border px-3 py-1 text-sm"
            >
              {genre.name}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-foreground mt-6 text-lg leading-7 font-light">
        {movieDetails.overview}
      </p>
    </>
  );
}

export default MovieHeading;
