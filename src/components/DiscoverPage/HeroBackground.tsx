import type { MovieSummary } from "../../types/movies";

interface HeroBackgroundProps {
  movies: MovieSummary[];
  current: number;
  paused: boolean;
  onNext: () => void;
}

export function HeroBackground({
  movies,
  current,
  paused,
  onNext,
}: HeroBackgroundProps) {
  return (
    <div className="absolute inset-0 -z-10" aria-hidden="true">
      {movies.map((movie, index) => (
        <div
          key={movie.id}
          className="hero-slide absolute inset-0"
          data-active={index === current}
          style={{ animationPlayState: paused ? "paused" : "running" }}
          onAnimationEnd={index === current ? onNext : undefined}
        >
          {(movie.backdrop_path || movie.poster_path) && (
            <img
              className="size-full object-cover object-[50%_33%]"
              fetchPriority={index === 0 ? "high" : "low"}
              src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path || movie.poster_path}`}
              alt=""
            />
          )}
        </div>
      ))}
      <div className="hero-shade absolute inset-0" />
    </div>
  );
}
