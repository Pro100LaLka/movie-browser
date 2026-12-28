// Request only the basic details if TMDB has no translated description.
export async function fetchEnglishText(path: string) {
  const params = new URLSearchParams({
    api_key: import.meta.env.VITE_TMDB_API_KEY,
    language: "en-US",
  });
  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/${path}?${params}`,
    );
    if (!response.ok) return "";
    const data = await response.json();
    return data.overview || data.biography || "";
  } catch {
    // Keep the rest of the translated details if this request fails.
    return "";
  }
}
