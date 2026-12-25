import { Navigate, useNavigate, useSearchParams } from "react-router";
import clsx from "clsx";
import LoadMore from "../components/Shared/LoadMore";
import useSearchQuery from "../hooks/useSearchQuery";
import MediaListSkeleton from "../components/Shared/MediaListSkeleton";
import MediaList from "../components/Shared/MediaList";
import StatusMessage from "../components/Shared/StatusMessage";
import ExclamationIcon from "../components/Icons/ExclamationIcon";
import EmptySearchIcon from "../components/Icons/EmptySearchIcon";

const tabs = [
  { type: "multi", label: "All", emptyMessage: "No titles found" },
  { type: "movie", label: "Movies", emptyMessage: "No movies found" },
  { type: "tv", label: "TV Shows", emptyMessage: "No TV shows found" },
] as const;

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const navigate = useNavigate();
  const type = searchParams.get("type");
  const activeTab = tabs.find((tab) => tab.type === type) ?? tabs[0];
  const searchQuery = useSearchQuery(query, activeTab.type);
  const results = searchQuery.data;

  if (!query) return <Navigate to="/movies" replace />;

  function renderResults() {
    if (searchQuery.isPending) return <MediaListSkeleton />;

    if (searchQuery.isLoadingError) {
      return (
        <StatusMessage
          icon={<ExclamationIcon />}
          message="Couldn't load search results"
          recommendation="Check your connection and try again."
          buttonMessage="Try again"
          buttonAction={() => searchQuery.refetch()}
        />
      );
    }

    if (results?.length === 0 && !searchQuery.hasNextPage) {
      const all = activeTab.type === "multi";
      return (
        <StatusMessage
          icon={<EmptySearchIcon />}
          message={activeTab.emptyMessage}
          recommendation={
            all
              ? "Check the spelling or try a different title."
              : "Try searching across movies and TV shows."
          }
          buttonMessage={all ? "Browse movies" : "See all results"}
          buttonAction={() =>
            all ? navigate("/movies") : setSearchParams({ q: query })
          }
        />
      );
    }

    if (results?.length === 0)
      return (
        <p className="text-muted text-center">
          Only people matched on these pages. Load more to look for titles.
        </p>
      );

    return <MediaList mediaList={results} />;
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-foreground text-4xl font-medium wrap-anywhere">
            Results for "{query}"
          </h1>
          <p className="text-muted mt-2.5" aria-live="polite">
            {results?.length ?? "—"}{" "}
            {results?.length === 1 ? "result" : "results"} shown
          </p>
        </div>
        <div
          role="group"
          aria-label="Result type"
          className="bg-surface border-border flex gap-0.5 rounded-xl border p-1"
        >
          {tabs.map((tab) => (
            <button
              key={tab.type}
              aria-pressed={tab === activeTab}
              onClick={() =>
                setSearchParams(
                  tab.type === "multi"
                    ? { q: query }
                    : { q: query, type: tab.type },
                )
              }
              className={clsx(
                "focus-visible:outline-primary cursor-pointer rounded-lg px-4 py-2.5 font-medium outline-offset-2 focus-visible:outline-2 sm:px-5",
                tab === activeTab
                  ? "bg-primary text-on-primary"
                  : "text-muted hover:bg-surface-hover hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="border-border mt-6 border-t pt-6">{renderResults()}</div>
      {searchQuery.hasNextPage && (
        <div className="mt-6 flex items-center justify-center">
          <LoadMore
            hasNextPage={searchQuery.hasNextPage}
            isFetchingNextPage={searchQuery.isFetchingNextPage}
            isFetchNextPageError={searchQuery.isFetchNextPageError}
            fetchNextPage={searchQuery.fetchNextPage}
          />
        </div>
      )}
      <div className="h-10"></div>
    </>
  );
}

export default SearchPage;
