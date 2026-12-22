function MediaCardSkeleton() {
  return (
    <>
      <div className="skeleton aspect-2/3 rounded-lg" />
      <div className="mt-2.5 flex h-11.5 items-center gap-2.5">
        <div className="skeleton h-9.5 w-8.5 rounded-lg" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-4/5 rounded" />
          <div className="skeleton h-3.5 w-3/5 rounded" />
        </div>
      </div>
    </>
  );
}

export default MediaCardSkeleton;
