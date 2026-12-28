import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ru from "./locales/ru.json";

const storageKey = "movie-browser:language";

function initialLanguage() {
  try {
    if (localStorage.getItem(storageKey) === "ru-RU") return "ru-RU";
  } catch {
    // Storage can be blocked by browser settings.
  }
  return "en-US";
}

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // The preference still works for this session.
  }
});

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ru: { translation: ru } },
  lng: initialLanguage(),
  fallbackLng: "en",
  load: "languageOnly",
  interpolation: { escapeValue: false },
});

export default i18n;
