import type { MovieSummary } from "../../types/movies";
import MediaCard from "../MediaCard";
import HorizontalScroller from "../HorizontalScroller";
import SimilarSkeleton from "./SimilarSkeleton";

interface SimilarListProps {
  isPending: boolean;
  movies: MovieSummary[];
}

function SimilarList({ movies, isPending }: SimilarListProps) {
  return (
    <>
      <h2 className="text-foreground text-4xl font-medium">More like this</h2>
      {isPending ? (
        <SimilarSkeleton />
      ) : (
        <HorizontalScroller type="rect">
          <ul className="mt-6 flex gap-5 px-2">
            {movies.map((movie) => (
              <li key={movie.id} className="w-60 shrink-0">
                <MediaCard media={movie} />
              </li>
            ))}
          </ul>
        </HorizontalScroller>
      )}
    </>
  );
}

export default SimilarList;
