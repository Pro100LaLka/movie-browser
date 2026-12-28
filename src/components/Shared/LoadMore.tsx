import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface LoadMoreProps {
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: (options: { cancelRefetch: boolean }) => void;
  loading?: ReactNode;
}

function LoadMore({
  hasNextPage,
  isFetching,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
  loading,
}: LoadMoreProps) {
  const { t } = useTranslation();
  const [automatic, setAutomatic] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || !hasNextPage || isFetching || isFetchNextPageError) return;

    // A short batch may already be inside the prefetch zone. In that case
    // wait until the end actually enters the viewport.
    const distance = target.getBoundingClientRect().top - window.innerHeight;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && target.isConnected) {
          fetchNextPage({ cancelRefetch: false });
        }
      },
      { rootMargin: distance > 600 ? "0px 0px 600px" : "0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [automatic, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  if (!hasNextPage) return null;

  if (isFetchingNextPage)
    return (
      loading ?? (
        <p role="status" className="text-foreground text-xl">
          {t("loadingMore")}
        </p>
      )
    );

  if (automatic && !isFetchNextPageError)
    return <div ref={sentinel} aria-hidden="true" className="h-px w-full" />;

  return (
    <>
      {isFetchNextPageError && (
        <p role="alert" className="text-muted mr-4">
          {t("moreError")}
        </p>
      )}
      <button
        disabled={isFetching}
        onClick={() => {
          setAutomatic(true);
          fetchNextPage({ cancelRefetch: false });
        }}
        className="bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active outline-primary rounded-lg px-5 py-2 text-xl font-medium outline-offset-3 focus-visible:outline-2"
      >
        {isFetchNextPageError ? t("retry") : t("more")}
      </button>
    </>
  );
}

export default LoadMore;
