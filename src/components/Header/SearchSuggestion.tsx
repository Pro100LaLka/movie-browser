import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import clsx from "clsx";
import type { SearchResult } from "../../types/media";
import { formatProfession } from "../../utils/format";
import UserIcon from "../Icons/UserIcon";

interface SearchSuggestionProps {
  result: SearchResult;
  setFocused: (isFocused: boolean) => void;
}

function SearchSuggestion({ result, setFocused }: SearchSuggestionProps) {
  const { t } = useTranslation();

  const isPerson = result.media_type === "person";
  const path = result.media_type === "movie" ? "movies" : result.media_type;
  const image = isPerson ? result.profile_path : result.poster_path;

  return (
    <Link
      onClick={() => setFocused(false)}
      to={`/${path}/${result.id}`}
      className="hover:bg-surface-hover hover:border-l-primary flex min-h-19.5 items-center gap-4 rounded-md border-l-6 border-l-transparent px-3 py-1.5"
    >
      <div
        className={clsx(
          "bg-surface-hover text-border-hover grid w-13 shrink-0 place-items-center overflow-hidden text-[6px]",
          isPerson ? "aspect-square rounded-full" : "aspect-2/3 rounded-lg",
        )}
      >
        {image ? (
          <img
            className="size-full object-cover object-[center_32%]"
            src={`https://image.tmdb.org/t/p/w185${image}`}
            alt=""
          />
        ) : (
          isPerson && <UserIcon />
        )}
      </div>
      {isPerson && (
        <div>
          <p className="text-foreground text-lg text-balance">{result.name}</p>
          <p className="text-muted">
            {formatProfession(result.known_for_department)}
          </p>
        </div>
      )}
      {result.media_type === "movie" && (
        <div>
          <p className="text-foreground text-lg text-balance">{result.title}</p>
          <p className="text-muted flex gap-1.5">
            <span>{t("movie")}</span>
            <span>&middot;</span>
            <span>{result.release_date.slice(0, 4)}</span>
          </p>
        </div>
      )}
      {result.media_type === "tv" && (
        <div>
          <p className="text-foreground text-lg text-balance">{result.name}</p>
          <p className="text-muted flex gap-1.5">
            <span>{t("show")}</span>
            <span>&middot;</span>
            <span>{result.first_air_date.slice(0, 4)}</span>
          </p>
        </div>
      )}
    </Link>
  );
}

export default SearchSuggestion;
