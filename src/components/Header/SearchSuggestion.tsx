import { Link } from "react-router";
import type { SearchResult } from "../../types/media";
import { formatProfession } from "../../utils/format";
import UserIcon from "../Icons/UserIcon";

interface SearchSuggestionProps {
  result: SearchResult;
  setFocused: (isFocused: boolean) => void;
}

function SearchSuggestion({ result, setFocused }: SearchSuggestionProps) {
  const isPerson = result.media_type === "person";
  const path = result.media_type === "movie" ? "movies" : result.media_type;
  const image = isPerson ? result.profile_path : result.poster_path;

  return (
    <Link
      onClick={() => setFocused(false)}
      to={`/${path}/${result.id}`}
      className="hover:bg-surface-hover hover:border-l-primary line-clamp-2 flex items-center gap-4 rounded-md border-l-6 border-l-transparent px-3 py-1.5"
    >
      <div className="bg-surface-hover text-border-hover grid aspect-2/3 w-13 shrink-0 place-items-center overflow-hidden rounded-lg text-[6px]">
        {image ? (
          <img
            className="size-full object-cover"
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
            <span>Movie</span>
            <span>&middot;</span>
            <span>{result.release_date.slice(0, 4)}</span>
          </p>
        </div>
      )}
      {result.media_type === "tv" && (
        <div>
          <p className="text-foreground text-lg text-balance">{result.name}</p>
          <p className="text-muted flex gap-1.5">
            <span>TV show</span>
            <span>&middot;</span>
            <span>{result.first_air_date.slice(0, 4)}</span>
          </p>
        </div>
      )}
    </Link>
  );
}

export default SearchSuggestion;
