import { useQuery } from "@tanstack/react-query";
import { fetchSimilarTvShows, fetchTvCredits, fetchTvDetails } from "../api/tv";
import Breadcrumbs from "./MovieDetailsPage/Breadcrumbs";
import CastList from "./MovieDetailsPage/CastList";
import SimilarList from "./MovieDetailsPage/SimilarList";
import PrimaryActions from "./MovieDetailsPage/PrimaryActions";
import TvFacts from "./TvFacts";
import OriginalTitle from "./OriginalTitle";
import DetailsError from "./DetailsError";
import { MovieBackground } from "./MovieDetailsPage/MovieBackground";
import MovieDetailsSkeleton from "./MovieDetailsPage/MovieDetailsSkeleton";
import Poster from "./MovieDetailsPage/Poster";
import RatingCard from "./MovieDetailsPage/RatingCard";

function TvDetails({ id }: { id: number }) {
  const tvQuery = useQuery({
    queryKey: ["tv", id],
    queryFn: () => fetchTvDetails(id),
    networkMode: "always",
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const creditsQuery = useQuery({
    queryKey: ["tv", "credits", id],
    queryFn: () => fetchTvCredits(id),
    enabled: !!tvQuery.data,
    select: (data) =>
      [...data.cast].sort((a, b) => a.order - b.order).slice(0, 20),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const similarQuery = useQuery({
    queryKey: ["tv", "similar", id],
    queryFn: () => fetchSimilarTvShows(id),
    enabled: !!tvQuery.data,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  if (tvQuery.isPending) return <MovieDetailsSkeleton isTv />;
  if (tvQuery.isLoadingError)
    return (
      <DetailsError
        error={tvQuery.error}
        title="Couldn't load TV show details"
        onRetry={() => tvQuery.refetch()}
      />
    );

  const show = tvQuery.data;
  const cast = creditsQuery.data ?? [];
  const similar = similarQuery.data?.results ?? [];
  const firstYear = show.first_air_date?.slice(0, 4);
  const lastYear = show.in_production
    ? "Present"
    : show.last_air_date?.slice(0, 4);

  return (
    <>
      {show.backdrop_path && (
        <MovieBackground
          key={show.backdrop_path}
          backdropPath={show.backdrop_path}
        />
      )}
      <div className="mt-5">
        <Breadcrumbs title={show.name} isTv />
      </div>
      <div className="mx-auto mt-10 grid max-w-7xl gap-x-10 gap-y-10 pb-20 md:grid-cols-[30%_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] xl:gap-x-15">
        <div className="mx-auto flex w-full max-w-[350px] flex-col gap-5">
          {show.poster_path && <Poster poster_path={show.poster_path} />}
          <RatingCard
            voteAverage={show.vote_average}
            voteCount={show.vote_count}
          />
        </div>
        <div className="text-foreground">
          {show.tagline && (
            <p className="text-muted tracking-wider uppercase">
              {show.tagline}
            </p>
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
          <div className="mt-6">
            <PrimaryActions
              isTv
              imdbId={show.external_ids?.imdb_id}
              videos={show.videos?.results}
            />
          </div>
          <TvFacts show={show} />
        </div>
        {(creditsQuery.isPending || cast.length > 0) && (
          <div className="col-span-full mt-10">
            <CastList cast={cast} isPending={creditsQuery.isPending} />
          </div>
        )}
        {(similarQuery.isPending || similar.length > 0) && (
          <div className="col-span-full mt-10">
            <SimilarList
              mediaList={similar}
              isPending={similarQuery.isPending}
            />
          </div>
        )}
      </div>
    </>
  );
}

export default TvDetails;
