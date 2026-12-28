import { TMDB_MAX_PAGE } from "../constants/media";
import { HttpError } from "./HttpError";
import type {
  MediaResponse,
  MediaSummary,
  MediaType,
  SearchPerson,
} from "../types/media";
import type { MovieSummary } from "../types/movies";

type Filters = Record<string, string>;
type Person = Omit<SearchPerson, "media_type">;
export type DiscoverItem = MediaSummary | Person;

async function fetchPage<T>(
  language: string,
  path: string,
  filters: Filters = {},
  page = 1,
): Promise<MediaResponse<T>> {
  const params = new URLSearchParams({
    api_key: import.meta.env.VITE_TMDB_API_KEY,
    language,
    page: String(page),
    ...filters,
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/${path}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);
  return response.json();
}

export async function fetchTrendingMovies(language: string) {
  const data = await fetchPage<MovieSummary>(language, "trending/movie/week");
  return data.results.slice(0, 10);
}

export async function fetchTrendingShows(language: string) {
  const data = await fetchPage<MediaSummary>(language, "trending/tv/week");
  return data.results.slice(0, 10);
}

export async function fetchPopularPeople(language: string) {
  const data = await fetchPage<Person>(language, "person/popular");
  return data.results;
}

function alternate(movies: MediaSummary[], shows: MediaSummary[]) {
  const items: MediaSummary[] = [];
  for (let i = 0; i < Math.max(movies.length, shows.length); i++) {
    const movie = movies[i];
    const show = shows[i];
    if (movie) items.push(movie);
    if (show) items.push(show);
  }
  return items;
}

export async function fetchMostVotedByType(language: string, type: MediaType) {
  const page = await fetchPage<MediaSummary>(language, "discover/" + type, {
    sort_by: "vote_count.desc",
  });
  return page.results;
}

function offsetDate(today: string, days: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// TMDB release types 2 and 3 cover limited and wide theatrical releases.
const theatrical = { region: "US", with_release_type: "2|3" };

export const minimumVotes = {
  relaxed: { movie: 1000, tv: 500 },
  standard: { movie: 5000, tv: 2000 },
  strict: { movie: 10000, tv: 5000 },
  veryStrict: { movie: 20000, tv: 10000 },
};

export const categories = {
  "most-voted": { title: "mostVoted", sorts: ["most voted"] },
  "highest-rated": { title: "highest", sorts: ["highest rated"] },
  "in-theaters": {
    title: "theaters",
    sorts: ["most voted", "popular", "newest first"],
  },
  "new-episodes": {
    title: "newEpisodes",
    sorts: ["most voted", "popular", "highest rated"],
  },
  "coming-soon": { title: "soon", sorts: ["popular", "soonest"] },
  international: {
    title: "international",
    sorts: ["most voted", "highest rated", "popular"],
  },
  "biggest-hits": {
    title: "hits",
    sorts: ["most voted", "highest rated", "popular"],
  },
  "hidden-gems": {
    title: "gems",
    sorts: ["highest rated", "most voted", "newest first", "oldest first"],
  },
};

export type Category = keyof typeof categories;

export function categoryType(category: Category) {
  if (category === "new-episodes") return "tv";
  if (category === "in-theaters" || category === "coming-soon") return "movie";
  return "all";
}

export function discoverYear(today: string) {
  const year = Number(today.slice(0, 4));
  return Number(today.slice(5, 7)) < 3 ? year - 1 : year;
}

export interface RowOptions {
  category: Category;
  today: string;
  type: MediaType | "all";
  sort: string;
  level: keyof typeof minimumVotes;
  year: number;
  decade: number;
  originalLanguage: string;
  days: number;
}

export function defaultOptions(category: Category, today: string): RowOptions {
  return {
    category,
    today,
    type: categoryType(category),
    sort: categories[category].sorts[0] ?? "most voted",
    level: "standard",
    year: discoverYear(today),
    decade: 0,
    originalLanguage: "",
    days: category === "in-theaters" ? 42 : category === "coming-soon" ? 90 : 7,
  };
}

function rowFilters(type: MediaType, options: RowOptions) {
  const { category, today, year, sort, level, days, decade, originalLanguage } =
    options;
  const movie = type === "movie";
  const date = movie ? "primary_release_date" : "first_air_date";
  const filters: Filters = { sort_by: "vote_count.desc" };
  if (sort === "popular") filters.sort_by = "popularity.desc";
  if (sort === "highest rated") {
    filters.sort_by = "vote_average.desc";
    filters["vote_count.gte"] = String(minimumVotes.relaxed[type]);
  }
  if (sort === "newest first") filters.sort_by = date + ".desc";
  if (sort === "oldest first") filters.sort_by = date + ".asc";
  if (sort === "soonest") filters.sort_by = "primary_release_date.asc";

  if (decade) {
    filters[date + ".gte"] = decade + "-01-01";
    filters[date + ".lte"] = decade + 9 + "-12-31";
  }
  switch (category) {
    case "highest-rated":
      filters["vote_count.gte"] = String(minimumVotes[level][type]);
      break;
    case "hidden-gems": {
      const cutoff = discoverYear(today) - 1 + "-12-31";
      filters["vote_count.gte"] = movie ? "500" : "250";
      filters["vote_count.lte"] = String(minimumVotes.standard[type] - 1);
      if (!decade || decade + 9 + "-12-31" > cutoff)
        filters[date + ".lte"] = cutoff;
      break;
    }
    case "biggest-hits":
      filters[date + ".gte"] = year + "-01-01";
      filters[date + ".lte"] =
        year + "-12-31" < today ? year + "-12-31" : today;
      break;
    case "in-theaters": {
      const from = offsetDate(today, 1 - days);
      return {
        ...filters,
        ...theatrical,
        "release_date.gte": from,
        "release_date.lte": today,
        "primary_release_date.gte": from,
        "primary_release_date.lte": today,
      };
    }
    case "coming-soon": {
      const tomorrow = offsetDate(today, 1);
      return {
        ...filters,
        ...theatrical,
        "release_date.gte": tomorrow,
        "release_date.lte": offsetDate(today, days),
        "primary_release_date.gte": tomorrow,
      };
    }
    case "new-episodes":
      filters["air_date.gte"] = today;
      filters["air_date.lte"] = offsetDate(today, days - 1);
      break;
    case "international":
      if (originalLanguage) filters.with_original_language = originalLanguage;
      break;
  }
  return filters;
}

interface Cursor {
  page: number;
  remaining: MediaSummary[];
}

export function firstPages(options: RowOptions) {
  return {
    movie:
      options.type === "tv"
        ? null
        : { page: 1, remaining: [] as MediaSummary[] },
    tv:
      options.type === "movie"
        ? null
        : { page: 1, remaining: [] as MediaSummary[] },
  };
}

async function fetchBatch(
  language: string,
  type: MediaType,
  options: RowOptions,
  cursor: Cursor | null,
) {
  if (!cursor) return { results: [], next: null };
  const filters = rowFilters(type, options);
  const international =
    options.category === "international" && !options.originalLanguage;
  const count = options.type === "all" ? 20 : 40;
  const results = [...cursor.remaining];
  let page = cursor.page;
  // TMDB can't exclude English. Keep extra matches for the next batch.
  while (page && results.length < count && page < cursor.page + 12) {
    const data = await fetchPage<MediaSummary>(
      language,
      "discover/" + type,
      filters,
      page,
    );
    const matches = international
      ? data.results.filter(
          (item) => item.original_language && item.original_language !== "en",
        )
      : data.results;
    results.push(...matches);
    page = page < Math.min(data.total_pages, TMDB_MAX_PAGE) ? page + 1 : 0;
  }
  const remaining = results.splice(count);
  return {
    results,
    next: page || remaining.length ? { page, remaining } : null,
  };
}

export async function fetchRowPage(
  language: string,
  options: RowOptions,
  cursors = firstPages(options),
) {
  const [movies, shows] = await Promise.all([
    fetchBatch(language, "movie", options, cursors.movie),
    fetchBatch(language, "tv", options, cursors.tv),
  ]);
  return {
    results: alternate(movies.results, shows.results),
    next:
      movies.next || shows.next
        ? { movie: movies.next, tv: shows.next }
        : undefined,
  };
}

export type RowPage = Awaited<ReturnType<typeof fetchRowPage>>;
