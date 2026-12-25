const storageKey = "movie-browser:omdb-requests";
let memory = { day: "", count: 0 };
let storageAvailable = true;

function getRequestCount(today: string): number {
  if (!storageAvailable) return memory.day === today ? memory.count : 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      saved?.day === today &&
      Number.isSafeInteger(saved.count) &&
      saved.count >= 0
    )
      return saved.count;
    return 0;
  } catch {
    return memory.day === today ? memory.count : 0;
  }
}

export function countOmdbRequest() {
  const day = new Date().toDateString();
  memory = { day, count: getRequestCount(day) + 1 };
  try {
    localStorage.setItem(storageKey, JSON.stringify(memory));
  } catch {
    storageAvailable = false;
  }
  console.info(`[OMDb] Requests today in this browser: ${memory.count}`);
}
