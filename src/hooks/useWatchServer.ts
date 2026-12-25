import { useState } from "react";

const storageKey = "movie-browser:watch-server";

function getPreferredServer() {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (Number.isInteger(saved) && saved >= 1 && saved <= 8) return saved;
  } catch {
    // Storage can be disabled in the browser.
  }
  return 1;
}

export default function useWatchServer() {
  const [server, setServer] = useState(getPreferredServer);

  function selectServer(number: number) {
    setServer(number);
    try {
      localStorage.setItem(storageKey, String(number));
    } catch {
      // Both menus still share the selection without storage.
    }
  }

  return { server, selectServer };
}
