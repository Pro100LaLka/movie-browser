function AgeRating({ rating }: { rating?: string }) {
  if (!rating || !["0", "6", "12", "16", "18"].includes(rating)) return null;

  return (
    <span
      title="Age rating in Germany"
      className="border-muted/60 text-foreground rounded border px-1.5 py-0.5 text-sm font-semibold"
    >
      <span className="sr-only">Age rating in Germany </span>
      {rating}+
    </span>
  );
}

export default AgeRating;
