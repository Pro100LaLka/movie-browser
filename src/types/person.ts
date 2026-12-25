import type { MediaSummary, MediaType } from "./media";

type Credit = MediaSummary & { media_type: MediaType };

export interface PersonDetails {
  name: string;
  profile_path: string | null;
  known_for_department: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  imdb_id: string | null;
  combined_credits: {
    cast: Array<Credit & { character: string }>;
    crew: Array<Credit & { department: string; job: string }>;
  };
}

export interface FilmographyEntry {
  media: Credit;
  date: string;
  roles: Array<{ department: string; name: string }>;
}
