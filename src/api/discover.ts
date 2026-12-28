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

async function twoPages(language: string, type: MediaType, filters: Filters) {
  const path = "discover/" + type;
  const first = await fetchPage<MediaSummary>(language, path, filters);
  if (first.total_pages < 2) return first.results;
  const second = await fetchPage<MediaSummary>(language, path, filters, 2);
  return [...first.results, ...second.results];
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

async function mixed(
  language: string,
  movieFilters: Filters,
  tvFilters = movieFilters,
) {
  const [movies, shows] = await Promise.all([
    fetchPage<MediaSummary>(language, "discover/movie", movieFilters),
    fetchPage<MediaSummary>(language, "discover/tv", tvFilters),
  ]);
  return alternate(movies.results, shows.results);
}

const mostVotes = { sort_by: "vote_count.desc" };
const bestRating = { sort_by: "vote_average.desc" };

export function fetchMostVoted(language: string) {
  return mixed(language, mostVotes);
}

export async function fetchMostVotedByType(language: string, type: MediaType) {
  const page = await fetchPage<MediaSummary>(
    language,
    "discover/" + type,
    mostVotes,
  );
  return page.results;
}

export function fetchHighestRated(language: string) {
  return mixed(
    language,
    { ...bestRating, "vote_count.gte": "5000" },
    { ...bestRating, "vote_count.gte": "2000" },
  );
}

export function fetchHiddenGems(language: string, year: number) {
  const cutoff = `${year - 1}-12-31`;
  return mixed(
    language,
    {
      ...bestRating,
      "vote_count.gte": "500",
      "vote_count.lte": "4999",
      "primary_release_date.lte": cutoff,
    },
    {
      ...bestRating,
      "vote_count.gte": "250",
      "vote_count.lte": "1999",
      "first_air_date.lte": cutoff,
    },
  );
}

export function fetchBiggestHits(
  language: string,
  year: number,
  today: string,
) {
  const from = `${year}-01-01`;
  const end = `${year}-12-31`;
  const to = today < end ? today : end;
  return mixed(
    language,
    {
      ...mostVotes,
      "primary_release_date.gte": from,
      "primary_release_date.lte": to,
    },
    { ...mostVotes, "first_air_date.gte": from, "first_air_date.lte": to },
  );
}

function offsetDate(today: string, days: number) {
  const date = new Date(today);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// TMDB release types 2 and 3 cover limited and wide theatrical releases.
const theatrical = { region: "US", with_release_type: "2|3" };

export function fetchInTheaters(language: string, today: string) {
  const from = offsetDate(today, -41);
  return twoPages(language, "movie", {
    ...theatrical,
    ...mostVotes,
    "release_date.gte": from,
    "release_date.lte": today,
    "primary_release_date.gte": from,
    "primary_release_date.lte": today,
  });
}

export function fetchComingSoon(language: string, today: string) {
  const tomorrow = offsetDate(today, 1);
  return twoPages(language, "movie", {
    ...theatrical,
    sort_by: "popularity.desc",
    "release_date.gte": tomorrow,
    "release_date.lte": offsetDate(today, 90),
    "primary_release_date.gte": tomorrow,
  });
}

export function fetchAiringShows(language: string, today: string) {
  return twoPages(language, "tv", {
    ...mostVotes,
    "air_date.gte": today,
    "air_date.lte": offsetDate(today, 6),
  });
}

// Discover has no "exclude English" filter. Bound the number of pages per type.
async function international(language: string, type: MediaType) {
  const results: MediaSummary[] = [];
  for (let page = 1; page <= 12; page++) {
    const data = await fetchPage<MediaSummary>(
      language,
      "discover/" + type,
      mostVotes,
      page,
    );
    results.push(
      ...data.results.filter(
        (item) => item.original_language && item.original_language !== "en",
      ),
    );
    if (results.length >= 20 || page >= data.total_pages) break;
  }
  return results.slice(0, 20);
}

export async function fetchInternationalHits(language: string) {
  const [movies, shows] = await Promise.all([
    international(language, "movie"),
    international(language, "tv"),
  ]);
  return alternate(movies, shows);
}
