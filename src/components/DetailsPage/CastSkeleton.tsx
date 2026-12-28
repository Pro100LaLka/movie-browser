import { useTranslation } from "react-i18next";
function CastSkeleton() {
  const { t } = useTranslation();

  return (
    <div role="status">
      <span className="sr-only">{t("loadingCast")}</span>
      <ul
        aria-hidden="true"
        className="mt-6 -ml-2 flex gap-10 overflow-hidden mask-[linear-gradient(to_right,black_calc(100%-8rem),transparent_calc(100%-3rem))] px-2"
      >
        {Array.from({ length: 7 }, (_, i) => (
          <li className="flex w-40 shrink-0 flex-col items-center pb-1" key={i}>
            <div className="skeleton size-40 rounded-full" />
            <div className="skeleton mt-4 h-5 w-32 rounded" />
            <div className="skeleton mt-2 h-4 w-24 rounded" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CastSkeleton;
