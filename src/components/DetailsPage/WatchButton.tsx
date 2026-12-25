import { useId, useRef, useState } from "react";
import logo from "../../assets/untitled.svg";
import type { EpisodeSelection } from "../../types/tv";
import PlayIcon from "../Icons/PlayIcon";
import RedirectIcon from "../Icons/RedirectIcon";

interface WatchButtonProps {
  url: string;
  episode?: EpisodeSelection;
}

const storageKey = "movie-browser:skip-watch-warning";

function WatchButton({ url, episode }: WatchButtonProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [remember, setRemember] = useState(false);

  function openPlayer() {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleWatch() {
    try {
      if (localStorage.getItem(storageKey) === "true") {
        openPlayer();
        return;
      }
    } catch {
      // Show the warning when browser storage is unavailable.
    }
    dialogRef.current?.showModal();
  }

  function handleContinue() {
    if (remember) {
      try {
        localStorage.setItem(storageKey, "true");
      } catch {
        // The player can still open without saving the preference.
      }
    }
    dialogRef.current?.close();
    openPlayer();
  }

  return (
    <>
      <button
        onClick={handleWatch}
        className="bg-primary hover:bg-primary-hover active:bg-primary-active outline-primary flex cursor-pointer items-center gap-2 rounded-l-lg px-5 font-semibold outline-offset-3 focus-visible:outline-2"
      >
        <PlayIcon />
        Watch
        {episode && (
          <span className="text-sm opacity-75">
            S{episode.season} E{episode.number}
          </span>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-domain ${id}-info`}
        onClose={() => setRemember(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="bg-surface text-foreground border-border fixed m-auto max-h-[calc(100dvh-2rem)] w-120 max-w-[calc(100vw-2rem)] rounded-2xl border text-center shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="from-primary/5 bg-linear-to-b to-transparent to-55% p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="text-muted mt-1 flex items-center justify-center gap-2"
          >
            <img className="size-11" src={logo} alt="" />
            <span className="border-border-hover w-6 border-t border-dashed" />
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12h17m-6-6 6 6-6 6" />
            </svg>
            <span className="border-border-hover w-6 border-t border-dashed" />
            <div className="bg-primary/10 border-primary/25 text-primary grid size-11 place-items-center rounded-xl border">
              <svg
                className="size-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <circle cx="12" cy="12" r="9.5" />
                <ellipse cx="12" cy="12" rx="4" ry="9.5" />
                <path d="M3 9h18M3 15h18" />
              </svg>
            </div>
          </div>
          <h2
            id={`${id}-title`}
            className="mt-6 text-2xl font-semibold tracking-tight"
          >
            Continue to another site?
          </h2>
          <p
            id={`${id}-domain`}
            className="text-primary mt-2 text-lg font-semibold wrap-anywhere"
          >
            {new URL(url).hostname}
          </p>
          <p
            id={`${id}-info`}
            className="mt-4 text-[15px] leading-relaxed text-white/80"
          >
            This player opens in a new tab. Untitled doesn’t operate the site or
            control its content, ads, or privacy practices.
          </p>
          <p className="text-muted mt-3 text-sm">
            Avoid unexpected downloads and requests for personal information.
          </p>
          <label className="mx-auto mt-6 flex w-fit cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="accent-primary size-4 cursor-pointer"
            />
            Don’t ask again in this browser
          </label>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              onClick={() => dialogRef.current?.close()}
              className="border-border-hover hover:bg-surface-hover outline-primary h-12 cursor-pointer rounded-lg border font-semibold outline-offset-2 focus-visible:outline-2"
            >
              Go back
            </button>
            <button
              onClick={handleContinue}
              className="bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active outline-primary flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold outline-offset-2 focus-visible:outline-2"
            >
              Continue <RedirectIcon />
            </button>
          </div>
          <button
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="text-muted hover:text-foreground hover:bg-surface-hover outline-primary absolute top-3 right-3 grid size-8 cursor-pointer place-items-center rounded-lg text-xl focus-visible:outline-2"
          >
            ×
          </button>
        </div>
      </dialog>
    </>
  );
}

export default WatchButton;
