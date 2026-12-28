import { useState } from "react";
import type { MovieSummary } from "../../types/movies";

interface HeroBackgroundProps {
  movies: MovieSummary[];
  current: number;
  paused: boolean;
  onNext: () => void;
}

function HeroImage({
  path,
  priority,
}: {
  path: string | null;
  priority: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  if (!path) return null;

  return (
    <img
      className="size-full object-cover object-[50%_33%] opacity-0 data-[loaded=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-500"
      data-loaded={loaded}
      onLoad={() => setLoaded(true)}
      fetchPriority={priority ? "high" : "low"}
      src={`https://image.tmdb.org/t/p/w1280${path}`}
      alt=""
    />
  );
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
          <HeroImage
            path={movie.backdrop_path || movie.poster_path}
            priority={index === 0}
          />
        </div>
      ))}
      <div className="hero-shade absolute inset-0" />
    </div>
  );
}
