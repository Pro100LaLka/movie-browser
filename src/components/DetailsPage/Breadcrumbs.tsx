import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { MediaType } from "../../types/media";

interface BreadcrumbsProps {
  title: string;
  mediaType: MediaType;
}

function Breadcrumbs({ title, mediaType }: BreadcrumbsProps) {
  const { t } = useTranslation();

  return (
    <div className="text-muted flex gap-2 text-sm">
      {mediaType === "tv" ? (
        <Link to="/tv">{t("shows")}</Link>
      ) : (
        <Link to="/movies">{t("movies")}</Link>
      )}
      <span>/</span>
      <span className="text-foreground">{title}</span>
    </div>
  );
}

export default Breadcrumbs;
