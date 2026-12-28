import { useTranslation } from "react-i18next";
import { useState } from "react";
import clsx from "clsx";
import type { FilmographyEntry } from "../../types/person";
import SelectField from "../BrowsePage/SelectField";
import MediaCard from "../Shared/MediaCard";
import StatusMessage from "../Shared/StatusMessage";
import EmptySearchIcon from "../Icons/EmptySearchIcon";

function Filmography({ entries }: { entries: FilmographyEntry[] }) {
  const { t } = useTranslation();

  const tabs = [
    { type: "all", label: t("all") },
    { type: "movie", label: t("movies") },
    { type: "tv", label: t("shows") },
  ];
  const [type, setType] = useState("all");
  const [department, setDepartment] = useState("all");
  const [sort, setSort] = useState("votes");

  const departments = new Set(
    entries.flatMap((entry) => entry.roles.map((role) => role.department)),
  );
  const visible = entries.filter((entry) => {
    if (type !== "all" && entry.media.media_type !== type) return false;
    return (
      department === "all" ||
      entry.roles.some((role) => role.department === department)
    );
  });

  // Entries already come sorted by vote count. Keep undated titles last in both date orders.
  if (sort !== "votes") {
    visible.sort((a, b) => {
      if (!a.date || !b.date) return Number(!!b.date) - Number(!!a.date);
      return sort === "newest"
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date);
    });
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center gap-5">
        <h2 className="text-3xl font-semibold">
          {t("filmography")}{" "}
          <span
            className="text-muted ml-1 text-xl font-normal"
            aria-live="polite"
          >
            {visible.length}
          </span>
        </h2>
        {entries.length > 0 && (
          <>
            <div
              className="bg-surface border-border flex rounded-xl border p-1"
              role="group"
              aria-label={t("mediaType")}
            >
              {tabs.map((tab) => (
                <button
                  key={tab.type}
                  aria-pressed={type === tab.type}
                  onClick={() => setType(tab.type)}
                  className={clsx(
                    "cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium",
                    type === tab.type
                      ? "bg-primary text-on-primary"
                      : "text-muted hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 lg:ml-auto">
              <SelectField
                id="role"
                label={t("role")}
                value={department}
                onChange={setDepartment}
              >
                <option value="all">{t("roles")}</option>
                {Array.from(departments)
                  .sort()
                  .map((role) => (
                    <option key={role} value={role}>
                      {t("job." + role, { defaultValue: role })}
                    </option>
                  ))}
              </SelectField>
              <SelectField
                id="sort"
                label={t("sortBy")}
                value={sort}
                onChange={setSort}
              >
                <option value="votes">{t("mostVotes")}</option>
                <option value="newest">{t("newest")}</option>
                <option value="oldest">{t("oldest")}</option>
              </SelectField>
            </div>
          </>
        )}
      </div>
      {!entries.length ? (
        <p className="text-muted">{t("noFilmography")}</p>
      ) : !visible.length ? (
        <StatusMessage
          icon={<EmptySearchIcon />}
          message={t("noMatching")}
          recommendation={t("changeRole")}
          buttonMessage={t("clearFilters")}
          buttonAction={() => {
            setType("all");
            setDepartment("all");
          }}
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6">
          {visible.map(({ media, roles }) => {
            const names = roles
              .filter(
                (role) =>
                  department === "all" || role.department === department,
              )
              .map((role) =>
                role.department === "Acting" && role.name !== "Acting"
                  ? role.name
                  : t("job." + role.name, { defaultValue: role.name }),
              )
              .join(", ");
            return (
              <li key={media.media_type + "-" + media.id}>
                <MediaCard media={media} />
                <p
                  title={names}
                  className="text-muted mt-1 truncate pl-11 text-sm"
                >
                  {names}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default Filmography;
