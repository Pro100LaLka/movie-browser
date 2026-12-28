import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import SortDropdown from "../components/BrowsePage/SortDropdown";
import {
  FILTER_DEFAULTS,
  UNSELECTED_GENRE,
  DEFAULT_MEDIA_SORT_OPTION,
  isMediaSort,
  type MediaSort,
} from "../constants/media";
import { GenreList } from "../components/BrowsePage/GenreList";
import { useQuery } from "@tanstack/react-query";
import type { Genre, MediaType } from "../types/media";
import MediaListSkeleton from "../components/Shared/MediaListSkeleton";
import MediaList from "../components/Shared/MediaList";
import LoadMore from "../components/Shared/LoadMore";
import FilterPanel from "../components/BrowsePage/FilterPanel";
import PosterBackground from "../components/BrowsePage/PosterBackground";
import useMediaFilters from "../hooks/useMediaFilters";
import ActiveFilters from "../components/BrowsePage/ActiveFilters";
import useMediaQuery from "../hooks/useMediaQuery";
import StatusMessage from "../components/Shared/StatusMessage";
import ExclamationIcon from "../components/Icons/ExclamationIcon";
import FilterIcon from "../components/Icons/FilterIcon";
import { fetchMediaGenres } from "../api/media";

interface BrowsePageProps {
  mediaType: MediaType;
}

function BrowsePage({ mediaType }: BrowsePageProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const title = mediaType === "tv" ? t("shows") : t("movies");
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
    queryKey: ["genres", mediaType, language],
    queryFn: () => fetchMediaGenres(language, mediaType),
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
  } = useMediaFilters(mediaType);

  function clearAll() {
    setSearchParams((prev) => {
      prev.delete("genre");
      for (const filter of Object.keys(FILTER_DEFAULTS)) prev.delete(filter);
      return prev;
    });
  }

  const mediaQuery = useMediaQuery(
    mediaType,
    selectedGenre.id,
    sorting,
    filters,
    !waitingForGenres,
  );

  const results = mediaQuery.data?.pages.flatMap((page) => page.results);

  const totalResults = mediaQuery.data?.pages[0]?.totalResults;

  function renderResults() {
    if (mediaQuery.isPending) return <MediaListSkeleton rows={2} />;

    if (mediaQuery.isLoadingError) {
      return (
        <StatusMessage
          icon={<ExclamationIcon />}
          message={t(mediaType === "tv" ? "failedShows" : "failedMovies")}
          recommendation={t("connection")}
          buttonMessage={t("retry")}
          buttonAction={() => mediaQuery.refetch()}
        />
      );
    }

    if (results?.length === 0) {
      if (hasActiveFilters || selectedGenre.id !== 0) {
        return (
          <StatusMessage
            icon={<FilterIcon />}
            message={t(mediaType === "tv" ? "filteredShows" : "filteredMovies")}
            recommendation={t("wider")}
            buttonMessage={t("clearFilters")}
            buttonAction={clearAll}
          />
        );
      }

      return (
        <StatusMessage
          icon={<ExclamationIcon />}
          message={t(mediaType === "tv" ? "emptyShows" : "emptyMovies")}
          recommendation={t("checkLater")}
          buttonMessage={mediaQuery.isFetching ? t("refreshing") : t("refresh")}
          buttonAction={() => mediaQuery.refetch()}
        />
      );
    }

    return <MediaList mediaList={results} />;
  }

  return (
    <>
      <div className="relative -mx-15 flex flex-wrap items-center justify-between gap-4 px-15 pt-18 pb-2">
        <PosterBackground mediaType={mediaType} />
        <div className="flex flex-col gap-2">
          <h1 className="text-foreground text-[clamp(2.25rem,4vw,3.25rem)] leading-tight font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-foreground/85">
            {totalResults === undefined
              ? "—"
              : totalResults.toLocaleString(i18n.language)}{" "}
            {t(mediaType === "tv" ? "showCount" : "movieCount", {
              count: totalResults ?? 0,
            })}
          </p>
        </div>
        <div className="bg-surface border-border flex items-center gap-3 rounded-xl border py-1 pr-1 pl-4 shadow-lg">
          <label htmlFor="sorting" className="text-foreground/80 text-sm">
            {t("sortBy")}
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
          mediaType={mediaType}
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
      <div
        className={
          mediaQuery.isFetchingNextPage
            ? "my-6"
            : "flex h-30 items-center justify-center"
        }
      >
        <LoadMore
          key={`${mediaType}:${language}:${searchParams}`}
          hasNextPage={mediaQuery.hasNextPage && !!results?.length}
          isFetching={mediaQuery.isFetching}
          isFetchingNextPage={mediaQuery.isFetchingNextPage}
          isFetchNextPageError={mediaQuery.isFetchNextPageError}
          fetchNextPage={mediaQuery.fetchNextPage}
          loading={<MediaListSkeleton />}
        />
      </div>
    </>
  );
}

export default BrowsePage;
