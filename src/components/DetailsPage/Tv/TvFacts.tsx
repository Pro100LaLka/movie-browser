import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { ReactNode } from "react";
import type { TvDetails } from "../../../types/tv";
import PersonLinks from "../PersonLinks";
import { formatDate } from "../../../utils/format";

function episodeLength(t: TFunction, show: TvDetails) {
  const lengths = show.episode_run_time.filter((minutes) => minutes > 0);
  if (!lengths.length) {
    const runtime = show.last_episode_to_air?.runtime;
    return runtime ? `${runtime} ${t("min")}` : "—";
  }
  const min = Math.min(...lengths);
  const max = Math.max(...lengths);
  return min === max ? `${min} ${t("min")}` : `${min}–${max} ${t("min")}`;
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-muted text-sm font-normal">{label}</dt>
      <dd className="mt-1">{value === "" ? "—" : value}</dd>
    </div>
  );
}

function TvFacts({ show }: { show: TvDetails }) {
  const { t, i18n } = useTranslation();

  const countries = new Intl.DisplayNames([i18n.language], { type: "region" });
  const languages = new Intl.DisplayNames([i18n.language], {
    type: "language",
  });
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
          {t("series")}
        </h2>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-xl font-semibold">
          <Fact label={t("seasons")} value={show.number_of_seasons} />
          <Fact label={t("episodes")} value={show.number_of_episodes} />
          <Fact label={t("episodeLength")} value={episodeLength(t, show)} />
        </dl>
        <dl className="border-border mt-4 grid gap-3 border-t pt-4 sm:grid-cols-3">
          <Fact label={t("premiere")} value={formatDate(show.first_air_date)} />
          <div className="text-primary">
            <Fact
              label={t("status")}
              value={t("statusName." + show.status, {
                defaultValue: show.status,
              })}
            />
          </div>
          <Fact
            label={next?.air_date ? t("nextEpisode") : t("latestEpisode")}
            value={episodeInfo}
          />
        </dl>
      </section>

      <section className="mt-6">
        <h2 className="text-primary text-sm font-semibold tracking-widest uppercase">
          {t("production")}
        </h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-2">
          <Fact
            label={t("createdBy")}
            value={<PersonLinks people={show.created_by} />}
          />
          <div className="min-w-0">
            <dt className="text-muted text-sm">{t("productionLabel")}</dt>
            <dd className="mt-1 truncate" title={production}>
              {production || "—"}
            </dd>
          </div>
          <Fact
            label={t("country")}
            value={show.origin_country
              .map((code) => countries.of(code))
              .join(", ")}
          />
          <Fact
            label={t("originalLanguage")}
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
