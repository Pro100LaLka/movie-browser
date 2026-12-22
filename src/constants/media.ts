export const MEDIA_SORT_OPTIONS = [
  "popular",
  "most voted",
  "highest rated",
  "newest first",
  "oldest first",
] as const;

export type MediaSort = (typeof MEDIA_SORT_OPTIONS)[number];
export const DEFAULT_MEDIA_SORT_OPTION = MEDIA_SORT_OPTIONS[0];

export function isMediaSort(value: string | null): value is MediaSort {
  return MEDIA_SORT_OPTIONS.some((sort) => sort === value);
}
