function FilmReelIcon() {
  return (
    <svg
      viewBox="0 0 160 160"
      className="size-[0.76em] -rotate-15 motion-safe:transition-transform motion-safe:duration-1000 motion-safe:hover:rotate-57"
      aria-hidden="true"
    >
      <circle cx="80" cy="80" r="75" fill="currentColor" />
      <circle
        cx="80"
        cy="80"
        r="70"
        fill="none"
        className="stroke-background"
        strokeWidth="2"
      />
      <g className="fill-background">
        <circle cx="80" cy="80" r="9" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle
            key={angle}
            cx="80"
            cy="37"
            r="19"
            transform={`rotate(${angle} 80 80)`}
          />
        ))}
      </g>
    </svg>
  );
}

export default FilmReelIcon;
