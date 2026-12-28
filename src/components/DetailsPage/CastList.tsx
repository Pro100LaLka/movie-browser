import { useTranslation } from "react-i18next";
import { Link } from "react-router";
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
  const { t } = useTranslation();

  return (
    <>
      <h2 className="text-foreground text-4xl font-medium">{t("cast")}</h2>
      {isPending ? (
        <CastSkeleton />
      ) : (
        <div className="-mx-2 -mb-4">
          <HorizontalScroller type="pill">
            <ul className="flex gap-10 px-4 pt-6 pb-4">
              {cast.map((actor) => (
                <li className="w-40 shrink-0" key={actor.id}>
                  <Link
                    to={`/person/${actor.id}`}
                    className="group focus-visible:outline-primary relative isolate -m-3.5 flex flex-col items-center rounded-[20px] p-3.5 transition-transform duration-200 focus-visible:outline-2 motion-safe:hover:-translate-y-[5px] motion-safe:focus-visible:-translate-y-[5px]"
                  >
                    <span
                      aria-hidden="true"
                      className="border-border from-surface-hover to-surface absolute inset-0 -z-10 rounded-[inherit] border bg-linear-to-b opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                    <div className="text-border-hover bg-surface-hover relative flex size-40 items-center justify-center overflow-hidden rounded-full">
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
                  </Link>
                </li>
              ))}
            </ul>
          </HorizontalScroller>
        </div>
      )}
    </>
  );
}

export default CastList;
