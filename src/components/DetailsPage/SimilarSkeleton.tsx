import { useTranslation } from "react-i18next";
import MediaCardSkeleton from "../Shared/MediaCardSkeleton";

function SimilarSkeleton() {
  const { t } = useTranslation();

  return (
    <div role="status">
      <span className="sr-only">{t("loadingSimilar")}</span>
      <ul
        aria-hidden="true"
        className="mt-6 -ml-2 flex gap-5 overflow-hidden mask-[linear-gradient(to_right,black_calc(100%-8rem),transparent_calc(100%-3rem))] px-2"
      >
        {Array.from({ length: 5 }, (_, i) => (
          <li className="w-60 shrink-0 pb-1" key={i}>
            <MediaCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SimilarSkeleton;
