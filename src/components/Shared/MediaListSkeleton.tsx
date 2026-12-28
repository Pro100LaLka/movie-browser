import { useTranslation } from "react-i18next";
import MediaCardSkeleton from "./MediaCardSkeleton";

interface MediaListSkeletonProps {
  rows?: number;
}

function MediaListSkeleton({ rows = 1 }: MediaListSkeletonProps) {
  const { t } = useTranslation();

  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{t("loadingTitles")}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          aria-hidden="true"
          className="grid auto-rows-0 grid-cols-[repeat(auto-fill,minmax(200px,1fr))] grid-rows-[auto] gap-x-6"
        >
          {Array.from({ length: 20 }, (_, index) => (
            <div key={index} className="overflow-hidden">
              <MediaCardSkeleton />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default MediaListSkeleton;
