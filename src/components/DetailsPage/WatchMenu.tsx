import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import type { MediaType } from "../../types/media";
import { getWatchUrl } from "../../utils/watch";
import ArrowIcon from "../Icons/ArrowIcon";
import CheckIcon from "../Icons/CheckIcon";
import PlayIcon from "../Icons/PlayIcon";

interface WatchMenuProps {
  id: number;
  mediaType: MediaType;
}

const servers = [1, 2, 3];
const extraServers = [4, 5, 6, 7, 8];
const storageKey = "movie-browser:watch-server";

function getPreferredServer() {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (servers.includes(saved) || extraServers.includes(saved)) return saved;
  } catch {
    // Storage can be disabled in the browser.
  }
  return 1;
}

function WatchMenu({ id, mediaType }: WatchMenuProps) {
  const [server, setServer] = useState(getPreferredServer);
  const [isOpen, setIsOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      )
        setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isOpen]);

  function selectServer(number: number) {
    setServer(number);
    setIsOpen(false);
    toggleRef.current?.focus();
    try {
      localStorage.setItem(storageKey, String(number));
    } catch {
      // The current selection still works without storage.
    }
  }

  function serverButton(number: number) {
    const selected = server === number;
    const compact = extraServers.includes(number);

    return (
      <button
        key={number}
        aria-label={`Server ${number}`}
        aria-pressed={selected}
        onClick={() => selectServer(number)}
        className={clsx(
          "outline-primary flex h-10 cursor-pointer items-center gap-2 rounded-lg border focus-visible:outline-2",
          compact ? "justify-center" : "w-full px-3",
          selected
            ? "border-primary/30 bg-primary/10 text-primary font-medium"
            : "hover:bg-surface-hover border-transparent",
          compact && !selected && "bg-surface",
        )}
      >
        {compact ? number : `Server ${number}`}
        {number === 1 && (
          <span className="text-muted rounded bg-white/5 px-1.5 py-0.5 text-xs">
            Default
          </span>
        )}
        {selected && !compact && (
          <span className="ml-auto text-xs">
            <CheckIcon />
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="text-on-primary relative flex min-h-13">
      <a
        href={getWatchUrl(mediaType, id, server)}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-primary hover:bg-primary-hover active:bg-primary-active outline-primary flex items-center gap-2 rounded-l-lg px-5 font-semibold outline-offset-3 focus-visible:outline-2"
      >
        <PlayIcon />
        Watch
        {mediaType === "tv" && (
          <span className="text-sm opacity-75">S1 E1</span>
        )}
      </a>
      <div
        ref={menuRef}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setIsOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsOpen(false);
            toggleRef.current?.focus();
          }
        }}
      >
        <button
          ref={toggleRef}
          aria-expanded={isOpen}
          onClick={() => {
            setShowMore(extraServers.includes(server));
            setIsOpen(!isOpen);
          }}
          className="bg-primary hover:bg-primary-hover active:bg-primary-active outline-primary flex h-full cursor-pointer items-center gap-1 rounded-r-lg border-l border-black/25 px-3 text-sm font-semibold outline-offset-3 focus-visible:outline-2"
        >
          Server {server}
          <ArrowIcon direction={isOpen ? "up" : "down"} />
        </button>
        {isOpen && (
          <div className="bg-surface-elevated text-foreground border-border absolute top-full left-0 z-30 mt-2 w-72 rounded-xl border p-2 shadow-xl shadow-black/40">
            <div className="flex items-center justify-between px-2 pt-1 pb-3">
              <span className="text-sm font-semibold">Choose a server</span>
              <span className="text-muted text-xs">Opens a new tab ↗</span>
            </div>
            {servers.map(serverButton)}
            <button
              aria-expanded={showMore}
              onClick={() => setShowMore(!showMore)}
              className="border-border text-muted hover:text-foreground outline-primary mt-1 flex h-10 w-full cursor-pointer items-center justify-center border-t text-sm focus-visible:outline-2"
            >
              {showMore ? "Fewer servers −" : "More servers +5"}
            </button>
            {showMore && (
              <div className="mt-1 grid grid-cols-5 gap-1.5">
                {extraServers.map(serverButton)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default WatchMenu;
