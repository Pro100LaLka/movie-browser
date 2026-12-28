import { useTranslation } from "react-i18next";
import SearchIcon from "../Icons/SearchIcon";
import { useRef, useState } from "react";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import { MIN_SEARCH_LENGTH } from "../../constants/media";
import useSearchQuery from "../../hooks/useSearchQuery";
import SearchSuggestionsList from "./SearchSuggestionsList";
import { useNavigate, useSearchParams } from "react-router";

function Search() {
  const { t } = useTranslation();

  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const debouncedQuery = useDebouncedValue(query.trim());

  const [focused, setFocused] = useState<boolean>(false);

  const showSuggestions = focused && debouncedQuery.length >= MIN_SEARCH_LENGTH;
  const searchQuery = useSearchQuery(debouncedQuery, "multi", showSuggestions);

  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    handleSearch();
  }

  function handleSearch() {
    searchRef.current?.blur();
    navigate(`/search?${new URLSearchParams({ q: query.trim() })}`);
  }

  return (
    <div
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className="relative"
    >
      <label className="bg-background/80 text-foreground border-border has-focus:outline-primary flex w-80 cursor-text items-center gap-4 rounded-lg border px-4 py-2.5 has-focus:outline-2 lg:w-100">
        <SearchIcon />
        <form className="flex-1" onSubmit={handleSubmit}>
          <input
            className="placeholder:text-muted w-full focus:outline-none"
            placeholder={t("searchPlaceholder")}
            type="text"
            name="search-bar"
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </form>
      </label>
      {showSuggestions && (
        <SearchSuggestionsList
          query={debouncedQuery}
          isPending={searchQuery.isPending}
          isError={searchQuery.isLoadingError}
          results={searchQuery.data}
          setFocused={setFocused}
          refetch={searchQuery.refetch}
          onSearch={handleSearch}
        />
      )}
    </div>
  );
}

export default Search;
