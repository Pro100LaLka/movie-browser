import { countOmdbRequest } from "./omdbCounter";

interface OmdbSeason {
  Response: string;
  Episodes?: { Episode: string; imdbRating: string; Released: string }[];
}

async function fetchOmdb(imdbId: string, season: number, episode?: number) {
  const params = new URLSearchParams({
    apikey: import.meta.env.VITE_OMDB_API_KEY,
    i: imdbId,
    Season: String(season),
  });
  if (episode !== undefined) params.set("Episode", String(episode));
  countOmdbRequest();
  const response = await fetch(`https://www.omdbapi.com/?${params}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Couldn't load IMDb ratings");

  return response.json();
}

export async function fetchImdbVotes(
  imdbId: string,
  season: number,
  episode: number,
) {
  const data = await fetchOmdb(imdbId, season, episode);
  const votes = Number(String(data.imdbVotes).replaceAll(",", ""));
  if (data.Response !== "True" || !Number.isSafeInteger(votes) || votes < 1)
    throw new Error("IMDb votes unavailable");
  return votes;
}

export async function fetchImdbRatings(imdbId: string, season: number) {
  const data: OmdbSeason = await fetchOmdb(imdbId, season);
  if (data.Response !== "True" || !data.Episodes?.length)
    throw new Error("IMDb season unavailable");

  // Episode numbers can have gaps, and unrated episodes return "N/A".
  const ratings: Record<number, number> = {};
  for (const ep of data.Episodes) {
    const number = Number(ep.Episode);
    const score = Number(ep.imdbRating);
    if (Number.isInteger(number) && number > 0 && score > 0 && score <= 10)
      ratings[number] = score;
  }
  return { ratings, releaseDates: data.Episodes.map((ep) => ep.Released) };
}
