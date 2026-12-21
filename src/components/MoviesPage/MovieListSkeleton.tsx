interface MovieListSkeletonProps {
  rows?: number;
}

function MovieListSkeleton({ rows = 1 }: MovieListSkeletonProps) {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading movies...</span>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          aria-hidden="true"
          className="grid auto-rows-0 grid-cols-[repeat(auto-fill,minmax(200px,1fr))] grid-rows-[auto] gap-x-6"
        >
          {Array.from({ length: 20 }, (_, index) => (
            <div key={index} className="overflow-hidden">
              <div className="skeleton aspect-2/3 rounded-lg" />
              <div className="skeleton mt-3 h-4 w-4/5 rounded" />
              <div className="skeleton mt-4 h-4 w-2/5 rounded" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default MovieListSkeleton;
