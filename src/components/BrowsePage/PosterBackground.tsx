import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fetchMostVotedByType } from "../../api/discover";
import type { MediaSummary, MediaType } from "../../types/media";

const DAY = 24 * 60 * 60 * 1000;

function shufflePosterOrder() {
  return Array.from({ length: 20 }, (_, index) => ({
    index,
    random: Math.random(),
  }))
    .sort((a, b) => a.random - b.random)
    .map(({ index }) => index);
}

function PosterBackground({ mediaType }: { mediaType: MediaType }) {
  const { i18n } = useTranslation();
  const language = i18n.language;
  const [order] = useState(shufflePosterOrder);
  const { data } = useQuery({
    queryKey: ["browse-posters", mediaType, language],
    queryFn: ({ client }) => {
      // Discover already fetches both types for its Most Voted row.
      const today = new Date().toLocaleDateString("sv-SE");
      const mixed = client.getQueryData<MediaSummary[]>([
        "discover",
        "votes",
        today,
        language,
      ]);
      const cached = mixed?.filter((item) =>
        mediaType === "movie" ? "title" in item : "name" in item,
      );
      if (cached?.length) return cached;
      return fetchMostVotedByType(language, mediaType);
    },
    staleTime: DAY,
    gcTime: DAY,
    retry: false,
  });

  const paths = [
    ...new Set(data?.map((item) => item.poster_path).filter(Boolean)),
  ];
  if (!paths.length) return null;
  const posters = order.map((index) => paths[index]).filter(Boolean);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 overflow-hidden mask-b-from-35% select-none"
    >
      <div className="absolute top-1/3 left-1/2 grid w-[120%] min-w-300 -translate-1/2 -rotate-12 grid-cols-8 gap-2.5 blur-[2px] brightness-75">
        {/* Fill the middle row first, then the lower right and upper left. */}
        {posters.map((path, i) => (
          <img
            key={path}
            style={{
              gridRow: i < 8 ? 2 : i < 14 ? 3 : 1,
              gridColumn: i < 8 ? i + 1 : i < 14 ? i - 5 : i - 13,
            }}
            alt=""
            fetchPriority="low"
            className="aspect-2/3 w-full rounded-lg object-cover"
            src={`https://image.tmdb.org/t/p/w185${path}`}
          />
        ))}
      </div>
      <div className="from-background/95 via-background/40 to-background/50 absolute inset-0 bg-linear-to-r" />
    </div>
  );
}

export default PosterBackground;
