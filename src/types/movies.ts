import type {
  Collection,
  Genre,
  MediaBatch,
  MediaFilters,
  MediaImages,
  MediaResponse,
  MediaVideo,
} from "./media";

interface MovieBase {
  backdrop_path: string | null;
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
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
  images?: MediaImages;
  release_dates?: {
    results: Array<{
      iso_3166_1: string;
      release_dates: Array<{ type: number; certification: string }>;
    }>;
  };
  original_title: string;
  videos: { results: MediaVideo[] };
  genres: Genre[];
  imdb_id: string;
  tagline: string | null;
  runtime: number;
  budget: number;
  revenue: number;
  status: string;
  production_companies: Array<{ name: string }>;
  belongs_to_collection: Collection | null;
}

export type MovieFilters = MediaFilters;
