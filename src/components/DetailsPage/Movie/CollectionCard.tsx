import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { Collection } from "../../../types/media";
import ArrowIcon from "../../Icons/ArrowIcon";

interface CollectionCardProps {
  collection: Collection;
}

function CollectionCard({ collection }: CollectionCardProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/collections/${collection.id}`}
      className="group bg-surface border-border hover:border-primary focus-visible:outline-primary relative block overflow-hidden rounded-xl border outline-offset-4 transition-colors"
    >
      {collection.backdrop_path && (
        <>
          <img
            className="absolute inset-y-0 right-0 h-full w-2/3 object-cover select-none"
            src={`https://image.tmdb.org/t/p/w780${collection.backdrop_path}`}
            alt=""
          />
          <div className="from-surface via-surface/85 to-surface/50 absolute inset-0 bg-linear-to-r from-35%"></div>
        </>
      )}
      <div className="relative flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:gap-6 sm:px-6">
        {collection.poster_path && (
          <img
            className="border-border aspect-2/3 w-14 shrink-0 rounded-md border object-cover sm:w-18"
            src={`https://image.tmdb.org/t/p/w185${collection.poster_path}`}
            alt=""
          />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-muted text-sm tracking-wider uppercase">
            {t("collection")}
          </h2>
          <p className="text-foreground mt-1 text-lg font-semibold wrap-anywhere sm:text-2xl">
            {collection.name?.trim() || t("movieCollection")}
          </p>
        </div>
        <span className="text-foreground border-border-hover bg-surface/70 group-hover:bg-surface-hover/70 group-hover:text-primary flex w-full items-center justify-center gap-2 rounded-lg border-2 px-4 py-2 font-medium transition-colors sm:w-auto">
          {t("viewCollection")}
          <ArrowIcon direction="right" />
        </span>
      </div>
    </Link>
  );
}

export default CollectionCard;
