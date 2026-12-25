import type { Cast } from "../../types/media";
import type { TvCast } from "../../types/tv";
import HorizontalScroller from "../Shared/HorizontalScroller";
import UserIcon from "../Icons/UserIcon";
import CastSkeleton from "./CastSkeleton";

interface CastListProps {
  cast: Cast[] | TvCast[];
  isPending: boolean;
}

function CastList({ cast, isPending }: CastListProps) {
  return (
    <>
      <h2 className="text-foreground text-4xl font-medium">Cast</h2>
      {isPending ? (
        <CastSkeleton />
      ) : (
        <HorizontalScroller type="pill">
          <ul className="mt-6 flex gap-10 px-2">
            {cast.map((actor) => (
              <li
                className="flex w-40 shrink-0 flex-col items-center"
                key={actor.id}
              >
                <div className="text-border-hover bg-surface-hover ring-border-hover relative flex size-40 items-center justify-center overflow-hidden rounded-full ring ring-inset">
                  <UserIcon />
                  {actor.profile_path && (
                    <img
                      className="absolute inset-0 size-full object-cover"
                      src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                      alt=""
                    />
                  )}
                </div>
                <h3 className="text-foreground mt-3 text-center text-lg">
                  {actor.name}
                </h3>
                <p className="text-muted line-clamp-2 text-center text-balance">
                  {"roles" in actor
                    ? actor.roles
                        .map((role) => role.character)
                        .filter(Boolean)
                        .join(", ")
                    : actor.character}
                </p>
              </li>
            ))}
          </ul>
        </HorizontalScroller>
      )}
    </>
  );
}

export default CastList;
