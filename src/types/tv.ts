import type {
  Genre,
  MediaBatch,
  MediaFilters,
  MediaImages,
  MediaResponse,
  MediaVideo,
} from "./media";

interface TvBase {
  backdrop_path: string | null;
  id: number;
  name: string;
  original_name: string;
  origin_country: string[];
  overview: string;
  poster_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  original_language: string;
}

export interface TvSummary extends TvBase {
  genre_ids: number[];
}

export type TvResponse = MediaResponse<TvSummary>;
export type TvBatch = MediaBatch<TvSummary>;

export type TvFilters = MediaFilters;

export interface TvDetails extends TvBase {
  images?: MediaImages;
  content_ratings?: {
    results: Array<{ iso_3166_1: string; rating: string }>;
  };
  external_ids: { imdb_id: string | null };
  videos: { results: MediaVideo[] };
  genres: Genre[];
  tagline: string | null;
  status: string;
  type: string;
  in_production: boolean;
  last_air_date: string | null;
  last_episode_to_air: Episode | null;
  next_episode_to_air: Episode | null;
  episode_run_time: number[];
  number_of_seasons: number;
  number_of_episodes: number;
  created_by: Array<{ id: number; name: string }>;
  networks: Array<{ id: number; name: string }>;
  production_companies: Array<{ name: string }>;
  seasons: SeasonSummary[];
}

interface SeasonBase {
  id: number;
  name: string;
  season_number: number;
  overview: string;
  poster_path: string | null;
  air_date: string | null;
  vote_average: number;
}

export interface SeasonSummary extends SeasonBase {
  episode_count: number;
}

export interface SeasonDetails extends SeasonBase {
  episodes: Episode[];
}

export interface EpisodeSelection {
  season: number;
  number: number;
}

export interface Episode {
  id: number;
  name: string;
  season_number: number;
  episode_number: number;
  overview: string;
  air_date: string | null;
  runtime: number | null;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
}

interface TvCredit {
  id: number;
  name: string;
  profile_path: string | null;
  total_episode_count: number;
}

export interface TvCast extends TvCredit {
  order: number;
  roles: Array<{ character: string; episode_count: number }>;
}

export interface TvCrew extends TvCredit {
  department: string;
  jobs: Array<{ job: string; episode_count: number }>;
}

export interface TvCreditsResponse {
  id: number;
  cast: TvCast[];
  crew: TvCrew[];
}
