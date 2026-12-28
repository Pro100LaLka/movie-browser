import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { fetchCollectionDetails } from "../api/collections";
import Breadcrumbs from "../components/DetailsPage/Breadcrumbs";
import { DetailsBackground } from "../components/DetailsPage/DetailsBackground";
import DetailsError from "../components/DetailsPage/DetailsError";
import CollectionMovies from "../components/CollectionDetailsPage/CollectionMovies";
import FilmReelIcon from "../components/Icons/FilmReelIcon";
import MediaListSkeleton from "../components/Shared/MediaListSkeleton";
import NotFoundPage from "./NotFoundPage";

function CollectionDetailsPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const { id = "" } = useParams();
  const collectionId = Number(id);
  const validId =
    /^\d+$/.test(id) && Number.isSafeInteger(collectionId) && collectionId > 0;
  const query = useQuery({
    queryKey: ["collection", collectionId, language],
    queryFn: () => fetchCollectionDetails(language, collectionId),
    enabled: validId,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  if (!validId) return <NotFoundPage />;
  if (query.isPending)
    return (
      <div className="mx-auto max-w-7xl">
        <div className="my-12 flex items-center gap-8" aria-hidden="true">
          <div className="skeleton aspect-2/3 w-1/4 max-w-56 rounded-xl" />
          <div className="w-3/5 space-y-5">
            <div className="skeleton h-14 rounded-lg" />
            <div className="skeleton h-5 w-1/2 rounded-lg" />
            <div className="skeleton h-20 rounded-lg" />
          </div>
        </div>
        <MediaListSkeleton />
      </div>
    );
  if (query.isLoadingError)
    return (
      <DetailsError
        error={query.error}
        title={t("collectionError")}
        onRetry={() => query.refetch()}
      />
    );

  const { name, overview, poster_path, backdrop_path, parts } = query.data;
  const title = name || t("movieCollection");
  const poster =
    poster_path || parts.find((movie) => movie.poster_path)?.poster_path;
  const backdrop =
    backdrop_path || parts.find((movie) => movie.backdrop_path)?.backdrop_path;
  const years = parts
    .map((movie) => movie.release_date.slice(0, 4))
    .filter(Boolean)
    .sort();
  const first = years[0];
  const last = years.at(-1);

  return (
    <div className="text-foreground mx-auto mt-5 max-w-7xl pb-16 max-sm:-mx-10">
      {backdrop && <DetailsBackground key={backdrop} backdropPath={backdrop} />}
      <Breadcrumbs mediaType="movie" title={title} />
      <div className="my-10 grid grid-cols-[28%_minmax(0,1fr)] items-center gap-x-5 gap-y-4 sm:grid-cols-[min(22%,14rem)_minmax(0,1fr)] sm:gap-x-10">
        <div className="bg-surface text-muted grid aspect-2/3 place-items-center overflow-hidden rounded-xl text-6xl sm:row-span-2">
          {poster ? (
            <img
              className="size-full object-cover"
              src={`https://image.tmdb.org/t/p/w500${poster}`}
              alt=""
            />
          ) : (
            <FilmReelIcon />
          )}
        </div>
        <div className="sm:self-end">
          {name && (
            <p className="text-primary text-xs font-bold tracking-widest uppercase">
              {t("movieCollection")}
            </p>
          )}
          <h1 className="font-barlow my-3 text-3xl font-bold tracking-tight text-balance wrap-anywhere uppercase sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base">
            <span>
              {parts.length} {t("movieCount", { count: parts.length })}
            </span>
            {first && (
              <span className="border-border-hover border-l pl-3">
                {first === last ? first : `${first} – ${last}`}
              </span>
            )}
          </div>
        </div>
        <div className="col-span-full max-w-2xl self-start sm:col-span-1">
          {overview && (
            <p className="leading-relaxed text-white/85 sm:text-lg">
              {overview}
            </p>
          )}
        </div>
      </div>
      <CollectionMovies key={collectionId} movies={parts} />
    </div>
  );
}

export default CollectionDetailsPage;
