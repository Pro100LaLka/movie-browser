import { useTranslation } from "react-i18next";
import { useRef, useState, useEffect } from "react";
import clsx from "clsx";
import useSeasonQuery from "../../../hooks/useSeasonQuery";
import useImdbRatings from "../../../hooks/useImdbRatings";
import useImdbVotes from "../../../hooks/useImdbVotes";
import type {
  Episode,
  EpisodeSelection,
  SeasonSummary,
} from "../../../types/tv";
import { formatDate, formatRating } from "../../../utils/format";
import {
  averageRating,
  ratingBands,
  ratingColor,
} from "../../../utils/episodeRating";
import EpisodeHeatmap from "./EpisodeHeatmap";
import useVisible from "../../../hooks/useVisible";

interface EpisodeRatingsProps {
  id: number;
  imdbId: string | null;
  seasons: SeasonSummary[];
  selected: EpisodeSelection;
  onSelect: (episode: EpisodeSelection) => void;
}

function EpisodeRatings({
  id,
  imdbId,
  seasons,
  selected,
  onSelect,
}: EpisodeRatingsProps) {
  const { t, i18n } = useTranslation();

  const [hideLater, setHideLater] = useState(true);
  const [heatmap, setHeatmap] = useState(false);
  const [season, setSeason] = useState(selected.season);
  const [hovered, setHovered] = useState<Episode | null>(null);
  const seasonQuery = useSeasonQuery(id, season);
  const episodes = seasonQuery.data?.episodes ?? [];
  const [source, setSource] = useState<"IMDb" | "TMDB">("TMDB");
  const { query: imdbQuery, available } = useImdbRatings(
    imdbId,
    season,
    episodes.length,
    source === "IMDb",
  );
  const ratings = imdbQuery.data?.ratings;
  const loadingImdb = source === "IMDb" && available && imdbQuery.isLoading;
  const usingImdb =
    source === "IMDb" &&
    !!ratings &&
    episodes.some((ep) => ratings[ep.episode_number] !== undefined);
  // An empty episode list while TMDB loads doesn't mean IMDb has no ratings.
  const fallback =
    source === "IMDb" && episodes.length > 0 && !usingImdb && !loadingImdb;
  const votesQuery = useImdbVotes(
    imdbId,
    selected,
    imdbQuery.data?.finished ?? false,
    usingImdb && season === selected.season && !!ratings?.[selected.number],
  );
  const selectedTab = useRef<HTMLButtonElement>(null);
  const selectedBar = useRef<HTMLButtonElement>(null);

  // Follow the picker and shared links, but allow browsing another season.
  const [previous, setPrevious] = useState(selected);
  if (
    previous.season !== selected.season ||
    previous.number !== selected.number
  ) {
    setPrevious(selected);
    setSeason(selected.season);
    setHovered(null);
  }

  useEffect(() => {
    // Scroll within the chart without moving the page down from the picker.
    for (const button of [selectedTab.current, selectedBar.current]) {
      const row = button?.parentElement;
      if (
        row &&
        button &&
        (button.offsetLeft < row.scrollLeft ||
          button.offsetLeft + button.clientWidth >
            row.scrollLeft + row.clientWidth)
      )
        row.scrollLeft =
          button.offsetLeft + button.clientWidth / 2 - row.clientWidth / 2;
    }
  }, [season, selected.number, seasonQuery.data, loadingImdb, heatmap]);

  function isHidden(s: number, number: number) {
    if (!hideLater) return false;
    if (s === selected.season) return number > selected.number;
    // Specials don't follow the regular seasons' chronology.
    return s === 0 || s > selected.season;
  }

  function renderSeasonAverage(s: SeasonSummary) {
    if (isHidden(s.season_number, s.episode_count)) return "—";
    if (
      source === "TMDB" ||
      !available ||
      (s.season_number === season && fallback)
    )
      return s.vote_average ? formatRating(s.vote_average) : "—";
    if (s.season_number === season) return averageRating(ratings);
    return <ImdbSeasonAverage imdbId={imdbId} season={s} />;
  }

  function getScore(ep: Episode) {
    if (usingImdb) return ratings?.[ep.episode_number];
    return ep.vote_count ? ep.vote_average : undefined;
  }

  function renderBar(ep: Episode) {
    const number = ep.episode_number;
    const active = selected.season === season && selected.number === number;
    const hidden = isHidden(season, number);
    const rating = hidden ? undefined : getScore(ep);
    const score = rating !== undefined ? formatRating(rating) : null;
    const color = score ? ratingColor(Number(score)) : undefined;
    const label = hidden ? t("hidden") : (score ?? t("unrated"));

    return (
      <button
        key={ep.id}
        ref={active ? selectedBar : null}
        aria-pressed={active}
        aria-label={t("episodeLabel", { season: season, number, label })}
        onClick={() => onSelect({ season, number })}
        onMouseEnter={() => setHovered(ep)}
        onFocus={() => setHovered(ep)}
        onMouseLeave={() => setHovered(null)}
        onBlur={() => setHovered(null)}
        className="group focus-visible:outline-primary relative h-60 max-w-24 min-w-9 flex-1 cursor-pointer rounded-md outline-offset-2 focus-visible:outline-2"
      >
        <span
          className={clsx(
            "absolute inset-x-0 bottom-0 flex items-center justify-center rounded-t-md rounded-b-sm group-hover:brightness-125",
            active && "ring-primary ring-offset-surface ring-2 ring-offset-2",
            !score &&
              "text-muted border-border border border-dashed bg-white/5",
          )}
          style={
            score
              ? {
                  height: `${Number(score) * 10}%`,
                  background: `linear-gradient(${color}, ${color}66)`,
                }
              : { height: "100%" }
          }
        >
          {score ? (
            <span className="text-foreground absolute bottom-full mb-1 text-sm font-semibold">
              {score}
            </span>
          ) : hidden ? (
            "–"
          ) : (
            t("na")
          )}
        </span>
        <span
          className={clsx(
            "absolute inset-x-0 top-full mt-2.5 text-sm",
            active ? "text-primary font-semibold" : "text-muted",
          )}
        >
          E{number}
        </span>
      </button>
    );
  }

  const inspected =
    hovered ??
    episodes.find(
      (ep) =>
        ep.episode_number === selected.number && season === selected.season,
    );

  const inspectedScore = inspected && getScore(inspected);

  return (
    <section aria-label={t("ratings")} className="text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-4xl font-medium">{t("ratings")}</h2>
            <div
              role="group"
              aria-label={t("source")}
              className="bg-surface border-border flex rounded-lg border p-1 text-sm font-medium"
            >
              {(["IMDb", "TMDB"] as const).map((name) => (
                <button
                  key={name}
                  aria-pressed={source === name}
                  onClick={() => setSource(name)}
                  className={clsx(
                    "cursor-pointer rounded-md px-3 py-1",
                    source === name
                      ? "bg-primary text-black"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <p className="text-muted mt-2 text-sm">
            {heatmap
              ? t("tile")
              : (season === 0 ? t("specials") : t("season") + " " + season) +
                " · " +
                t("barHint")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div className="text-muted flex flex-wrap gap-3 text-xs">
            {ratingBands.map(({ minimum, color }) => (
              <span className="flex items-center gap-1.5" key={minimum}>
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {minimum ? `${minimum}+` : "<4"}
              </span>
            ))}
          </div>
          <label className="border-border bg-surface flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <input
              type="checkbox"
              className="accent-primary size-4 cursor-pointer"
              checked={hideLater}
              onChange={(event) => setHideLater(event.target.checked)}
            />
            {t("hideAfter")}
            {selected.season} E{selected.number}
          </label>
          <button
            aria-expanded={heatmap}
            className="text-primary border-primary/40 bg-primary/5 hover:bg-primary/10 flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium"
            onClick={() => {
              setHovered(null);
              setSeason(selected.season);
              setHeatmap(!heatmap);
            }}
          >
            <svg
              aria-hidden="true"
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d={
                  heatmap
                    ? "M4 20V10M12 20V4M20 20V8"
                    : "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"
                }
              />
            </svg>
            {heatmap ? t("bars") : t("showHeatmap")}
          </button>
        </div>
      </div>
      {heatmap ? (
        <EpisodeHeatmap
          id={id}
          imdbId={imdbId}
          seasons={seasons}
          selected={selected}
          onSelect={onSelect}
          isHidden={isHidden}
          source={source}
          episode={inspected}
          score={loadingImdb ? undefined : inspectedScore}
          votes={
            loadingImdb
              ? undefined
              : usingImdb
                ? votesQuery.data?.votes
                : inspected?.vote_count
          }
          fallback={fallback}
          loading={seasonQuery.isPending || loadingImdb}
          onRetry={
            seasonQuery.isLoadingError
              ? seasonQuery.refetch
              : available && fallback
                ? imdbQuery.refetch
                : undefined
          }
        />
      ) : (
        <>
          <div className="bg-surface border-border mt-5 rounded-2xl border p-4 sm:p-5">
            {!!episodes.length &&
              (fallback || (usingImdb && imdbQuery.isRefetchError)) && (
                <p role="status" className="text-muted mb-3 px-1 text-sm">
                  {fallback ? t("fallback") : t("saved")}
                  {available && (
                    <button
                      className="text-primary ml-2 cursor-pointer hover:underline"
                      disabled={imdbQuery.isFetching}
                      onClick={() => imdbQuery.refetch()}
                    >
                      {imdbQuery.isFetching ? t("updating") : t("retry")}
                    </button>
                  )}
                </p>
              )}
            <div
              role="group"
              aria-label={t("ratingSeasons")}
              className="relative flex justify-center-safe gap-2 overflow-x-auto p-1"
            >
              {seasons.map((s) => {
                const active = s.season_number === season;
                return (
                  <button
                    key={s.id}
                    ref={active ? selectedTab : null}
                    aria-pressed={active}
                    onClick={() => {
                      setSeason(s.season_number);
                      setHovered(null);
                    }}
                    className={clsx(
                      "focus-visible:outline-primary flex max-w-48 min-w-max flex-1 cursor-pointer items-center justify-center gap-3 rounded-lg border px-4 py-2.5 text-sm focus-visible:outline-2",
                      active
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-surface-elevated text-muted border-border hover:border-border-hover",
                    )}
                  >
                    {s.season_number === 0
                      ? t("specials")
                      : `S${s.season_number}`}
                    <span className="text-foreground text-base font-semibold">
                      {renderSeasonAverage(s)}
                    </span>
                  </button>
                );
              })}
            </div>

            {seasonQuery.isPending || loadingImdb ? (
              <div role="status" className="skeleton my-6 h-56 rounded-lg">
                <span className="sr-only">{t("loadingRatings")}</span>
              </div>
            ) : seasonQuery.isLoadingError ? (
              <div
                role="alert"
                className="text-muted flex h-64 items-center justify-center gap-4"
              >
                {t("ratingsError")}
                <button
                  className="text-primary cursor-pointer hover:underline"
                  onClick={() => seasonQuery.refetch()}
                >
                  {t("retry")}
                </button>
              </div>
            ) : !episodes.length ? (
              <p className="text-muted py-16 text-center">{t("noEpisodes")}</p>
            ) : (
              <div className="flex gap-3">
                <div
                  aria-hidden="true"
                  className="text-muted mt-6 mb-8 flex h-60 flex-col justify-between text-right text-xs"
                >
                  {[10, 7.5, 5, 2.5, 0].map((tick) => (
                    <span
                      key={tick}
                      className="flex h-0 items-center justify-end"
                    >
                      {tick}
                    </span>
                  ))}
                </div>
                <div className="relative min-w-0 flex-1">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-6 flex h-60 flex-col justify-between"
                  >
                    {[10, 7.5, 5, 2.5, 0].map((tick) => (
                      <div key={tick} className="border-border border-t" />
                    ))}
                  </div>
                  <div
                    key={season}
                    role="group"
                    aria-label={t("scores")}
                    className="relative flex justify-around gap-3 overflow-x-auto px-1 pt-6 pb-8 tabular-nums"
                  >
                    {episodes.map(renderBar)}
                  </div>
                </div>
              </div>
            )}
          </div>
          {inspected && !loadingImdb ? (
            <div className="bg-surface border-border text-muted mt-3 flex flex-wrap items-center gap-4 rounded-xl border px-5 py-3 text-sm">
              <span className="text-foreground font-medium">
                {t("season")} {season} {t("ep")} {inspected.episode_number}
              </span>
              {isHidden(season, inspected.episode_number) ? (
                t("hidden")
              ) : inspectedScore !== undefined ? (
                <>
                  <span className="text-foreground">
                    <span className="text-primary">★</span>{" "}
                    {formatRating(inspectedScore)}
                  </span>
                  {usingImdb ? (
                    <span>
                      IMDb
                      {season === selected.season &&
                        inspected.episode_number === selected.number &&
                        votesQuery.data &&
                        ` · ${votesQuery.data.votes.toLocaleString(i18n.language)} ${t("votes", { count: votesQuery.data.votes })}`}
                    </span>
                  ) : (
                    <span>
                      {inspected.vote_count.toLocaleString(i18n.language)}{" "}
                      {t("votes", { count: inspected.vote_count })}
                    </span>
                  )}
                </>
              ) : (
                t("unrated")
              )}
              <span className="ml-auto">{formatDate(inspected.air_date)}</span>
              {inspected.runtime && (
                <span>
                  {inspected.runtime} {t("min")}
                </span>
              )}
            </div>
          ) : (
            <p className="bg-surface border-border text-muted mt-3 rounded-xl border px-5 py-3 text-sm">
              {t("picked")}
              {selected.season} E{selected.number} {t("changeBar")}
            </p>
          )}
        </>
      )}
    </section>
  );
}

function ImdbSeasonAverage({
  imdbId,
  season,
}: {
  imdbId: string | null;
  season: SeasonSummary;
}) {
  // Long-running series can have dozens of tabs outside the scroll area.
  const tab = useRef<HTMLSpanElement>(null);
  const visible = useVisible(tab);

  const { query } = useImdbRatings(
    imdbId,
    season.season_number,
    season.episode_count,
    visible,
  );
  return <span ref={tab}>{averageRating(query.data?.ratings)}</span>;
}

export default EpisodeRatings;
