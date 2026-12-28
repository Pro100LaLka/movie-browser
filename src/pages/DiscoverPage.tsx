import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import * as discover from "../api/discover";
import HeroMovie, { HeroSkeleton } from "../components/DiscoverPage/HeroMovie";
import DiscoverRow from "../components/DiscoverPage/DiscoverRow";
import "../components/DiscoverPage/discover.css";

function DiscoverPage() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const now = new Date();
  const today = now.toLocaleDateString("sv-SE");
  const year = now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear();
  const region = t("theaterRegion");
  const movies = useQuery({
    queryKey: ["discover", "movies", today, language],
    queryFn: () => discover.fetchTrendingMovies(language),
    staleTime: 60 * 60 * 1000,
    networkMode: "always",
  });

  return (
    <div className="text-foreground pb-20">
      {movies.isPending && <HeroSkeleton />}
      {!!movies.data?.length && <HeroMovie movies={movies.data} />}
      <div className="grid gap-14">
        <DiscoverRow
          id="movies"
          today={today}
          title={t("topMovies")}
          hint={t("worldwide")}
          layout="ranked"
          load={discover.fetchTrendingMovies}
        />
        <DiscoverRow
          id="shows"
          today={today}
          title={t("topShows")}
          hint={t("worldwide")}
          layout="ranked"
          load={discover.fetchTrendingShows}
        />
        <DiscoverRow
          id="votes"
          category="most-voted"
          today={today}
          title={t("mostVoted")}
          hint={t("both")}
          caption="votes"
          load={discover.fetchMostVoted}
        />
        <DiscoverRow
          id="people"
          today={today}
          title={t("popularPeople")}
          hint={t("popularTmdb")}
          layout="people"
          load={discover.fetchPopularPeople}
        />
        <DiscoverRow
          id="theaters"
          category="in-theaters"
          today={today}
          title={t("theaters")}
          hint={t("recent")}
          tooltip={region}
          layout="landscape"
          load={(locale) => discover.fetchInTheaters(locale, today)}
        />
        <DiscoverRow
          id="air"
          category="new-episodes"
          today={today}
          title={t("newEpisodes")}
          hint={t("week")}
          layout="landscape"
          load={(locale) => discover.fetchAiringShows(locale, today)}
        />
        <DiscoverRow
          id="soon"
          category="coming-soon"
          today={today}
          title={t("soon")}
          hint={t("quarter")}
          tooltip={region}
          caption="release"
          load={(locale) => discover.fetchComingSoon(locale, today)}
        />
        <DiscoverRow
          id="rated"
          category="highest-rated"
          today={today}
          title={t("highest")}
          hint={t("threshold")}
          load={discover.fetchHighestRated}
        />
        <DiscoverRow
          id="world"
          category="international"
          today={today}
          title={t("international")}
          hint={t("nonEnglish")}
          layout="landscape"
          load={discover.fetchInternationalHits}
        />
        <DiscoverRow
          id="year"
          category="biggest-hits"
          today={today}
          title={t("hits", { year })}
          hint={t("yearHint")}
          layout="landscape"
          caption="votes"
          load={(locale) => discover.fetchBiggestHits(locale, year, today)}
        />
        <DiscoverRow
          id="gems"
          category="hidden-gems"
          today={today}
          title={t("gems")}
          hint={t("gemsHint")}
          load={(locale) => discover.fetchHiddenGems(locale, year)}
        />
      </div>
    </div>
  );
}

export default DiscoverPage;
