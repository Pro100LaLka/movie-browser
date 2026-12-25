import { useQuery } from "@tanstack/react-query";
import { fetchTvDetails } from "../api/tv";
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

  if (tvQuery.isPending) return <MovieDetailsSkeleton />;
  if (tvQuery.isLoadingError)
    return (
      <DetailsError
        error={tvQuery.error}
        title="Couldn't load TV show details"
        onRetry={() => tvQuery.refetch()}
      />
    );

  const show = tvQuery.data;

  return (
    <div className="mx-auto mt-10 grid max-w-7xl gap-10 md:grid-cols-[30%_1fr]">
      {show.backdrop_path && (
        <MovieBackground
          key={show.backdrop_path}
          backdropPath={show.backdrop_path}
        />
      )}
      <div className="flex flex-col gap-5">
        {show.poster_path && <Poster poster_path={show.poster_path} />}
        <RatingCard
          voteAverage={show.vote_average}
          voteCount={show.vote_count}
        />
      </div>
      <div className="text-foreground">
        <h1 className="font-barlow text-7xl font-bold uppercase">
          {show.name}
        </h1>
        <p className="mt-6 text-lg leading-7">{show.overview}</p>
      </div>
    </div>
  );
}

export default TvDetails;
