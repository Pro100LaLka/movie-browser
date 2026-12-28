import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import type { MovieSummary } from "../../types/movies";
import EmptySearchIcon from "../Icons/EmptySearchIcon";
import MediaCard from "../Shared/MediaCard";
import StatusMessage from "../Shared/StatusMessage";

function CollectionMovies({ movies }: { movies: MovieSummary[] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sort, setSort] = useState("release");

  if (!movies.length)
    return (
      <StatusMessage
        icon={<EmptySearchIcon />}
        message={t("emptyMovies")}
        recommendation={t("checkLater")}
        buttonMessage={t("browseMovies")}
        buttonAction={() => navigate("/movies")}
      />
    );

  const sorted = [...movies].sort((a, b) => {
    if (sort === "rating") return b.vote_average - a.vote_average;
    // Undated movies go last in both date orders.
    if (!a.release_date) return b.release_date ? 1 : 0;
    if (!b.release_date) return -1;
    return sort === "newest"
      ? b.release_date.localeCompare(a.release_date)
      : a.release_date.localeCompare(b.release_date);
  });

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold sm:text-3xl">{t("movies")}</h2>
        {movies.length > 1 && (
          <select
            aria-label={t("sortBy")}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="bg-surface border-border hover:border-border-hover focus-visible:outline-primary cursor-pointer rounded-lg border px-3 py-2 text-sm"
          >
            <option value="release">{t("releaseOrder")}</option>
            <option value="newest">{t("newest")}</option>
            <option value="rating">{t("sort.highest rated")}</option>
          </select>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] sm:gap-6">
        {sorted.map((movie) => (
          <li key={movie.id} className="min-w-0">
            <MediaCard media={movie} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CollectionMovies;
