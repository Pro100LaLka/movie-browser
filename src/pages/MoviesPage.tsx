import { useSearchParams } from "react-router";
import SortDropdown from "../components/HomePage/SortDropdown";
import {
  DEFAULT_MOVIE_SORT_OPTION,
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

  const moviesQuery = useInfiniteQuery({
    queryKey: ["movies", "infinite", selectedGenre.id, sorting],
    queryFn: ({ pageParam }) =>
      fetchMovies(selectedGenre.id, sorting, pageParam),

    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,

    enabled: !waitingForGenres,

    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

  const movies = moviesQuery.data?.pages.flatMap((page) => page.results);

  const movieCount = 9874;

  return (
    <>
      <div className="mt-6 flex justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-foreground text-5xl">Movies</h1>
          <p className="text-muted">
            {movieCount.toLocaleString("en-US", { compactDisplay: "long" })}{" "}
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
      <div className="mt-3">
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
