import { useParams } from "react-router";
import NotFoundPage from "./NotFoundPage";
import MovieDetails from "../components/DetailsPage/Movie/MovieDetails";
import TvDetails from "../components/DetailsPage/Tv/TvDetails";
import type { MediaType } from "../types/media";

function DetailsPage({ mediaType }: { mediaType: MediaType }) {
  const { id = "" } = useParams();
  const mediaId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(mediaId) || mediaId < 1)
    return <NotFoundPage />;

  return mediaType === "movie" ? (
    <MovieDetails key={mediaId} id={mediaId} />
  ) : (
    <TvDetails key={mediaId} id={mediaId} />
  );
}

export default DetailsPage;
