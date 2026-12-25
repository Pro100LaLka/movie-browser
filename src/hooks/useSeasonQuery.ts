import { useQuery } from "@tanstack/react-query";
import { fetchSeasonDetails } from "../api/tv";

function useSeasonQuery(id: number, season: number, enabled = true) {
  return useQuery({
    queryKey: ["tv", id, "season", season],
    queryFn: () => fetchSeasonDetails(id, season),
    enabled,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });
}

export default useSeasonQuery;
