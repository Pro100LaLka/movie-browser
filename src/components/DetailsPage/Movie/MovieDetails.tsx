import { useTranslation } from "react-i18next";
import useMovieDetailsQuery from "../../../hooks/useMovieDetailsQuery";
import usePosters from "../../../hooks/usePosters";
import CastList from "../CastList";
import { DetailsBackground } from "../DetailsBackground";
import Breadcrumbs from "../Breadcrumbs";
import Poster from "../Poster";
import RatingCard from "../RatingCard";
import PrimaryActions from "../PrimaryActions";
import MovieHeading from "./MovieHeading";
import { useQuery } from "@tanstack/react-query";
import { fetchCredits, fetchSimilarMovies } from "../../../api/movies";
import { selectKeyCredits } from "../../../utils/select";
import MovieFacts from "./MovieFacts";
import CollectionCard from "./CollectionCard";
import SimilarList from "../SimilarList";
import DetailsError from "../DetailsError";
import DetailsSkeleton from "../DetailsSkeleton";

function MovieDetails({ id }: { id: number }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const movieDetailsQuery = useMovieDetailsQuery(id);
  const poster = usePosters("movie", id, movieDetailsQuery.data);

  const creditsQuery = useQuery({
    queryKey: ["credits", id, language],
    queryFn: () => fetchCredits(language, id),
    enabled: !!movieDetailsQuery.data,
    select: selectKeyCredits,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const similarQuery = useQuery({
    queryKey: ["movies", "similar", id, language],
    queryFn: () => fetchSimilarMovies(language, id),
    enabled: !!movieDetailsQuery.data,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  if (movieDetailsQuery.isPending) return <DetailsSkeleton mediaType="movie" />;

  if (movieDetailsQuery.isLoadingError)
    return (
      <DetailsError
        error={movieDetailsQuery.error}
        title={t("movieError")}
        onRetry={() => movieDetailsQuery.refetch()}
      />
    );

  const movieDetails = movieDetailsQuery.data;
  const credits = creditsQuery.data;

  const collection = movieDetails.belongs_to_collection;
  const cast = credits?.cast ?? [];
  const similar = similarQuery.data?.results ?? [];

  return (
    <>
      <DetailsBackground
        backdropPath={movieDetails.backdrop_path}
        key={movieDetails.backdrop_path}
      />
      <div className="mt-5">
        <Breadcrumbs mediaType="movie" title={movieDetails.title} />
      </div>

      <div className="mx-auto mt-10 grid max-w-7xl grid-cols-[350px_1fr] gap-x-15">
        <div className="col-span-1 col-start-1 flex flex-col gap-5">
          <Poster {...poster} title={movieDetails.title} />
          <RatingCard
            voteAverage={movieDetails.vote_average}
            voteCount={movieDetails.vote_count}
          />
        </div>
        <div className="col-span-1 col-start-2">
          <MovieHeading movieDetails={movieDetails} />
          <div className="mt-6">
            <PrimaryActions media={movieDetails} posterPath={poster.path} />
          </div>
          <div className="mt-8">
            <MovieFacts credits={credits} movieDetails={movieDetails} />
          </div>
        </div>

        {collection && (
          <div className="col-span-2 col-start-1 mt-10">
            <CollectionCard collection={collection} />
          </div>
        )}
        {(creditsQuery.isPending || cast.length > 0) && (
          <div className="col-span-2 col-start-1 mt-20">
            <CastList cast={cast} isPending={creditsQuery.isPending} />
          </div>
        )}
        {(similarQuery.isPending || similar.length > 0) && (
          <div className="col-span-2 col-start-1 mt-20">
            <SimilarList
              mediaList={similar}
              isPending={similarQuery.isPending}
            />
          </div>
        )}
      </div>
      <div className="h-20"></div>
    </>
  );
}

export default MovieDetails;
