import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { fetchMovieDetails } from "../../api/movies";
import type { MovieSummary } from "../../types/movies";
import useMovieDetailsQuery from "../../hooks/useMovieDetailsQuery";
import useVisible from "../../hooks/useVisible";
import { formatRating } from "../../utils/format";
import getTrailer from "../../utils/getTrailer";
import PlayIcon from "../Icons/PlayIcon";
import StarIcon from "../Icons/StarIcon";
import { HeroBackground } from "./HeroBackground";

function TrendingLabel() {
  const { t } = useTranslation();
  return (
    <p className="text-primary flex items-center gap-2.5 text-xs font-bold tracking-[0.16em] uppercase">
      <span className="bg-primary h-0.5 w-7" />
      {t("trending")}
    </p>
  );
}

export function HeroSkeleton() {
  const { t } = useTranslation();
  return (
    <div
      className="discover-hero -mx-15 flex items-center px-15 pt-28 pb-[62px]"
      role="status"
    >
      <span className="sr-only">{t("loadingTitles")}</span>
      <div
        aria-hidden="true"
        className="w-full max-w-[min(54vw,870px)] max-md:max-w-full"
      >
        <TrendingLabel />
        <div className="skeleton mt-11 mb-7 h-[clamp(41px,4.7vw,78px)] w-5/6 rounded-lg" />
        <div className="flex gap-3.5 *:h-3.5 *:rounded">
          <div className="skeleton w-12" />
          <div className="skeleton w-12" />
          <div className="skeleton w-36" />
        </div>
        <div className="mt-6 grid max-w-[510px] gap-3 *:h-3.5 *:rounded">
          <div className="skeleton" />
          <div className="skeleton w-[94%]" />
          <div className="skeleton w-2/3" />
        </div>
        <div className="mt-7 flex gap-3.5 *:h-12 *:rounded-[9px]">
          <div className="skeleton w-40" />
          <div className="skeleton w-32" />
        </div>
      </div>
    </div>
  );
}

function HeroMovie({ movies }: { movies: MovieSummary[] }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const hero = useRef<HTMLElement>(null);
  const visible = useVisible(hero);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const featured = movies.slice(0, 5);
  const current = index % featured.length;
  const movie = featured[current];
  const { data: details, isPending: detailsPending } = useMovieDetailsQuery(
    movie?.id,
  );
  const trailer = getTrailer(details?.videos?.results);
  const client = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    async function preloadDetails() {
      for (const movie of movies.slice(0, 5)) {
        if (cancelled) return;
        await client.prefetchQuery({
          queryKey: ["movie", movie.id, language],
          queryFn: () => fetchMovieDetails(language, movie.id),
          staleTime: 60 * 60 * 1000,
        });
      }
    }
    preloadDetails();
    return () => {
      cancelled = true;
    };
  }, [client, movies, language]);

  if (!movie) return null;
  const path = "/movies/" + movie.id;
  return (
    <section
      ref={hero}
      aria-label={t("trendingMovies")}
      className="discover-hero relative isolate -mx-15 flex items-center overflow-hidden px-15 pt-28 pb-[62px]"
    >
      <HeroBackground
        movies={featured}
        current={current}
        paused={paused || !visible || featured.length === 1}
        onNext={() => setIndex((current + 1) % featured.length)}
      />
      <div className="hero-content max-w-[min(54vw,870px)] max-md:max-w-full">
        <TrendingLabel />
        <p className="text-muted mt-2 -mb-2 line-clamp-2 min-h-5 text-sm tracking-wider uppercase">
          {details?.tagline?.trim()}
        </p>
        <h1
          className="my-[15px] leading-[1.04] text-balance wrap-anywhere uppercase"
          style={{
            fontSize:
              movie.title.length > 26
                ? "clamp(32px,3.8vw,60px)"
                : "clamp(52px,5.9vw,100px)",
          }}
        >
          <Link
            to={path}
            className="hover:text-primary-hover focus-visible:text-primary-hover transition-colors duration-300"
          >
            {movie.title}
          </Link>
        </h1>
        <div className="flex items-center divide-x divide-white/30 text-sm font-medium *:pr-[15px] *:not-first:pl-[15px]">
          <span className="flex items-center gap-1 font-bold">
            <StarIcon />
            {movie.vote_average
              ? formatRating(movie.vote_average)
              : t("unrated")}
          </span>
          {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
          {!!details?.genres.length && (
            <span className="hero-reveal">
              {details.genres
                .slice(0, 3)
                .map((g) => g.name)
                .join(" · ")}
            </span>
          )}
        </div>
        <p className="mt-4 line-clamp-3 max-w-[510px] leading-[1.58] text-white/85">
          {movie.overview || details?.overview}
        </p>
        {detailsPending ? (
          <div className="mt-6 h-12" />
        ) : (
          <div className="hero-reveal mt-6 flex flex-wrap gap-3.5 text-sm font-semibold *:flex *:h-12 *:items-center *:gap-2.5 *:rounded-[9px] *:px-5">
            {trailer && (
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active"
              >
                <PlayIcon />
                {t("trailer")}
              </a>
            )}
            <Link
              to={path}
              className="bg-surface/90 hover:bg-surface-hover border border-white/25"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9.5" />
                <path d="M12 11v5" strokeLinecap="round" />
                <circle
                  cx="12"
                  cy="7.6"
                  r="1.15"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
              {t("info")}
            </Link>
          </div>
        )}
      </div>
      {featured.length > 1 && (
        <div className="hero-controls absolute right-15 bottom-14 -m-4 flex items-center gap-2 p-4 max-lg:bottom-4">
          {featured.map((item, i) => (
            <button
              key={item.id}
              aria-label={item.title}
              aria-pressed={i === current}
              onClick={() => setIndex(i)}
              className="group w-6 cursor-pointer py-3 transition-[width] aria-pressed:w-[54px]"
            >
              <span className="group-aria-pressed:bg-primary block h-1 rounded-full bg-white/40 group-hover:bg-white" />
            </button>
          ))}
          <button
            className="hover:text-primary grid size-7 cursor-pointer place-items-center"
            aria-label={paused ? t("resume") : t("pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? (
              <PlayIcon />
            ) : (
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="size-4"
                aria-hidden="true"
              >
                <rect x="3" y="2" width="4" height="12" rx="1" />
                <rect x="10" y="2" width="4" height="12" rx="1" />
              </svg>
            )}
          </button>
        </div>
      )}
    </section>
  );
}

export default HeroMovie;
