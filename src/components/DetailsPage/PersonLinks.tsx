import { Fragment } from "react";
import { Link } from "react-router";

interface PersonLinksProps {
  people: Array<{ id: number; name: string }>;
}

function PersonLinks({ people }: PersonLinksProps) {
  if (!people.length) return "—";

  return people.map((person, index) => (
    <Fragment key={person.id}>
      {index > 0 && ", "}
      <Link
        to={`/person/${person.id}`}
        className="decoration-primary/60 hover:text-primary focus-visible:outline-primary rounded-sm underline underline-offset-4 outline-offset-2 transition-colors"
      >
        {person.name}
      </Link>
    </Fragment>
  ));
}

export default PersonLinks;
