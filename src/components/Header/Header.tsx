import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { HeaderNavLink } from "./HeaderNavLink";
import useScrolled from "../../hooks/useScrolled";
import clsx from "clsx";
import Search from "./Search";
import LanguageSwitcher from "./LanguageSwitcher";
import logo from "../../assets/untitled.svg";

export function Header() {
  const { t } = useTranslation();

  const scrolled = useScrolled();

  const { pathname } = useLocation();

  return (
    <header
      className={clsx(
        "sticky top-0 z-50 flex h-(--header-height) items-center justify-between gap-6 px-15 transition duration-300",
        scrolled
          ? "bg-background/70 border-b border-white/10 backdrop-blur-lg backdrop-saturate-150"
          : "",
      )}
    >
      <div className="flex items-center gap-10 2xl:gap-20">
        <Link
          to="/"
          aria-label="Untitled"
          className="focus-visible:outline-primary flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-3"
        >
          <img src={logo} className="size-11" alt="" />
          <span className="text-foreground hidden text-2xl font-medium tracking-[0.2em] xl:block">
            UNTITLED
          </span>
        </Link>
        <nav className="flex items-center gap-8 whitespace-nowrap xl:gap-12 2xl:gap-15">
          <HeaderNavLink path={"/"} text={t("discover")} />
          <HeaderNavLink path={"/movies"} text={t("movies")} />
          <HeaderNavLink path={"/tv"} text={t("shows")} />
        </nav>
      </div>

      <div className="flex items-center gap-5">
        <LanguageSwitcher />
        <Search key={pathname} />
      </div>
    </header>
  );
}
