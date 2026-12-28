import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { SearchPerson } from "../../types/media";
import { formatProfession } from "../../utils/format";
import UserIcon from "../Icons/UserIcon";

function PersonCard({ person }: { person: SearchPerson }) {
  const { t } = useTranslation();

  const knownFor = person.known_for
    ?.map((item) => (item.media_type === "movie" ? item.title : item.name))
    .filter(Boolean)
    .slice(0, 2)
    .join(" · ");

  return (
    <div className="flex h-full flex-col justify-center py-2.5">
      <Link
        to={`/person/${person.id}`}
        className="group focus-visible:outline-primary relative isolate -m-2.5 rounded-[20px] p-2.5 text-center transition-transform duration-200 focus-visible:outline-2 motion-safe:hover:-translate-y-[5px] motion-safe:focus-visible:-translate-y-[5px]"
      >
        <span
          aria-hidden="true"
          className="border-border from-surface-hover to-surface absolute inset-0 -z-10 rounded-[inherit] border bg-linear-to-b opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        />
        <div className="bg-surface text-border-hover mx-auto grid aspect-square w-[88%] place-items-center overflow-hidden rounded-full">
          {person.profile_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w300${person.profile_path}`}
              alt=""
              className="size-full object-cover object-[center_32%]"
            />
          ) : (
            <UserIcon />
          )}
        </div>
        <h3
          title={person.name}
          className="text-foreground mt-2.5 truncate text-[17px] leading-6.5 font-semibold"
        >
          {person.name}
        </h3>
        <p className="text-muted text-sm">
          {formatProfession(person.known_for_department)}
        </p>
        {knownFor && (
          <div className="mt-3">
            <p className="text-primary text-[11px] tracking-widest uppercase">
              {t("knownFor")}
            </p>
            <p
              title={knownFor}
              className="text-foreground/80 mt-1 line-clamp-2 text-[13px] text-balance"
            >
              {knownFor}
            </p>
          </div>
        )}
      </Link>
    </div>
  );
}

export default PersonCard;
