function SimilarSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading similar movies...</span>
      <ul
        aria-hidden="true"
        className="mt-6 -ml-2 flex gap-5 overflow-hidden mask-[linear-gradient(to_right,black_calc(100%-8rem),transparent_calc(100%-3rem))] px-2"
      >
        {Array.from({ length: 5 }, (_, i) => (
          <li className="w-60 shrink-0 pb-1" key={i}>
            <div className="skeleton aspect-2/3 rounded-lg" />
            <div className="skeleton mt-3 h-4 w-4/5 rounded" />
            <div className="skeleton mt-4 h-4 w-2/5 rounded" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SimilarSkeleton;
