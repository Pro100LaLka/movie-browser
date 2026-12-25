import { Link } from "react-router";

interface BreadcrumbsProps {
  title: string;
  isTv?: boolean;
}

function Breadcrumbs({ title, isTv }: BreadcrumbsProps) {
  return (
    <div className="text-muted flex gap-2 text-sm">
      {isTv ? <Link to="/tv">TV Shows</Link> : <Link to="/movies">Movies</Link>}
      <span>/</span>
      <span className="text-foreground">{title}</span>
    </div>
  );
}

export default Breadcrumbs;
