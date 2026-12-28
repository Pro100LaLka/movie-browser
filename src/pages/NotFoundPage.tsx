import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import FilmReelIcon from "../components/Icons/FilmReelIcon";

function NotFoundPage() {
  const { t } = useTranslation();

  const navigate = useNavigate();

  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/", { replace: true });
  }

  return (
    <section className="not-found from-primary/8 flex flex-col items-center justify-center bg-radial to-transparent to-65% pt-8 pb-20 text-center">
      <div
        aria-hidden="true"
        className="text-primary font-barlow flex items-center gap-[0.03em] text-[clamp(8rem,16vw,15rem)] leading-none font-bold"
      >
        4<FilmReelIcon />4
      </div>
      <h1 className="text-foreground mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
        <span className="sr-only">404 – </span>
        {t("notFound")}
      </h1>
      <p className="text-muted mt-3.5 text-lg">{t("invalidLink")}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active outline-primary rounded-lg px-6 py-3 font-semibold outline-offset-3 focus-visible:outline-2"
        >
          {t("home")}
        </Link>
        <button
          type="button"
          onClick={goBack}
          className="bg-surface border-border text-foreground hover:bg-surface-hover active:bg-surface-active outline-primary cursor-pointer rounded-lg border px-6 py-3 font-semibold outline-offset-3 focus-visible:outline-2"
        >
          {t("back")}
        </button>
      </div>
    </section>
  );
}

export default NotFoundPage;
