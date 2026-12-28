import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { fetchMovieDetails } from "../api/movies";

function useMovieDetailsQuery(id: number | undefined) {
  const { i18n } = useTranslation();
  const language = i18n.language;

  return useQuery({
    queryKey: ["movie", id, language],
    queryFn: () => {
      if (id === undefined) throw new Error("Missing movie ID");

      return fetchMovieDetails(language, id);
    },
    enabled: id !== undefined,
    networkMode: "always",
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });
}

export default useMovieDetailsQuery;
