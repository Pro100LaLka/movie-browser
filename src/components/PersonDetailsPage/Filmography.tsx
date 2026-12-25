import { useState } from "react";
import clsx from "clsx";
import type { FilmographyEntry } from "../../types/person";
import SelectField from "../BrowsePage/SelectField";
import MediaCard from "../Shared/MediaCard";
import StatusMessage from "../Shared/StatusMessage";
import EmptySearchIcon from "../Icons/EmptySearchIcon";

const tabs = [
  { type: "all", label: "All" },
  { type: "movie", label: "Movies" },
  { type: "tv", label: "TV Shows" },
];

function Filmography({ entries }: { entries: FilmographyEntry[] }) {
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
          Filmography{" "}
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
              aria-label="Media type"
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
                label="Role"
                value={department}
                onChange={setDepartment}
              >
                <option value="all">All roles</option>
                {Array.from(departments)
                  .sort()
                  .map((role) => (
                    <option key={role}>{role}</option>
                  ))}
              </SelectField>
              <SelectField
                id="sort"
                label="Sort by"
                value={sort}
                onChange={setSort}
              >
                <option value="votes">Most votes</option>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </SelectField>
            </div>
          </>
        )}
      </div>
      {!entries.length ? (
        <p className="text-muted">No filmography available.</p>
      ) : !visible.length ? (
        <StatusMessage
          icon={<EmptySearchIcon />}
          message="No matching titles"
          recommendation="Try a different role or media type."
          buttonMessage="Clear filters"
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
              .map((role) => role.name)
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
