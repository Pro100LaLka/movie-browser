import type { Collection, Genre, MediaBatch, MediaResponse } from "./media";

interface MovieBase {
  backdrop_path: string;
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  original_language: string;
}

export interface MovieSummary extends MovieBase {
  genre_ids: number[];
}

export type MoviesResponse = MediaResponse<MovieSummary>;
export type MovieBatch = MediaBatch<MovieSummary>;

export interface MovieDetails extends MovieBase {
  genres: Genre[];
  imdb_id: string;
  tagline: string | null;
  runtime: number;
  budget: number;
  revenue: number;
  status: string;
  production_companies: Array<{ name: string }>;
  belongs_to_collection: Collection;
}

export interface MovieFilters {
  yearFrom: number;
  yearTo: number;
  runtimeMax: number;
  ratingMin: number;
  lang: string;
}
