import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { fetchPersonDetails } from "../api/people";
import { getFilmography } from "../utils/filmography";
import NotFoundPage from "./NotFoundPage";
import DetailsError from "../components/DetailsPage/DetailsError";
import { DetailsBackground } from "../components/DetailsPage/DetailsBackground";
import MediaListSkeleton from "../components/Shared/MediaListSkeleton";
import PersonHeading from "../components/PersonDetailsPage/PersonHeading";
import Filmography from "../components/PersonDetailsPage/Filmography";

function PersonDetailsPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const { id = "" } = useParams();
  const personId = Number(id);
  const validId =
    /^\d+$/.test(id) && Number.isSafeInteger(personId) && personId > 0;
  const query = useQuery({
    queryKey: ["person", personId, language],
    queryFn: () => fetchPersonDetails(language, personId),
    enabled: validId,
    staleTime: 1000 * 60 * 60,
  });

  if (!validId) return <NotFoundPage />;
  if (query.isPending)
    return (
      <div className="mx-auto max-w-7xl">
        <div className="my-12 flex items-start gap-12" aria-hidden="true">
          <div className="skeleton aspect-2/3 w-1/5 max-w-64 rounded-xl" />
          <div className="w-3/5 space-y-6">
            <div className="skeleton h-16 w-3/4 rounded-lg" />
            <div className="skeleton h-28 rounded-lg" />
            <div className="skeleton h-10 w-2/3 rounded-lg" />
          </div>
        </div>
        <MediaListSkeleton />
      </div>
    );
  if (query.isLoadingError)
    return (
      <DetailsError
        error={query.error}
        title={t("personError")}
        onRetry={() => query.refetch()}
      />
    );

  const person = query.data;
  const entries = getFilmography(person);
  const backdrop = entries.find((entry) => entry.media.backdrop_path)?.media
    .backdrop_path;

  return (
    <div key={personId} className="text-foreground mx-auto max-w-7xl pb-12">
      {backdrop && <DetailsBackground backdropPath={backdrop} />}
      <PersonHeading person={person} />
      <Filmography entries={entries} />
    </div>
  );
}

export default PersonDetailsPage;
