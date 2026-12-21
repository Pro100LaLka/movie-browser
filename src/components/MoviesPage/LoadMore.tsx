interface LoadMoreProps {
  hasNextPage: boolean;
  isFetchingNextPage?: boolean;
  isFetchNextPageError?: boolean;
  fetchNextPage: () => void;
}

function LoadMore({
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
}: LoadMoreProps) {
  if (!hasNextPage) return null;

  if (isFetchingNextPage)
    return <p className="text-foreground text-xl">Loading more movies...</p>;

  return (
    <>
      {isFetchNextPageError && (
        <p role="alert" className="text-muted mr-4">
          Couldn't load more movies.
        </p>
      )}
      <button
        onClick={() => fetchNextPage()}
        className="bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active outline-primary rounded-lg px-5 py-2 text-xl font-medium outline-offset-3 focus-visible:outline-2"
      >
        {isFetchNextPageError ? "Try again" : "Load more"}
      </button>
    </>
  );
}

export default LoadMore;
