import { useParams } from "react-router";
import NotFoundPage from "./NotFoundPage";
import { lazy, Suspense } from "react";
import DetailsSkeleton from "../components/DetailsPage/DetailsSkeleton";
import type { MediaType } from "../types/media";

const MovieDetails = lazy(
  () => import("../components/DetailsPage/Movie/MovieDetails"),
);
const TvDetails = lazy(() => import("../components/DetailsPage/Tv/TvDetails"));

function DetailsPage({ mediaType }: { mediaType: MediaType }) {
  const { id = "" } = useParams();
  const mediaId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(mediaId) || mediaId < 1)
    return <NotFoundPage />;

  return (
    <Suspense fallback={<DetailsSkeleton mediaType={mediaType} />}>
      {mediaType === "movie" ? (
        <MovieDetails key={mediaId} id={mediaId} />
      ) : (
        <TvDetails key={mediaId} id={mediaId} />
      )}
    </Suspense>
  );
}

export default DetailsPage;
