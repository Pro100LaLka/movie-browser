import { useTranslation } from "react-i18next";
import { Link, useParams, useSearchParams } from "react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import {
  categories,
  categoryType,
  defaultOptions,
  fetchRowPage,
  firstPages,
  minimumVotes,
  type Category,
  type RowOptions,
  type RowPage,
} from "../api/discover";
import {
  CURRENT_YEAR,
  FIRST_YEAR,
  DECADES,
  LANGUAGES,
} from "../constants/media";
import Dropdown from "../components/Shared/Dropdown";
import FilterDropdown from "../components/BrowsePage/FilterDropdown";
import YearPicker from "../components/BrowsePage/YearPicker";
import MediaList from "../components/Shared/MediaList";
import MediaListSkeleton from "../components/Shared/MediaListSkeleton";
import LoadMore from "../components/Shared/LoadMore";
import StatusMessage from "../components/Shared/StatusMessage";
import ExclamationIcon from "../components/Icons/ExclamationIcon";
import ArrowIcon from "../components/Icons/ArrowIcon";
import NotFoundPage from "./NotFoundPage";

const windows = {
  "in-theaters": [7, 14, 28, 42, 56],
  "new-episodes": [1, 2, 7, 14, 30],
  "coming-soon": [30, 90, 180],
};
const levels = ["relaxed", "standard", "strict", "veryStrict"] as const;
const types = ["all", "movie", "tv"] as const;

export default function DiscoverRowPage() {
  const { category } = useParams();
  if (!category || !Object.hasOwn(categories, category))
    return <NotFoundPage />;
  return <ExpandedRow category={category as Category} />;
}

function useRowQuery(language: string, options: RowOptions) {
  const client = useQueryClient();
  const previewKey = ["preview", language, options];
  return useInfiniteQuery({
    queryKey: ["expanded", language, options],
    initialData: () => {
      const preview = client.getQueryData<RowPage>(previewKey);
      return preview
        ? { pages: [preview], pageParams: [firstPages(options)] }
        : undefined;
    },
    initialDataUpdatedAt: () => client.getQueryState(previewKey)?.dataUpdatedAt,
    initialPageParam: firstPages(options),
    queryFn: ({ pageParam }) => fetchRowPage(language, options, pageParam),
    getNextPageParam: (page) => page.next,
    staleTime: 60 * 60 * 1000,
    networkMode: "always",
  });
}

function ExpandedRow({ category }: { category: Category }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [params, setParams] = useSearchParams();
  const today = new Date().toLocaleDateString("sv-SE");
  const defaults = defaultOptions(category, today);
  const { title, sorts } = categories[category];
  const mixed = categoryType(category) === "all";
  const type = mixed
    ? (types.find((v) => v === params.get("type")) ?? "all")
    : defaults.type;
  const sort = sorts.find((v) => v === params.get("sort")) ?? defaults.sort;
  const periods =
    category === "in-theaters" ||
    category === "new-episodes" ||
    category === "coming-soon"
      ? windows[category]
      : [];
  const days =
    periods.find((v) => v === Number(params.get("days"))) ?? defaults.days;
  const level = levels.find((v) => v === params.get("level")) ?? defaults.level;
  const hasDecade = category === "most-voted" || category === "hidden-gems";
  const decade = hasDecade
    ? (DECADES.find((d) => d.from === Number(params.get("decade")))?.from ?? 0)
    : 0;
  const selectedYear = Number(params.get("year"));
  const year =
    category === "biggest-hits" &&
    Number.isInteger(selectedYear) &&
    selectedYear >= FIRST_YEAR &&
    selectedYear <= CURRENT_YEAR
      ? selectedYear
      : defaults.year;
  const languages = LANGUAGES.filter((l) => l.code !== "en");
  const originalLanguage =
    category === "international"
      ? (languages.find((l) => l.code === params.get("lang"))?.code ?? "")
      : "";
  const options = {
    ...defaults,
    type,
    sort,
    days,
    level,
    decade,
    year,
    originalLanguage,
  };
  const background = useRowQuery(language, defaults);
  const query = useRowQuery(language, options);
  const results = query.data?.pages.flatMap((page) => page.results);
  const images =
    background.data?.pages[0]?.results
      .map((item) => item.backdrop_path)
      .filter(Boolean)
      .slice(0, 3) ?? [];
  function change(key: string, value: string) {
    setParams((previous) => {
      if (value) previous.set(key, value);
      else previous.delete(key);
      return previous;
    });
  }
  function periodLabel(value: number) {
    if (category === "in-theaters") return t("pastWeeks", { count: value / 7 });
    return value === 1 ? t("today") : t("nextDays", { count: value });
  }
  const votes = minimumVotes[level];
  const names = new Intl.DisplayNames([language], { type: "language" });
  const hints = {
    "most-voted": t("voteOrder"),
    "highest-rated": t("voteLimits", {
      movies: votes.movie.toLocaleString(language),
      tv: votes.tv.toLocaleString(language),
    }),
    "in-theaters": periodLabel(days),
    "new-episodes": periodLabel(days),
    "coming-soon": periodLabel(days),
    international: originalLanguage
      ? names.of(originalLanguage)
      : t("nonEnglish"),
    "biggest-hits": t("yearReleases", { year }),
    "hidden-gems": t("gemsHint"),
  };
  let heading = t(title, { year });
  if (category === "most-voted" && decade)
    heading = t("decadeVotes", { decade: t("decade", { year: decade }) });
  if (category === "new-episodes" && days !== 7) heading = t("episodeReleases");

  return (
    <div className="text-foreground pb-12">
      <div className="discover-panorama relative isolate -mx-15 overflow-hidden px-6 pt-12 pb-18 text-center">
        <div className="absolute inset-0 -z-10 flex" aria-hidden="true">
          {images.map((path, i) => (
            <img
              key={i}
              className="min-w-0 flex-1 object-cover object-[50%_32%]"
              src={"https://image.tmdb.org/t/p/w780" + path}
              alt=""
            />
          ))}
        </div>
        <Link
          to="/"
          className="text-muted hover:text-primary mb-4 inline-flex items-center gap-1 text-sm font-medium"
        >
          <ArrowIcon direction="left" />
          {t("discover")}
        </Link>
        <h1 className="text-[clamp(2.2rem,4.4vw,4.4rem)] leading-tight font-semibold tracking-tight">
          {heading}
        </h1>
        <p
          className="mt-3 text-white/85"
          aria-live="polite"
          title={
            category === "in-theaters" || category === "coming-soon"
              ? t("theaterRegion")
              : undefined
          }
        >
          {hints[category]}
        </p>
      </div>
      <div className="bg-surface border-border relative z-10 mx-auto -mt-9 mb-8 flex w-fit max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border p-2 shadow-lg">
        {mixed && (
          <div className="flex flex-wrap justify-center">
            {types.map((value) => (
              <button
                key={value}
                aria-pressed={type === value}
                onClick={() => change("type", value)}
                className={clsx(
                  "cursor-pointer rounded-lg px-3 py-2 text-sm font-medium",
                  type === value
                    ? "bg-primary text-on-primary"
                    : "text-muted hover:text-foreground",
                )}
              >
                {t(
                  value === "movie"
                    ? "movies"
                    : value === "tv"
                      ? "shows"
                      : "all",
                )}
              </button>
            ))}
          </div>
        )}
        {hasDecade && (
          <FilterDropdown
            id="decade"
            label={t("decades")}
            value={decade ? String(decade) : ""}
            options={[
              { value: "", label: t("allYears") },
              ...DECADES.slice()
                .reverse()
                .map(({ from }) => ({
                  value: String(from),
                  label: t("decade", { year: from }),
                })),
            ]}
            onChange={(v) => change("decade", v)}
          />
        )}
        {category === "biggest-hits" && (
          <YearPicker
            label="Year"
            value={year}
            otherYear={0}
            onChange={(v) => change("year", String(v))}
          />
        )}
        {category === "highest-rated" && (
          <Dropdown
            id="level"
            label={t("minimumVotes")}
            value={level}
            options={levels.map((value) => ({ value, label: t(value) }))}
            onChange={(v) => change("level", v)}
          />
        )}
        {periods.length > 0 && (
          <Dropdown
            id="days"
            label={t("period")}
            value={String(days)}
            options={periods.map((v) => ({
              value: String(v),
              label: periodLabel(v),
            }))}
            onChange={(v) => change("days", v)}
          />
        )}
        {category === "international" && (
          <div className="max-w-full whitespace-nowrap max-sm:[&_label]:sr-only max-sm:[&>div]:pl-1">
            <Dropdown
              id="lang"
              label={t("language")}
              value={originalLanguage}
              options={[
                { value: "", label: t("allNonEnglish") },
                ...languages.map((l) => ({
                  value: l.code,
                  label: names.of(l.code) ?? l.name,
                })),
              ]}
              onChange={(v) => change("lang", v)}
            />
          </div>
        )}
        {sorts.length > 1 && (
          <Dropdown
            id="sorting"
            label={t("sortBy")}
            value={sort}
            options={sorts.map((value) => ({
              value,
              label: t("sort." + value),
            }))}
            onChange={(v) => change("sort", v)}
          />
        )}
      </div>
      {query.isPending ? (
        <MediaListSkeleton rows={2} />
      ) : query.isLoadingError ? (
        <StatusMessage
          icon={<ExclamationIcon />}
          message={t("rowError")}
          recommendation={t("connection")}
          buttonMessage={t("retry")}
          buttonAction={() => query.refetch()}
        />
      ) : results?.length ? (
        <MediaList mediaList={results} />
      ) : (
        <p className="text-muted py-10 text-center">{t("rowEmpty")}</p>
      )}
      <div
        className={
          query.isFetchingNextPage
            ? "my-6"
            : "flex min-h-28 items-center justify-center"
        }
      >
        <LoadMore
          key={category + language + params.toString()}
          hasNextPage={query.hasNextPage}
          isFetching={query.isFetching}
          isFetchingNextPage={query.isFetchingNextPage}
          isFetchNextPageError={query.isFetchNextPageError}
          fetchNextPage={query.fetchNextPage}
          loading={<MediaListSkeleton />}
        />
      </div>
    </div>
  );
}
