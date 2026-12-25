import { Link } from "react-router";
import type { MediaType } from "../../types/media";

interface BreadcrumbsProps {
  title: string;
  mediaType: MediaType;
}

function Breadcrumbs({ title, mediaType }: BreadcrumbsProps) {
  return (
    <div className="text-muted flex gap-2 text-sm">
      {mediaType === "tv" ? (
        <Link to="/tv">TV Shows</Link>
      ) : (
        <Link to="/movies">Movies</Link>
      )}
      <span>/</span>
      <span className="text-foreground">{title}</span>
    </div>
  );
}

export default Breadcrumbs;
