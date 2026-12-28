import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import clsx from "clsx";
import {
  defaultOptions,
  fetchRowPage,
  type Category,
  type DiscoverItem,
} from "../../api/discover";
import { formatProfession } from "../../utils/format";
import ArrowIcon from "../Icons/ArrowIcon";
import MediaCard from "../Shared/MediaCard";

type DiscoverRowProps = {
  id: string;
  today: string;
  title: string;
  hint: string;
  tooltip?: string;
  layout?: "ranked" | "portrait" | "landscape" | "people";
  caption?: "votes" | "release";
} & (
  | { category: Category; load?: never }
  | { category?: never; load: (language: string) => Promise<DiscoverItem[]> }
);

function DiscoverRow({
  id,
  category,
  today,
  title,
  hint,
  tooltip,
  layout = "portrait",
  caption,
  load,
}: DiscoverRowProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const rail = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(layout === "ranked");
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  const { data, isLoadingError, isPending, refetch } = useQuery({
    queryKey: category
      ? ["preview", language, defaultOptions(category, today)]
      : ["discover", id, today, language],
    queryFn: async () =>
      category
        ? fetchRowPage(language, defaultOptions(category, today))
        : load(language),
    select: (page) => (Array.isArray(page) ? page : page.results),
    enabled,
    networkMode: "always",
    staleTime: 60 * 60 * 1000,
  });

  useEffect(() => {
    if (enabled || !rail.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setEnabled(true);
      },
      { rootMargin: "400px" },
    );
    observer.observe(rail.current);
    return () => observer.disconnect();
  }, [enabled]);

  function updateArrows() {
    const row = rail.current;
    if (!row) return;
    setAtStart(row.scrollLeft <= 1);
    setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }

  useEffect(() => {
    if (!rail.current) return;
    const observer = new ResizeObserver(updateArrows);
    observer.observe(rail.current);
    return () => observer.disconnect();
  }, [data]);

  function scroll(direction: number) {
    const row = rail.current;
    if (row) row.scrollBy({ left: direction * row.clientWidth });
  }

  return (
    <section className="min-w-0" aria-labelledby={id}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4">
          <h2 id={id} className="text-3xl font-semibold tracking-tight">
            {title}
          </h2>
          <span
            title={tooltip}
            className={clsx("text-muted text-sm", tooltip && "cursor-help")}
          >
            {hint}
          </span>
        </div>
        {category && (
          <Link
            to={"/discover/" + category}
            aria-label={t("seeAll") + " · " + title}
            className="bg-surface hover:bg-primary hover:text-on-primary focus-visible:outline-primary flex shrink-0 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium outline-offset-4 transition-colors"
          >
            {t("seeAll")}
            <ArrowIcon direction="right" />
          </Link>
        )}
      </div>
      <div className="discover-track relative">
        {!!data?.length && (
          <>
            <button
              className="discover-arrow -left-6"
              aria-label={t("scrollLeft", { title })}
              disabled={atStart}
              onClick={() => scroll(-1)}
            >
              <ArrowIcon direction="left" />
            </button>
            <button
              className="discover-arrow -right-6"
              aria-label={t("scrollRight", { title })}
              disabled={atEnd}
              onClick={() => scroll(1)}
            >
              <ArrowIcon direction="right" />
            </button>
          </>
        )}
        <div
          ref={rail}
          onScroll={updateArrows}
          data-layout={layout}
          aria-busy={isPending}
          className="discover-row -mx-1 grid snap-x snap-mandatory scroll-px-1 [scrollbar-width:none] grid-flow-col gap-6 overflow-x-auto p-1 motion-safe:scroll-smooth"
        >
          {isPending &&
            Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                className={clsx("pb-14", layout === "ranked" && "pl-[24%]")}
              >
                <div
                  className={clsx(
                    "skeleton rounded-lg",
                    layout === "landscape"
                      ? "aspect-video"
                      : layout === "people"
                        ? "aspect-square rounded-full"
                        : "aspect-2/3",
                  )}
                />
              </div>
            ))}
          {data?.map((item, i) => {
            if ("profile_path" in item)
              return (
                <Link
                  key={item.id}
                  to={"/person/" + item.id}
                  className="hover:bg-surface hover:text-primary snap-start rounded-xl p-2 text-center transition-colors"
                >
                  <div className="bg-surface-elevated aspect-square overflow-hidden rounded-full">
                    {item.profile_path && (
                      <img
                        loading="lazy"
                        className="size-full object-cover object-[50%_30%]"
                        src={`https://image.tmdb.org/t/p/w185${item.profile_path}`}
                        alt=""
                      />
                    )}
                  </div>
                  <h3 className="mt-3 truncate font-semibold">{item.name}</h3>
                  <p className="text-muted text-sm">
                    {formatProfession(item.known_for_department)}
                  </p>
                </Link>
              );
            return (
              <div
                key={("title" in item ? "movie" : "tv") + item.id}
                className={clsx(
                  "relative min-w-0 snap-start",
                  layout === "ranked" && "pl-[24%]",
                )}
              >
                {layout === "ranked" && (
                  <span className="discover-rank">{i + 1}</span>
                )}
                <MediaCard
                  media={item}
                  landscape={layout === "landscape"}
                  caption={caption}
                />
              </div>
            );
          })}
        </div>
      </div>
      {!isPending && !data?.length && (
        <div className="text-muted bg-surface flex items-center justify-center gap-4 rounded-lg py-10">
          {isLoadingError ? t("rowError") : t("rowEmpty")}
          <button
            onClick={() => refetch()}
            className="text-primary hover:text-primary-hover cursor-pointer"
          >
            {t("retry")}
          </button>
        </div>
      )}
    </section>
  );
}

export default DiscoverRow;
