import type { Collection, CollectionDetails } from "../types/media";
import type { MovieSummary } from "../types/movies";
import { fetchEnglishText } from "./englishFallback";
import { HttpError } from "./HttpError";

// TMDB's collection example uses name, while other movie results use title.
interface CollectionPart extends Omit<MovieSummary, "title" | "release_date"> {
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date: string | null;
}

interface CollectionResponse extends Collection {
  original_name?: string;
  overview: string | null;
  parts: CollectionPart[];
}

export async function fetchCollectionDetails(
  language: string,
  id: number,
): Promise<CollectionDetails> {
  const params = new URLSearchParams({
    api_key: import.meta.env.VITE_TMDB_API_KEY,
    language,
  });
  const response = await fetch(
    `https://api.themoviedb.org/3/collection/${id}?${params}`,
  );
  if (!response.ok) throw new HttpError(response.status);

  const data: CollectionResponse = await response.json();
  let overview = data.overview?.trim() || "";
  if (!overview && language !== "en-US")
    overview = await fetchEnglishText("collection/" + id);

  const parts = data.parts.map((part) => ({
    ...part,
    title:
      part.title?.trim() ||
      part.name?.trim() ||
      part.original_title ||
      part.original_name ||
      "",
    release_date: part.release_date || "",
  }));
  return {
    ...data,
    name: data.name?.trim() || data.original_name || null,
    overview,
    parts,
  };
}
