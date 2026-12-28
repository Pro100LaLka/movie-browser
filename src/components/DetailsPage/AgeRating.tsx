import { useTranslation } from "react-i18next";
function AgeRating({ rating }: { rating?: string }) {
  const { t } = useTranslation();

  if (!rating || !["0", "6", "12", "16", "18"].includes(rating)) return null;

  return (
    <span
      title={t("age")}
      className="border-muted/60 text-foreground rounded border px-1.5 py-0.5 text-sm font-semibold"
    >
      <span className="sr-only">{t("age")} </span>
      {rating}+
    </span>
  );
}

export default AgeRating;
