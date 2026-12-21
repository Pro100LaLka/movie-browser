import { Navigate, useNavigate, useSearchParams } from "react-router";
import useSearchQuery from "../hooks/useSearchQuery";
import MovieListSkeleton from "../components/MoviesPage/MovieListSkeleton";
import MovieList from "../components/MoviesPage/MovieList";
import StatusMessage from "../components/StatusMessage";
import ExclamationIcon from "../components/Icons/ExclamationIcon";
import EmptySearchIcon from "../components/Icons/EmptySearchIcon";

function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const navigate = useNavigate();

  const searchQuery = useSearchQuery(query, 1);
  const movies = searchQuery.data?.results.filter(
    (result) => result.media_type === "movie",
  );

  if (!query) return <Navigate to="/movies" replace />;

  function renderResults() {
    if (searchQuery.isPending) return <MovieListSkeleton />;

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

    if (movies?.length === 0) {
      return (
        <StatusMessage
          icon={<EmptySearchIcon />}
          message="No movies found"
          recommendation="Check the spelling or try a different title."
          buttonMessage="Browse movies"
          buttonAction={() => navigate("/movies")}
        />
      );
    }

    return <MovieList movies={movies} />;
  }

  return (
    <>
      <h1 className="text-foreground mt-5 text-4xl font-medium">
        Results for "{query}"
      </h1>
      <p className="text-muted mt-2.5">
        {movies?.length ?? "—"} {movies?.length === 1 ? "result" : "results"}
      </p>
      <div className="border-border mt-10 border-t pt-6">{renderResults()}</div>
      <div className="h-10"></div>
    </>
  );
}

export default SearchPage;
