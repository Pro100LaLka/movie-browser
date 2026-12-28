import { useTranslation } from "react-i18next";
import { useEffect, useRef } from "react";
import clsx from "clsx";
import useImdbRatings from "../../../hooks/useImdbRatings";
import useSeasonQuery from "../../../hooks/useSeasonQuery";
import useVisible from "../../../hooks/useVisible";
import type {
  Episode,
  EpisodeSelection,
  SeasonSummary,
} from "../../../types/tv";
import { averageRating, ratingColor } from "../../../utils/episodeRating";
import { formatDate, formatRating } from "../../../utils/format";
import ArrowIcon from "../../Icons/ArrowIcon";

interface GridProps {
  id: number;
  imdbId: string | null;
  source: "IMDb" | "TMDB";
  selected: EpisodeSelection;
  onSelect: (episode: EpisodeSelection) => void;
  isHidden: (season: number, number: number) => boolean;
}

interface HeatmapProps extends GridProps {
  seasons: SeasonSummary[];
  episode?: Episode;
  score?: number;
  votes?: number;
  loading: boolean;
  fallback: boolean;
  onRetry?: () => void;
}

const column = "flex h-max flex-col gap-1.5";
const heading =
  "bg-background sticky top-0 z-10 grid h-9 place-items-center font-medium";
const footer =
  "bg-background sticky bottom-0 z-10 grid h-11 place-items-center font-bold";

function SeasonColumn({
  season,
  rows,
  id,
  imdbId,
  source,
  selected,
  isHidden,
  onSelect,
}: GridProps & { season: SeasonSummary; rows: number[] }) {
  const { t } = useTranslation();

  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const s = season.season_number;
  const count = season.episode_count;
  const enabled = visible && !isHidden(s, 1);
  const { query, available } = useImdbRatings(
    imdbId,
    s,
    count,
    enabled && source === "IMDb",
  );
  const ratings = query.data?.ratings;
  const imdb =
    source === "IMDb" &&
    available &&
    (query.isPending || !!Object.keys(ratings ?? {}).length);
  const tmdb = useSeasonQuery(id, s, enabled && !imdb);
  const loading = imdb ? query.isPending : tmdb.isPending;
  const scores = new Map<number, number>();
  if (!imdb) {
    for (const ep of tmdb.data?.episodes ?? []) {
      if (ep.vote_count) scores.set(ep.episode_number, ep.vote_average);
    }
  }
  const average = imdb
    ? averageRating(ratings)
    : season.vote_average
      ? formatRating(season.vote_average)
      : "—";

  return (
    <div ref={ref} className={clsx(column, "max-w-24 min-w-14 flex-1")}>
      <div className={heading}>
        {s === 0 ? t("specials") : `S${s}`}
        {source === "IMDb" && !imdb && !isHidden(s, 1) && (
          <small className="text-muted text-[10px]">TMDB</small>
        )}
      </div>
      {rows.map((number) => {
        if (number > count)
          return <div key={number} className="h-9 rounded-md bg-white/3" />;
        const hidden = isHidden(s, number);
        const value = imdb ? ratings?.[number] : scores.get(number);
        const score =
          hidden || value === undefined ? null : formatRating(value);
        const color = score ? ratingColor(Number(score)) : undefined;
        const active = s === selected.season && number === selected.number;
        const label = hidden
          ? t("hidden")
          : (score ?? (loading ? t("loading") : t("unrated")));
        return (
          <button
            key={number}
            aria-label={t("episodeLabel", { season: s, number, label })}
            aria-pressed={active}
            onClick={() => onSelect({ season: s, number })}
            className={clsx(
              "focus-visible:outline-primary h-9 cursor-pointer rounded-md font-bold hover:brightness-125 focus-visible:outline-2 sm:text-lg",
              active &&
                "ring-primary ring-offset-background ring-2 ring-offset-1",
              !score && "bg-surface-elevated text-muted",
              score &&
                (Number(score) >= 9 || Number(score) < 6
                  ? "text-white"
                  : "text-[#202328]"),
            )}
            style={{ backgroundColor: color }}
          >
            {score ?? (hidden ? "–" : loading ? "…" : t("na"))}
          </button>
        );
      })}
      <div className={clsx(footer, "text-xl")}>
        {isHidden(s, count) ? (
          "—"
        ) : !imdb && tmdb.isLoadingError ? (
          <button
            className="text-primary cursor-pointer text-xs"
            onClick={() => tmdb.refetch()}
          >
            {t("retryShort")}
          </button>
        ) : (
          average
        )}
      </div>
    </div>
  );
}

export default function EpisodeHeatmap({
  seasons: allSeasons,
  episode,
  score,
  votes,
  loading,
  fallback,
  onRetry,
  ...grid
}: HeatmapProps) {
  const { t, i18n } = useTranslation();

  const { selected, onSelect, source } = grid;
  // Specials can have many more rows than any of the regular seasons.
  const seasons = allSeasons.filter((s) =>
    selected.season === 0 ? s.season_number === 0 : s.season_number !== 0,
  );
  const scroller = useRef<HTMLDivElement>(null);
  const rows = Array.from(
    { length: Math.max(...seasons.map((s) => s.episode_count)) },
    (_, i) => i + 1,
  );
  const index = seasons.findIndex((s) => s.season_number === selected.season);
  const previous = seasons[index - 1];
  const next = seasons[index + 1];
  const rating = score !== undefined ? formatRating(score) : undefined;

  // Keep the selected tile between the sticky labels without scrolling the page.
  useEffect(() => {
    const area = scroller.current;
    const tile = area?.querySelector("button[aria-pressed=true]");
    if (!area || !tile) return;
    const box = area.getBoundingClientRect();
    const cell = tile.getBoundingClientRect();
    if (
      cell.top < box.top + 42 ||
      cell.bottom > box.top + area.clientHeight - 49
    )
      area.scrollTop +=
        cell.top - box.top - area.clientHeight / 2 + cell.height / 2;
    if (
      cell.left < box.left + 52 ||
      cell.right > box.left + area.clientWidth - 4
    )
      area.scrollLeft +=
        cell.left - box.left - area.clientWidth / 2 + cell.width / 2;
  }, [selected.season, selected.number]);

  function move(direction: number) {
    const number = selected.number + direction;
    if (number < 1 && previous)
      onSelect({
        season: previous.season_number,
        number: previous.episode_count,
      });
    else if (number > (seasons[index]?.episode_count ?? 0) && next)
      onSelect({ season: next.season_number, number: 1 });
    else onSelect({ ...selected, number });
  }

  return (
    <div className="mt-5 grid grid-cols-1 items-start gap-6 tabular-nums lg:grid-cols-[minmax(0,1fr)_284px]">
      <div
        ref={scroller}
        role="group"
        aria-label={t("heatmap")}
        className="mx-auto flex max-h-[clamp(280px,62vh,640px)] w-full [scrollbar-width:thin] gap-1.5 overflow-auto pr-1"
        style={{ maxWidth: 60 + seasons.length * 102 }}
      >
        <div
          className={clsx(
            column,
            "bg-background sticky left-0 z-20 w-12 shrink-0 text-sm",
          )}
        >
          <span className={heading} />
          {rows.map((number) => (
            <span key={number} className="grid h-9 place-items-center">
              E{number}
            </span>
          ))}
          <span className={clsx(footer, "text-muted")}>{t("average")}</span>
        </div>
        {seasons.map((s) => (
          <SeasonColumn key={s.id} season={s} rows={rows} {...grid} />
        ))}
      </div>
      <aside
        aria-label={t("selectedEpisode")}
        className="border-border from-surface-elevated to-surface rounded-2xl border bg-linear-to-br p-5"
      >
        <div className="text-primary flex items-center justify-between gap-2 text-xs font-semibold tracking-widest">
          {t("selectedLabel")}
          <span>
            S{selected.season}E{selected.number}
          </span>
        </div>
        <h3 className="mt-4 text-2xl leading-tight font-semibold wrap-anywhere">
          {episode?.name || (loading ? t("pending") : t("unavailable"))}
        </h3>
        {episode && (
          <p className="text-muted mt-2 text-sm">
            {formatDate(episode.air_date)}
            {episode.runtime ? ` · ${episode.runtime} ${t("min")}` : ""}
          </p>
        )}
        <div className="mt-6">
          {rating ? (
            <>
              <span
                className="text-6xl font-bold"
                style={{ color: ratingColor(Number(rating)) }}
              >
                {rating}
              </span>
              <span className="text-muted text-xl"> / 10</span>
            </>
          ) : (
            <span className="text-muted">
              {loading ? t("loadingRating") : t("unrated")}
            </span>
          )}
          <p className="text-muted mt-1 text-sm">
            {fallback ? "TMDB" : source}
            {votes
              ? ` · ${votes.toLocaleString(i18n.language)} ${t("votes", { count: votes })}`
              : ""}
          </p>
        </div>
        {!loading && (onRetry || fallback) && (
          <p className="text-muted mt-3 text-sm">
            {fallback && t("imdbError") + " "}
            {onRetry && (
              <button
                className="text-primary cursor-pointer"
                onClick={() => onRetry()}
              >
                {t("retry")}
              </button>
            )}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          {[-1, 1].map((step) => (
            <button
              key={step}
              onClick={() => move(step)}
              disabled={
                step < 0
                  ? selected.number === 1 && !previous
                  : selected.number === seasons[index]?.episode_count && !next
              }
              className="border-border hover:bg-surface-hover flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border py-2 text-sm disabled:cursor-default disabled:opacity-40"
            >
              {step < 0 ? (
                <>
                  <ArrowIcon direction="left" /> {t("prev")}
                </>
              ) : (
                <>
                  {t("next")} <ArrowIcon direction="right" />
                </>
              )}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
