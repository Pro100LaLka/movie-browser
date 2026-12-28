import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { fetchSeasonDetails } from "../api/tv";

function useSeasonQuery(id: number, season: number, enabled = true) {
  const { i18n } = useTranslation();
  const language = i18n.language;

  return useQuery({
    queryKey: ["tv", id, "season", season, language],
    queryFn: () => fetchSeasonDetails(language, id, season),
    enabled,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });
}

export default useSeasonQuery;
