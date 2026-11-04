import { useSearchParams } from "react-router";
import SortDropdown from "../components/HomePage/SortDropdown";
import {
  DEFAULT_MOVIE_SORT_OPTION,
  FILTER_DEFAULTS,
  isMovieSort,
  UNSELECTED_GENRE,
  type MovieSort,
} from "../constants/movies";
import { GenreList } from "../components/HomePage/GenreList";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchMovieGenres, fetchMovies } from "../api/movies";
import type { Genre } from "../types/movies";
import MovieList from "../components/HomePage/MovieList";
import LoadMore from "../components/HomePage/LoadMore";
import FilterPanel from "../components/MoviesPage/FilterPanel";
import useMovieFilters from "../hooks/useMovieFilters";
import ActiveFilters from "../components/MoviesPage/ActiveFilters";

function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const sortParam = searchParams.get("sort");
  const sorting: MovieSort = isMovieSort(sortParam)
    ? sortParam
    : DEFAULT_MOVIE_SORT_OPTION;

  function changeSorting(sorting: MovieSort) {
    setSearchParams((prev) => {
      if (sorting === DEFAULT_MOVIE_SORT_OPTION) {
        prev.delete("sort");
      } else {
        prev.set("sort", sorting);
      }
      return prev;
    });
  }

  const genresQuery = useQuery({
    queryKey: ["genres", "movies"],
    queryFn: fetchMovieGenres,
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

  const moviesQuery = useInfiniteQuery({
    queryKey: ["movies", "infinite", selectedGenre.id, sorting, filters],
    queryFn: ({ pageParam }) =>
      fetchMovies(selectedGenre.id, sorting, filters, pageParam),

    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,

    enabled: !waitingForGenres,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const movies = moviesQuery.data?.pages.flatMap((page) => page.results);

  const movieCount = moviesQuery.data?.pages[0]?.total_results;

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
      <div className="mt-6">
        <MovieList
          movies={movies}
          isPending={moviesQuery.isPending}
          error={moviesQuery.isError}
        />
      </div>
      <div className="flex h-30 items-center justify-center">
        <LoadMore
          hasNextPage={moviesQuery.hasNextPage}
          isFetchingNextPage={moviesQuery.isFetchingNextPage}
          fetchNextPage={moviesQuery.fetchNextPage}
        />
      </div>
    </>
  );
}

export default MoviesPage;
