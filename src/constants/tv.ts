export const TV_SORT_OPTIONS = [
  "trending",
  "most voted",
  "highest rated",
  "newest first",
  "oldest first",
  "name (A-Z)",
] as const;

export type TvSort = (typeof TV_SORT_OPTIONS)[number];
