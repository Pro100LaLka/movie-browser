import { useSearchParams } from "react-router";
import SortDropdown from "../components/MoviesPage/SortDropdown";
import { FILTER_DEFAULTS, UNSELECTED_GENRE } from "../constants/movies";
import {
  DEFAULT_MEDIA_SORT_OPTION,
  isMediaSort,
  type MediaSort,
} from "../constants/media";
import { GenreList } from "../components/MoviesPage/GenreList";
import { useQuery } from "@tanstack/react-query";
import type { Genre } from "../types/media";
import MediaListSkeleton from "../components/MediaListSkeleton";
import MediaList from "../components/MediaList";
import LoadMore from "../components/MoviesPage/LoadMore";
import FilterPanel from "../components/MoviesPage/FilterPanel";
import useMovieFilters from "../hooks/useMovieFilters";
import ActiveFilters from "../components/MoviesPage/ActiveFilters";
import useMoviesQuery from "../hooks/useMoviesQuery";
import StatusMessage from "../components/StatusMessage";
import ExclamationIcon from "../components/Icons/ExclamationIcon";
import FilterIcon from "../components/Icons/FilterIcon";
import { fetchMediaGenres } from "../api/media";

function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const sortParam = searchParams.get("sort");
  const sorting: MediaSort = isMediaSort(sortParam)
    ? sortParam
    : DEFAULT_MEDIA_SORT_OPTION;

  function changeSorting(sorting: MediaSort) {
    setSearchParams((prev) => {
      if (sorting === DEFAULT_MEDIA_SORT_OPTION) {
        prev.delete("sort");
      } else {
        prev.set("sort", sorting);
      }
      return prev;
    });
  }

  const genresQuery = useQuery({
    queryKey: ["genres", "movies"],
    queryFn: () => fetchMediaGenres("movie"),
    staleTime: 1000 * 60 * 60 * 24 * 7,
    gcTime: 1000 * 60 * 60 * 24 * 7,
  });

  const genreParam = searchParams.get("genre");
  const genreId =
    genreParam !== null && Number.isInteger(Number(genreParam))
      ? Number(genreParam)
      : null;

  const waitingForGenres = genreId !== null && genresQuery.isPending;
  const selectedGenre =
    genreId === null
      ? UNSELECTED_GENRE
      : (genresQuery.data?.genres.find((genre) => genre.id === genreId) ??
        UNSELECTED_GENRE);

  function changeGenre(genre: Genre) {
    setSearchParams((prev) => {
      if (genre.id === 0) {
        prev.delete("genre");
      } else {
        prev.set("genre", String(genre.id));
      }
      return prev;
    });
  }

  const {
    filters,
    hasActiveFilters,
    changeFilter,
    changeYears,
    removeFilters,
    resetFilters,
  } = useMovieFilters();

  function clearAll() {
    setSearchParams((prev) => {
      prev.delete("genre");
      for (const filter of Object.keys(FILTER_DEFAULTS)) prev.delete(filter);
      return prev;
    });
  }

  const moviesQuery = useMoviesQuery(
    selectedGenre.id,
    sorting,
    filters,
    !waitingForGenres,
  );

  const movies = moviesQuery.data?.pages.flatMap((page) => page.results);

  const movieCount = moviesQuery.data?.pages[0]?.totalResults;

  function renderResults() {
    if (moviesQuery.isPending) return <MediaListSkeleton rows={2} />;

    if (moviesQuery.isLoadingError) {
      return (
        <StatusMessage
          icon={<ExclamationIcon />}
          message="Couldn't load movies"
          recommendation="Check your connection and try again."
          buttonMessage="Try again"
          buttonAction={() => moviesQuery.refetch()}
        />
      );
    }

    if (movies?.length === 0) {
      if (hasActiveFilters || selectedGenre.id !== 0) {
        return (
          <StatusMessage
            icon={<FilterIcon />}
            message="No movies match your filters"
            recommendation="Try a wider year range or remove a filter."
            buttonMessage="Clear filters"
            buttonAction={clearAll}
          />
        );
      }

      return (
        <StatusMessage
          icon={<ExclamationIcon />}
          message="No movies available"
          recommendation="Refresh the list or check back later."
          buttonMessage={moviesQuery.isFetching ? "Refreshing..." : "Refresh"}
          buttonAction={() => moviesQuery.refetch()}
        />
      );
    }

    return <MediaList mediaList={movies} />;
  }

  return (
    <>
      <div className="mt-6 flex justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-foreground text-5xl">Movies</h1>
          <p className="text-muted">
            {movieCount === undefined
              ? "—"
              : movieCount.toLocaleString("en-US")}{" "}
            movies
          </p>
        </div>
        <div className="flex items-center gap-2 self-end">
          <label htmlFor="sorting" className="text-muted">
            Sort by
          </label>
          <SortDropdown sorting={sorting} onSortingChange={changeSorting} />
        </div>
      </div>
      <div className="mt-6 flex min-h-14 items-center pb-2">
        <GenreList
          genres={genresQuery.data?.genres}
          isPending={genresQuery.isPending}
          error={genresQuery.error}
          selectedGenre={selectedGenre}
          onGenreChange={changeGenre}
        />
      </div>
      <div className="mt-2">
        <FilterPanel
          filters={filters}
          canReset={hasActiveFilters}
          onChange={changeFilter}
          onYearsChange={changeYears}
          onReset={resetFilters}
        />
      </div>
      <div>
        <ActiveFilters
          selectedGenre={selectedGenre}
          filters={filters}
          onRemoveGenre={() => changeGenre(UNSELECTED_GENRE)}
          onRemoveFilters={removeFilters}
          onClearAll={clearAll}
        />
      </div>
      <div className="mt-6">{renderResults()}</div>
      {moviesQuery.isFetchingNextPage ? (
        <div className="my-6">
          <MediaListSkeleton />
        </div>
      ) : (
        <div className="flex h-30 items-center justify-center">
          <LoadMore
            hasNextPage={moviesQuery.hasNextPage && !!movies?.length}
            isFetchNextPageError={moviesQuery.isFetchNextPageError}
            fetchNextPage={moviesQuery.fetchNextPage}
          />
        </div>
      )}
    </>
  );
}

export default MoviesPage;
