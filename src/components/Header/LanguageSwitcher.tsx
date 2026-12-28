import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ArrowIcon from "../Icons/ArrowIcon";
import CheckIcon from "../Icons/CheckIcon";

const languages = [
  { locale: "en-US", code: "EN", name: "English" },
  { locale: "ru-RU", code: "RU", name: "Русский" },
];

function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = languages.find(
    (language) => language.locale === i18n.language,
  );

  useEffect(() => {
    if (!open) return;

    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      ref={container}
      className="text-foreground relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      <button
        ref={trigger}
        aria-label={t("languageSwitch") + " · " + current?.name}
        aria-expanded={open}
        aria-controls="language-options"
        onClick={() => setOpen(!open)}
        className="group focus-visible:outline-primary hover:bg-surface-elevated aria-expanded:bg-surface-elevated flex h-10.5 cursor-pointer items-center gap-2.5 rounded-[10px] border border-white/20 bg-[#15171c]/85 px-3 text-sm font-semibold outline-offset-2 backdrop-blur-lg transition-colors hover:border-white/40 aria-expanded:border-white/40"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          className="group-hover:text-primary group-aria-expanded:text-primary size-[19px] transition-colors"
        >
          <circle cx="12" cy="12" r="9.5" />
          <ellipse cx="12" cy="12" rx="4.25" ry="9.5" />
          <path d="M3 9h18M3 15h18" />
        </svg>
        {current?.code}
        <span className="text-xs text-white/80 transition-transform group-aria-expanded:rotate-180">
          <ArrowIcon direction="down" />
        </span>
      </button>
      <div
        id="language-options"
        hidden={!open}
        className="bg-surface/95 absolute top-full right-0 mt-2.5 w-52.5 rounded-2xl border border-white/15 p-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl motion-safe:transition motion-safe:duration-200 starting:-translate-y-1 starting:opacity-0"
      >
        {languages.map(({ locale, code, name }) => (
          <button
            key={locale}
            lang={locale}
            aria-pressed={locale === i18n.language}
            onClick={() => {
              i18n.changeLanguage(locale);
              close();
            }}
            className="group aria-pressed:text-primary focus-visible:outline-primary flex w-full cursor-pointer items-center gap-3 rounded-lg p-2.5 text-[15px] font-medium transition-colors hover:bg-white/5"
          >
            <span className="text-muted group-aria-pressed:text-primary group-aria-pressed:bg-primary/10 rounded-md bg-white/5 px-1.5 py-1 text-[11px] font-bold tracking-wider">
              {code}
            </span>
            {name}
            {locale === i18n.language && (
              <span className="ml-auto text-xs">
                <CheckIcon />
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default LanguageSwitcher;
