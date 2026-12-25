import { useState } from "react";
import type { PersonDetails } from "../../types/person";
import { formatDate } from "../../utils/format";
import UserIcon from "../Icons/UserIcon";
import ImdbLogo from "../Icons/ImdbLogo";
import RedirectIcon from "../Icons/RedirectIcon";

const professions: Record<string, string> = {
  Acting: "Actor",
  Directing: "Director",
  Writing: "Writer",
  Production: "Producer",
  Editing: "Editor",
};

function PersonHeading({ person }: { person: PersonDetails }) {
  const [expanded, setExpanded] = useState(false);
  const department = person.known_for_department;
  const biography = person.biography.trim();
  const shorten = biography.length > 360;
  const preview = biography.slice(0, 360).replace(/\s+\S*$/, "");

  return (
    <section className="my-12 flex flex-col items-center gap-8 md:flex-row md:items-start lg:gap-14">
      <div className="bg-surface text-muted grid aspect-2/3 w-48 shrink-0 place-items-center overflow-hidden rounded-xl lg:w-1/5 lg:max-w-64">
        {person.profile_path ? (
          <img
            className="size-full object-cover"
            src={`https://image.tmdb.org/t/p/w500${person.profile_path}`}
            alt={person.name}
          />
        ) : (
          <UserIcon />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-primary text-sm font-semibold tracking-widest uppercase">
          {professions[department] ?? department}
        </p>
        <h1 className="font-barlow mt-2 text-6xl font-bold tracking-tight wrap-anywhere uppercase lg:text-8xl">
          {person.name}
        </h1>
        {biography && (
          <p className="mt-5 max-w-3xl text-lg leading-7 font-light whitespace-pre-line">
            {shorten && !expanded ? preview + "…" : biography}
            {shorten && (
              <button
                className="text-primary hover:text-primary-hover ml-2 cursor-pointer text-base font-medium"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-6 lg:gap-10">
          {person.birthday && (
            <div>
              <p className="text-muted mb-1 text-sm">Born</p>
              {formatDate(person.birthday)}
            </div>
          )}
          {person.deathday && (
            <div>
              <p className="text-muted mb-1 text-sm">Died</p>
              {formatDate(person.deathday)}
            </div>
          )}
          {person.place_of_birth && (
            <div>
              <p className="text-muted mb-1 text-sm">Birthplace</p>
              {person.place_of_birth}
            </div>
          )}
          {person.imdb_id && (
            <a
              href={`https://www.imdb.com/name/${person.imdb_id}/`}
              aria-label="View on IMDb"
              title="View on IMDb"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:bg-surface border-border hover:border-border-hover active:bg-surface-hover active:border-border-active outline-primary flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-5 py-2.5 outline-offset-3 focus-visible:outline-2"
            >
              <ImdbLogo />
              <RedirectIcon />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export default PersonHeading;
