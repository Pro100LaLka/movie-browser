import { Link } from "react-router";
import type { SearchPerson } from "../../types/media";
import { formatProfession } from "../../utils/format";
import UserIcon from "../Icons/UserIcon";

function PersonCard({ person }: { person: SearchPerson }) {
  return (
    <Link
      to={`/person/${person.id}`}
      className="group focus-visible:outline-primary block rounded-lg outline-offset-4 transition-transform duration-300 hover:-translate-y-px"
    >
      <div className="bg-surface text-border-hover group-hover:outline-primary grid aspect-2/3 place-items-center overflow-hidden rounded-lg outline-2 outline-transparent transition-colors duration-300">
        {person.profile_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w300${person.profile_path}`}
            alt=""
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <UserIcon />
        )}
      </div>
      <h3
        title={person.name}
        className="text-foreground group-hover:text-primary-hover mt-2.5 truncate text-[17px] leading-6.5 font-semibold transition-colors duration-300"
      >
        {person.name}
      </h3>
      <p className="text-muted text-sm">
        {formatProfession(person.known_for_department)}
      </p>
    </Link>
  );
}

export default PersonCard;
