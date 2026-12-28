import { useTranslation } from "react-i18next";
import type { MediaSummary } from "../../types/media";
import MediaCard from "../Shared/MediaCard";
import HorizontalScroller from "../Shared/HorizontalScroller";
import SimilarSkeleton from "./SimilarSkeleton";

interface SimilarListProps {
  isPending: boolean;
  mediaList: MediaSummary[];
}

function SimilarList({ mediaList, isPending }: SimilarListProps) {
  const { t } = useTranslation();

  return (
    <>
      <h2 className="text-foreground text-4xl font-medium">{t("similar")}</h2>
      {isPending ? (
        <SimilarSkeleton />
      ) : (
        <HorizontalScroller type="rect">
          <ul className="mt-6 flex gap-5 px-2">
            {mediaList.map((media) => (
              <li
                key={`${"title" in media ? "movie" : "tv"}-${media.id}`}
                className="w-60 shrink-0"
              >
                <MediaCard media={media} />
              </li>
            ))}
          </ul>
        </HorizontalScroller>
      )}
    </>
  );
}

export default SimilarList;
