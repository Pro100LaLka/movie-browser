import { useTranslation } from "react-i18next";
import { useState } from "react";
import CheckIcon from "../Icons/CheckIcon";
import CopyIcon from "../Icons/CopyIcon";

interface OriginalTitleProps {
  title: string;
  original: string;
}

function OriginalTitle({ title, original }: OriginalTitleProps) {
  const { t } = useTranslation();

  const [copied, setCopied] = useState(false);
  const name = original?.trim();
  if (!name || name.toLowerCase() === title.trim().toLowerCase()) return null;

  async function copyTitle() {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t("copyTitle"), name);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="text-muted text-sm">{t("original")}</span>
      <div className="text-foreground flex min-w-0 items-center gap-1">
        <span dir="auto" className="text-xl wrap-anywhere">
          {name}
        </span>
        <button
          type="button"
          onClick={copyTitle}
          aria-label={t("copyTitle")}
          title={t("copyTitle")}
          className="text-muted hover:text-primary focus-visible:outline-primary hover:bg-surface-hover flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md focus-visible:outline-2"
        >
          {copied ? (
            <span className="text-primary text-xs">
              <CheckIcon />
            </span>
          ) : (
            <CopyIcon />
          )}
        </button>
        <span className="sr-only" role="status">
          {copied && t("copiedTitle")}
        </span>
      </div>
    </div>
  );
}

export default OriginalTitle;
