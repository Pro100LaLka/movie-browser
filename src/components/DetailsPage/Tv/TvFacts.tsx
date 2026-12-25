import type { TvDetails } from "../../../types/tv";

const countries = new Intl.DisplayNames(["en"], { type: "region" });
const languages = new Intl.DisplayNames(["en"], { type: "language" });

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function episodeLength(show: TvDetails) {
  const lengths = show.episode_run_time.filter((minutes) => minutes > 0);
  if (!lengths.length) {
    const runtime = show.last_episode_to_air?.runtime;
    return runtime ? `${runtime} min` : "—";
  }
  const min = Math.min(...lengths);
  const max = Math.max(...lengths);
  return min === max ? `${min} min` : `${min}–${max} min`;
}

function Fact({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-muted text-sm font-normal">{label}</dt>
      <dd className="mt-1">{value === "" ? "—" : value}</dd>
    </div>
  );
}

function TvFacts({ show }: { show: TvDetails }) {
  const production = show.production_companies
    .map((company) => company.name)
    .join(", ");
  const next = show.next_episode_to_air;
  const episode = next?.air_date ? next : show.last_episode_to_air;
  const date = formatDate(episode?.air_date || show.last_air_date);
  const episodeInfo = episode
    ? `S${episode.season_number} E${episode.episode_number} · ${date}`
    : date;

  return (
    <div className="text-foreground mt-8">
      <section className="bg-surface border-border rounded-xl border p-5">
        <h2 className="text-primary text-sm font-semibold tracking-widest uppercase">
          Series overview
        </h2>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-xl font-semibold">
          <Fact label="Seasons" value={show.number_of_seasons} />
          <Fact label="Episodes" value={show.number_of_episodes} />
          <Fact label="Episode length" value={episodeLength(show)} />
        </dl>
        <dl className="border-border mt-4 grid gap-3 border-t pt-4 sm:grid-cols-3">
          <Fact label="Premiere" value={formatDate(show.first_air_date)} />
          <div className="text-primary">
            <Fact label="Status" value={show.status} />
          </div>
          <Fact
            label={next?.air_date ? "Next episode" : "Latest episode"}
            value={episodeInfo}
          />
        </dl>
      </section>

      <section className="mt-6">
        <h2 className="text-primary text-sm font-semibold tracking-widest uppercase">
          Production
        </h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2">
          <Fact
            label="Created by"
            value={show.created_by.map((person) => person.name).join(", ")}
          />
          <div className="min-w-0">
            <dt className="text-muted text-sm">Production</dt>
            <dd className="mt-1 truncate" title={production}>
              {production || "—"}
            </dd>
          </div>
          <Fact
            label="Country"
            value={show.origin_country
              .map((code) => countries.of(code))
              .join(", ")}
          />
          <Fact
            label="Original language"
            value={
              show.original_language
                ? (languages.of(show.original_language) ??
                  show.original_language)
                : ""
            }
          />
        </dl>
      </section>
    </div>
  );
}

export default TvFacts;
