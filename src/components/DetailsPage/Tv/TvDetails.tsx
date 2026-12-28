import { useTranslation } from "react-i18next";
import useEpisodeSelection from "../../../hooks/useEpisodeSelection";
import usePosters from "../../../hooks/usePosters";
import EpisodeRatings from "./EpisodeRatings";
import EpisodePicker from "./EpisodePicker";
import { useQuery } from "@tanstack/react-query";
import {
  fetchSimilarTvShows,
  fetchTvCredits,
  fetchTvDetails,
} from "../../../api/tv";
import Breadcrumbs from "../Breadcrumbs";
import CastList from "../CastList";
import SimilarList from "../SimilarList";
import PrimaryActions from "../PrimaryActions";
import TvFacts from "./TvFacts";
import TvHeading from "./TvHeading";
import DetailsError from "../DetailsError";
import { DetailsBackground } from "../DetailsBackground";
import DetailsSkeleton from "../DetailsSkeleton";
import Poster from "../Poster";
import RatingCard from "../RatingCard";

function TvDetails({ id }: { id: number }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const tvQuery = useQuery({
    queryKey: ["tv", id, language],
    queryFn: () => fetchTvDetails(language, id),
    networkMode: "always",
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const poster = usePosters("tv", id, tvQuery.data);
  const creditsQuery = useQuery({
    queryKey: ["tv", "credits", id, language],
    queryFn: () => fetchTvCredits(language, id),
    enabled: !!tvQuery.data,
    select: (data) =>
      [...data.cast].sort((a, b) => a.order - b.order).slice(0, 20),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const similarQuery = useQuery({
    queryKey: ["tv", "similar", id, language],
    queryFn: () => fetchSimilarTvShows(language, id),
    enabled: !!tvQuery.data,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const seasons =
    tvQuery.data?.seasons.filter((s) => s.episode_count > 0) ?? [];
  const { episode, selectEpisode } = useEpisodeSelection(id, seasons);

  if (tvQuery.isPending) return <DetailsSkeleton mediaType="tv" />;
  if (tvQuery.isLoadingError)
    return (
      <DetailsError
        error={tvQuery.error}
        title={t("tvError")}
        onRetry={() => tvQuery.refetch()}
      />
    );

  const show = tvQuery.data;
  const cast = creditsQuery.data ?? [];
  const similar = similarQuery.data?.results ?? [];
  return (
    <>
      {show.backdrop_path && (
        <DetailsBackground
          key={show.backdrop_path}
          backdropPath={show.backdrop_path}
        />
      )}
      <div className="mt-5">
        <Breadcrumbs title={show.name} mediaType="tv" />
      </div>
      <div className="mx-auto mt-10 grid max-w-7xl gap-x-10 gap-y-10 pb-20 md:grid-cols-[30%_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] xl:gap-x-15">
        <div className="mx-auto flex w-full max-w-[350px] flex-col gap-5">
          <Poster {...poster} title={show.name} />
          <RatingCard
            voteAverage={show.vote_average}
            voteCount={show.vote_count}
          />
        </div>
        <div className="text-foreground min-w-0">
          <TvHeading show={show} />
          {episode && (
            <EpisodePicker
              showName={show.name}
              id={id}
              seasons={seasons}
              selected={episode}
              onSelect={selectEpisode}
            />
          )}
          <div className="mt-6">
            <PrimaryActions
              media={show}
              posterPath={poster.path}
              episode={episode}
            />
          </div>
          <TvFacts show={show} />
        </div>
        {episode && (
          <div className="col-span-full mt-10 min-w-0">
            <EpisodeRatings
              id={id}
              imdbId={show.external_ids?.imdb_id ?? null}
              seasons={seasons}
              selected={episode}
              onSelect={selectEpisode}
            />
          </div>
        )}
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
