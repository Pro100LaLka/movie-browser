import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import useSeasonQuery from "../../../hooks/useSeasonQuery";
import clsx from "clsx";
import type { EpisodeSelection, SeasonSummary } from "../../../types/tv";
import { formatDate } from "../../../utils/format";
import ArrowIcon from "../../Icons/ArrowIcon";
import CheckIcon from "../../Icons/CheckIcon";

const stepButtonClass =
  "bg-surface border-border hover:enabled:bg-surface-hover hover:enabled:border-border-hover focus-visible:outline-primary grid size-11 cursor-pointer place-items-center rounded-lg border outline-offset-3 focus-visible:outline-2 disabled:cursor-default disabled:opacity-40";

interface EpisodePickerProps {
  id: number;
  showName: string;
  seasons: SeasonSummary[];
  selected: EpisodeSelection;
  onSelect: (episode: EpisodeSelection) => void;
}

function EpisodePicker({
  id,
  showName,
  seasons,
  selected,
  onSelect,
}: EpisodePickerProps) {
  const { t } = useTranslation();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [season, setSeason] = useState(selected.season);
  const [draft, setDraft] = useState(selected);

  const seasonQuery = useSeasonQuery(id, season, isOpen);

  const index = seasons.findIndex((s) => s.season_number === selected.season);
  const currentSeason = seasons[index];
  const previousSeason = seasons[index - 1];
  const nextSeason = seasons[index + 1];

  const previousEpisode =
    currentSeason &&
    (selected.number > 1
      ? { ...selected, number: selected.number - 1 }
      : previousSeason && {
          season: previousSeason.season_number,
          number: previousSeason.episode_count,
        });
  const nextEpisode =
    currentSeason &&
    (selected.number < currentSeason.episode_count
      ? { ...selected, number: selected.number + 1 }
      : nextSeason && { season: nextSeason.season_number, number: 1 });

  const episodes = seasonQuery.data?.episodes ?? [];
  const canSelect =
    draft.season === season &&
    episodes.some((ep) => ep.episode_number === draft.number);

  function openPicker() {
    setSeason(selected.season);
    setDraft(selected);
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  useEffect(() => {
    if (!isOpen) return;
    const active = dialogRef.current?.querySelectorAll('[aria-pressed="true"]');
    active?.forEach((button) =>
      button.scrollIntoView({ block: "nearest", inline: "nearest" }),
    );
  }, [isOpen, season, seasonQuery.data]);

  function renderEpisodes() {
    if (seasonQuery.isPending)
      return (
        <div role="status" className="space-y-3 p-2">
          <span className="sr-only">{t("loadingEpisodes")}</span>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-9 rounded-lg" />
          ))}
        </div>
      );

    if (seasonQuery.isLoadingError)
      return (
        <div
          role="alert"
          className="text-muted grid justify-items-center gap-3 py-12"
        >
          {t("episodesError")}
          <button
            className="text-primary cursor-pointer hover:underline"
            onClick={() => seasonQuery.refetch()}
          >
            {t("retry")}
          </button>
        </div>
      );

    if (!episodes.length)
      return <p className="text-muted py-12 text-center">{t("noEpisodes")}</p>;

    return episodes.map((ep) => {
      const active =
        draft.season === season && draft.number === ep.episode_number;

      return (
        <button
          key={ep.id}
          aria-pressed={active}
          onClick={() => setDraft({ season, number: ep.episode_number })}
          className={clsx(
            "focus-visible:outline-primary grid w-full cursor-pointer grid-cols-[1fr_auto_1.25rem] items-center gap-2 rounded-lg px-3 py-3 text-left outline-offset-[-2px] focus-visible:outline-2 sm:gap-4",
            active ? "bg-primary/10 text-primary" : "hover:bg-surface-hover",
          )}
        >
          <span className="font-medium wrap-anywhere">
            {ep.episode_number}. {ep.name?.trim() || t("untitled")}
          </span>
          <span className="text-muted text-sm whitespace-nowrap">
            {ep.air_date ? formatDate(ep.air_date) : t("unknownDate")}
          </span>
          {active && (
            <span className="text-sm">
              <CheckIcon />
            </span>
          )}
        </button>
      );
    });
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          onClick={openPicker}
          aria-haspopup="dialog"
          className="bg-surface border-border hover:bg-surface-hover hover:border-border-hover focus-visible:outline-primary flex h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 font-medium outline-offset-3 focus-visible:outline-2"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 5h16M4 12h16M4 19h16" />
          </svg>
          {t("episodes")} · S{selected.season} E{selected.number}
          <ArrowIcon direction="down" />
        </button>
        <div className="flex gap-1.25">
          <button
            aria-label={t("prevEpisode")}
            title={t("prevEpisode")}
            className={stepButtonClass}
            disabled={!previousEpisode}
            onClick={() => previousEpisode && onSelect(previousEpisode)}
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            aria-label={t("nextEpisode")}
            title={t("nextEpisode")}
            className={stepButtonClass}
            disabled={!nextEpisode}
            onClick={() => nextEpisode && onSelect(nextEpisode)}
          >
            <ArrowIcon direction="right" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="episode-heading"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="bg-surface text-foreground border-border fixed m-auto max-h-[92dvh] w-180 max-w-[94vw] rounded-2xl border shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-primary text-xs font-semibold tracking-widest uppercase">
                {showName}
              </p>
              <h2
                id="episode-heading"
                className="mt-1 text-2xl font-semibold sm:text-3xl"
              >
                {t("chooseEpisode")}
              </h2>
            </div>
            <button
              aria-label={t("close")}
              onClick={() => dialogRef.current?.close()}
              className="border-border hover:bg-surface-hover focus-visible:outline-primary size-10 shrink-0 cursor-pointer rounded-lg border text-2xl focus-visible:outline-2"
            >
              ×
            </button>
          </div>

          <div className="border-border my-5 grid gap-3 border-y py-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <div
              role="group"
              aria-label={t("seasons")}
              className="border-border flex gap-1 overflow-auto sm:block sm:h-[min(45dvh,22rem)] sm:border-r sm:pr-3"
            >
              {seasons.map((s) => (
                <button
                  key={s.id}
                  aria-pressed={s.season_number === season}
                  onClick={() => setSeason(s.season_number)}
                  className={clsx(
                    "focus-visible:outline-primary flex shrink-0 cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 whitespace-nowrap outline-offset-[-2px] focus-visible:outline-2 sm:w-full",
                    s.season_number === season
                      ? "text-primary bg-primary/10"
                      : "hover:bg-surface-hover",
                  )}
                >
                  {s.season_number === 0
                    ? t("specials")
                    : t("season") + " " + s.season_number}
                  <span className="text-muted hidden text-sm sm:block">
                    {s.episode_count}
                  </span>
                </button>
              ))}
            </div>
            <div
              key={season}
              role="group"
              aria-label={t("episodes")}
              className="h-[min(45dvh,22rem)] overflow-y-auto sm:pr-2"
            >
              {renderEpisodes()}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-muted text-sm">
              {t("selected")}{" "}
              <span className="text-foreground ml-1 font-medium whitespace-nowrap">
                S{draft.season} E{draft.number}
              </span>
            </p>
            <button
              disabled={!canSelect}
              onClick={() => {
                onSelect(draft);
                dialogRef.current?.close();
              }}
              className="bg-primary hover:enabled:bg-primary-hover text-on-primary focus-visible:outline-primary cursor-pointer rounded-lg px-4 py-2.5 font-semibold outline-offset-3 focus-visible:outline-2 disabled:cursor-default disabled:opacity-50"
            >
              {t("select")}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export default EpisodePicker;
