import type { MovieDetails } from "../../../types/movies";
import type { Credits } from "../../../utils/select";
import PersonLinks from "../PersonLinks";

interface MovieFactsProps {
  credits: Credits | undefined;
  movieDetails: MovieDetails;
}

function MovieFacts({ credits, movieDetails }: MovieFactsProps) {
  return (
    <ul className="border-border grid grid-cols-3 items-center gap-y-5 border-y py-5">
      {credits && credits.directors.length > 0 && (
        <li>
          <p className="text-muted text-sm">
            {credits.directors.length > 1 ? "Directors" : "Director"}
          </p>
          <p className="text-foreground">
            <PersonLinks people={credits.directors} />
          </p>
        </li>
      )}
      {credits && credits.writers.length > 0 && (
        <li>
          <p className="text-muted text-sm">
            {credits.writers.length > 1 ? "Writers" : "Writer"}
          </p>
          <p className="text-foreground">
            <PersonLinks people={credits.writers} />
          </p>
        </li>
      )}
      {movieDetails.release_date && (
        <li>
          <p className="text-muted text-sm">Release date</p>
          <p className="text-foreground">
            {new Date(movieDetails.release_date).toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            })}
          </p>
        </li>
      )}
      {movieDetails.status && (
        <li>
          <p className="text-muted text-sm">Status</p>
          <p className="text-foreground">{movieDetails.status}</p>
        </li>
      )}
      {movieDetails.original_language && (
        <li>
          <p className="text-muted text-sm">Language</p>
          <p className="text-foreground">
            {new Intl.DisplayNames(["en"], { type: "language" }).of(
              movieDetails.original_language,
            )}
          </p>
        </li>
      )}
      {movieDetails.production_companies.length !== 0 && (
        <li>
          <p className="text-muted text-sm">Production</p>
          <p className="text-foreground">
            {movieDetails.production_companies[0]?.name}
          </p>
        </li>
      )}
      {movieDetails.budget !== 0 && (
        <li>
          <p className="text-muted text-sm">Budget</p>
          <p className="text-foreground">
            {new Intl.NumberFormat(["en"], {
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
          <p className="text-muted text-sm">Revenue</p>
          <p className="text-foreground">
            {new Intl.NumberFormat(["en"], {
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
                &times; budget
              </span>
            )}
          </p>
        </li>
      )}
    </ul>
  );
}

export default MovieFacts;
