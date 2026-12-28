import { useTranslation } from "react-i18next";
import type { TvDetails } from "../../../types/tv";
import AgeRating from "../AgeRating";
import OriginalTitle from "../OriginalTitle";

interface TvHeadingProps {
  show: TvDetails;
}

function TvHeading({ show }: TvHeadingProps) {
  const { t } = useTranslation();

  const ageRating = show.content_ratings?.results.find(
    (country) => country.iso_3166_1 === "DE",
  )?.rating;
  const firstYear = show.first_air_date?.slice(0, 4);
  const lastYear = show.in_production
    ? t("present")
    : show.last_air_date?.slice(0, 4);

  return (
    <>
      {show.tagline && (
        <p className="text-muted tracking-wider uppercase">{show.tagline}</p>
      )}
      <h1 className="font-barlow mt-2 text-6xl font-bold tracking-tight text-balance wrap-anywhere uppercase lg:text-8xl">
        {show.name}
      </h1>
      <OriginalTitle title={show.name} original={show.original_name} />
      <div className="mt-6 flex flex-wrap items-center gap-5">
        {firstYear && (
          <p className="text-xl">
            {firstYear}
            {lastYear && firstYear !== lastYear && ` – ${lastYear}`}
          </p>
        )}
        <AgeRating rating={ageRating} />
        <ul className="flex flex-wrap gap-2">
          {show.genres.map((genre) => (
            <li
              key={genre.id}
              className="border-border bg-surface rounded-full border px-3 py-1 text-sm"
            >
              {genre.name}
            </li>
          ))}
        </ul>
      </div>
      {show.overview && (
        <p className="mt-6 text-lg leading-7 font-light">{show.overview}</p>
      )}
    </>
  );
}

export default TvHeading;
