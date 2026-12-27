import { useQuery } from "@tanstack/react-query";
import * as discover from "../api/discover";
import HeroMovie from "../components/DiscoverPage/HeroMovie";
import DiscoverRow from "../components/DiscoverPage/DiscoverRow";
import "../components/DiscoverPage/discover.css";

function DiscoverPage() {
  const now = new Date();
  const today = now.toLocaleDateString("sv-SE");
  const year = now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear();
  const region = "Based on US theatrical release dates";
  const movies = useQuery({
    queryKey: ["discover", "movies", today],
    queryFn: discover.fetchTrendingMovies,
    staleTime: 60 * 60 * 1000,
    networkMode: "always",
  });

  return (
    <div className="text-foreground pb-20">
      {movies.isPending && (
        <div className="discover-hero skeleton -mx-15 -mt-25" />
      )}
      {!!movies.data?.length && <HeroMovie movies={movies.data} />}
      <div className="grid gap-14">
        <DiscoverRow
          id="movies"
          today={today}
          title="Top 10 Movies This Week"
          hint="Trending worldwide"
          layout="ranked"
          load={discover.fetchTrendingMovies}
        />
        <DiscoverRow
          id="shows"
          today={today}
          title="Top 10 TV Shows This Week"
          hint="Trending worldwide"
          layout="ranked"
          load={discover.fetchTrendingShows}
        />
        <DiscoverRow
          id="votes"
          today={today}
          title="Most Voted of All Time"
          hint="Movies & TV shows"
          caption="votes"
          load={discover.fetchMostVoted}
        />
        <DiscoverRow
          id="people"
          today={today}
          title="Popular People"
          hint="Popular on TMDB"
          layout="people"
          load={discover.fetchPopularPeople}
        />
        <DiscoverRow
          id="theaters"
          today={today}
          title="Now in Theaters"
          hint="Recent releases"
          tooltip={region}
          layout="landscape"
          load={() => discover.fetchInTheaters(today)}
        />
        <DiscoverRow
          id="air"
          today={today}
          title="New Episodes This Week"
          hint="Next 7 days"
          layout="landscape"
          load={() => discover.fetchAiringShows(today)}
        />
        <DiscoverRow
          id="soon"
          today={today}
          title="Coming Soon"
          hint="Next 90 days"
          tooltip={region}
          caption="release"
          load={() => discover.fetchComingSoon(today)}
        />
        <DiscoverRow
          id="rated"
          today={today}
          title="Highest Rated"
          hint="5,000+ movie votes · 2,000+ TV votes"
          load={discover.fetchHighestRated}
        />
        <DiscoverRow
          id="world"
          today={today}
          title="International Hits"
          hint="Non-English originals"
          layout="landscape"
          load={discover.fetchInternationalHits}
        />
        <DiscoverRow
          id="year"
          today={today}
          title={`Biggest Hits of ${year}`}
          hint="Most voted movies & TV premieres"
          layout="landscape"
          caption="votes"
          load={() => discover.fetchBiggestHits(year, today)}
        />
        <DiscoverRow
          id="gems"
          today={today}
          title="Hidden Gems"
          hint="Highly rated · Fewer votes"
          load={() => discover.fetchHiddenGems(year)}
        />
      </div>
    </div>
  );
}

export default DiscoverPage;
