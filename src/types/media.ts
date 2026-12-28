import type { MovieSummary } from "./movies";
import type { TvSummary } from "./tv";

export type MediaType = "movie" | "tv";

export interface MediaImages {
  posters: { file_path: string }[];
}

export interface MediaFilters {
  yearFrom: number;
  yearTo: number;
  runtimeMax: number | null;
  ratingMin: number;
  lang: string;
}

export type MediaSummary = MovieSummary | TvSummary;
export type RecommendationsResponse = MediaResponse<MediaSummary>;

export interface MediaResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface MediaBatch<T> {
  results: T[];
  endPage: number;
  totalPages: number;
  totalResults: number;
}

export interface MediaVideo {
  site: string;
  type: string;
  key: string;
  official: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

export interface GenreResponse {
  genres: Genre[];
}

// -------------------- Collections --------------------
export interface Collection {
  id: number;
  name: string | null;
  backdrop_path: string | null;
  poster_path: string | null;
}

export interface CollectionDetails extends Collection {
  overview: string;
  parts: MovieSummary[];
}

// -------------------- People --------------------
export interface Cast {
  id: number;
  name: string;
  profile_path: string;
  character: string;
  order: number;
}

export interface Crew {
  id: number;
  name: string;
  profile_path: string;
  job: string;
  department: string;
  popularity: number;
}

export interface CreditsResponse {
  id: number;
  cast: Cast[];
  crew: Crew[];
}

// -------------------- Search --------------------
export type SearchType = "multi" | MediaType | "person";

export interface SearchMovie extends MovieSummary {
  media_type: "movie";
}

export interface SearchTV extends TvSummary {
  media_type: "tv";
}

export interface SearchPerson {
  media_type: "person";
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for?: (SearchMovie | SearchTV)[];
}

export type SearchResult = SearchMovie | SearchTV | SearchPerson;

export interface SearchResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: SearchResult[];
}
