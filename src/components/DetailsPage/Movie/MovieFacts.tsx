import { useTranslation } from "react-i18next";
import type { MovieDetails } from "../../../types/movies";
import type { Credits } from "../../../utils/select";
import PersonLinks from "../PersonLinks";

interface MovieFactsProps {
  credits: Credits | undefined;
  movieDetails: MovieDetails;
}

function MovieFacts({ credits, movieDetails }: MovieFactsProps) {
  const { t, i18n } = useTranslation();

  return (
    <ul className="border-border grid grid-cols-3 items-center gap-y-5 border-y py-5">
      {credits && credits.directors.length > 0 && (
        <li>
          <p className="text-muted text-sm">
            {credits.directors.length > 1 ? t("directors") : t("director")}
          </p>
          <p className="text-foreground">
            <PersonLinks people={credits.directors} />
          </p>
        </li>
      )}
      {credits && credits.writers.length > 0 && (
        <li>
          <p className="text-muted text-sm">
            {credits.writers.length > 1 ? t("writers") : t("writer")}
          </p>
          <p className="text-foreground">
            <PersonLinks people={credits.writers} />
          </p>
        </li>
      )}
      {movieDetails.release_date && (
        <li>
          <p className="text-muted text-sm">{t("date")}</p>
          <p className="text-foreground">
            {new Date(movieDetails.release_date).toLocaleDateString(
              i18n.language,
              {
                month: "short",
                day: "2-digit",
                timeZone: "UTC",
                year: "numeric",
              },
            )}
          </p>
        </li>
      )}
      {movieDetails.status && (
        <li>
          <p className="text-muted text-sm">{t("status")}</p>
          <p className="text-foreground">
            {t("statusName." + movieDetails.status, {
              defaultValue: movieDetails.status,
            })}
          </p>
        </li>
      )}
      {movieDetails.original_language && (
        <li>
          <p className="text-muted text-sm">{t("language")}</p>
          <p className="text-foreground">
            {new Intl.DisplayNames([i18n.language], { type: "language" }).of(
              movieDetails.original_language,
            )}
          </p>
        </li>
      )}
      {movieDetails.production_companies.length !== 0 && (
        <li>
          <p className="text-muted text-sm">{t("production")}</p>
          <p className="text-foreground">
            {movieDetails.production_companies[0]?.name}
          </p>
        </li>
      )}
      {movieDetails.budget !== 0 && (
        <li>
          <p className="text-muted text-sm">{t("budget")}</p>
          <p className="text-foreground">
            {new Intl.NumberFormat([i18n.language], {
              currency: "usd",
              notation: "compact",
              maximumFractionDigits: 1,
              style: "currency",
            }).format(movieDetails.budget)}
          </p>
        </li>
      )}
      {movieDetails.revenue !== 0 && (
        <li>
          <p className="text-muted text-sm">{t("revenue")}</p>
          <p className="text-foreground">
            {new Intl.NumberFormat([i18n.language], {
              currency: "usd",
              notation: "compact",
              maximumFractionDigits: 1,
              style: "currency",
            }).format(movieDetails.revenue)}
            {movieDetails.budget !== 0 && (
              <span className="text-muted text-sm">
                {" "}
                &middot;{" "}
                {(movieDetails.revenue / movieDetails.budget).toFixed(1)}
                {t("multiple")}
              </span>
            )}
          </p>
        </li>
      )}
    </ul>
  );
}

export default MovieFacts;
