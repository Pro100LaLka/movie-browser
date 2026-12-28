import { useTranslation } from "react-i18next";
import type { MediaType } from "../../types/media";

function DetailsSkeleton({ mediaType }: { mediaType: MediaType }) {
  const { t } = useTranslation();

  const isTv = mediaType === "tv";

  return (
    <div role="status">
      <span className="sr-only">{t(isTv ? "loadTv" : "loadMovie")}</span>
      <div aria-hidden="true">
        <div className="mt-5 flex h-5 items-center gap-2">
          <div className="skeleton h-3 w-12 rounded" />
          <div className="skeleton h-3 w-36 rounded" />
        </div>

        <div className="mx-auto mt-10 grid max-w-7xl gap-10 md:grid-cols-[30%_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] xl:gap-x-15">
          <div className="flex flex-col gap-5">
            <div className="skeleton aspect-2/3 rounded-2xl" />
            <div className="skeleton h-18 rounded-xl" />
          </div>

          <div>
            <div className="skeleton h-4 w-1/3 rounded" />
            <div className="skeleton mt-5 h-20 w-4/5 rounded-lg" />

            <div className="mt-8 flex items-center gap-5">
              <div className="skeleton h-5 w-36 rounded" />
              <div className="skeleton h-7 w-20 rounded-full" />
              <div className="skeleton h-7 w-24 rounded-full" />
            </div>

            <div className="mt-8 space-y-3">
              <div className="skeleton h-4 rounded" />
              <div className="skeleton h-4 w-11/12 rounded" />
              <div className="skeleton h-4 w-3/5 rounded" />
            </div>

            {isTv && <div className="skeleton mt-6 h-11 w-52 rounded-lg" />}
            <div className="mt-6 flex gap-3 overflow-hidden">
              {import.meta.env.VITE_ENABLE_WATCH !== "false" && (
                <div className="skeleton h-13 w-64 rounded-lg" />
              )}
              <div className="skeleton h-13 w-48 rounded-lg" />
              <div className="skeleton h-13 w-24 rounded-lg" />
              <div className="skeleton h-13 w-32 rounded-lg" />
            </div>

            <div
              className={
                isTv
                  ? "border-border mt-8 grid grid-cols-3 gap-y-8 rounded-xl border p-6"
                  : "border-border mt-8 grid grid-cols-3 gap-y-5 border-y py-5"
              }
            >
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index}>
                  <div className="skeleton h-3 w-1/3 rounded" />
                  <div className="skeleton mt-2 h-4 w-2/3 rounded" />
                </div>
              ))}
            </div>
            {isTv && <div className="skeleton mt-8 h-32 rounded-xl" />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailsSkeleton;
