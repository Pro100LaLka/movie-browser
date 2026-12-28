import { useTranslation } from "react-i18next";
import {
  useEffect,
  useRef,
  useState,
  type Touch,
  type TouchEvent,
  type KeyboardEvent,
} from "react";
import ArrowIcon from "../Icons/ArrowIcon";

interface PosterProps {
  title: string;
  path?: string;
  index: number;
  posters: string[];
  select: (index: number) => void;
}

const arrow =
  "absolute top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/70 text-xl text-white hover:bg-black/90 focus-visible:outline-primary";

function Poster({ title, path, index, posters, select }: PosterProps) {
  const { t } = useTranslation();

  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const touchStart = useRef<Touch | null>(null);
  const count = posters.length;
  const previous = posters[index - 1] ?? posters[count - 1];
  const next = posters[index + 1] ?? posters[0];

  useEffect(() => {
    if (count < 2) return;
    const size = expanded ? "original" : "w500";
    // With only two posters, both arrows lead to the same image.
    for (const neighbor of new Set([previous, next])) {
      if (!neighbor) continue;
      const image = new Image();
      image.fetchPriority = "low";
      image.src = `https://image.tmdb.org/t/p/${size}${neighbor}`;
    }
  }, [count, previous, next, expanded]);

  if (!path) return null;

  function move(step: number) {
    select((index + step + count) % count);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (count < 2) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    const end = event.changedTouches[0];
    if (!start || !end || count < 2) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      event.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
  }

  const navigation = count > 1 && (
    <>
      <button
        className={`${arrow} left-2`}
        aria-label={t("prevPoster")}
        onClick={() => move(-1)}
      >
        <ArrowIcon direction="left" />
      </button>
      <button
        className={`${arrow} right-2`}
        aria-label={t("nextPoster")}
        onClick={() => move(1)}
      >
        <ArrowIcon direction="right" />
      </button>
      <span
        aria-live="polite"
        className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-sm text-white tabular-nums"
      >
        {index + 1} / {count}
      </span>
    </>
  );

  return (
    <div
      id="details-poster"
      className="group border-border/50 relative aspect-2/3 overflow-hidden rounded-2xl border"
      onKeyDown={onKeyDown}
      onTouchStart={(event) => {
        touchStart.current =
          event.touches.length === 1 ? (event.touches[0] ?? null) : null;
      }}
      onTouchEnd={onTouchEnd}
    >
      <button
        className="focus-visible:outline-primary size-full cursor-zoom-in touch-pan-y focus-visible:-outline-offset-2"
        aria-label={t("enlarge", { title })}
        onClick={() => {
          setExpanded(true);
          dialog.current?.showModal();
        }}
      >
        <img
          className="size-full object-cover"
          src={`https://image.tmdb.org/t/p/w500${path}`}
          alt=""
        />
      </button>
      <div className="group-focus-within:opacity-100 group-hover:opacity-100 motion-safe:transition-opacity [@media(hover:hover)]:opacity-0">
        {navigation}
      </div>
      <dialog
        ref={dialog}
        aria-label={t("posters", { title })}
        onClose={() => setExpanded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-transparent text-white backdrop:bg-black/90 backdrop:backdrop-blur-sm"
      >
        {expanded && (
          <>
            <img
              className="absolute inset-0 m-auto max-h-full max-w-full touch-pan-y"
              src={`https://image.tmdb.org/t/p/original${path}`}
              alt={t("poster", { title })}
            />
            {navigation}
            <button
              aria-label={t("closePoster")}
              className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-black/75 text-3xl hover:bg-black"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            {index > 0 && (
              <button
                className="absolute top-3 left-3 cursor-pointer rounded-full bg-black/75 px-4 py-2 text-sm hover:bg-black"
                onClick={() => select(0)}
              >
                {t("restore")}
              </button>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}

export default Poster;
