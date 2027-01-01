
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locals/en.json";
import gu from "./locals/gu.json";
import hi from "./locals/hi.json";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en,
      },
      gu: {
        translation: gu,
      },
      hi: {
        translation: hi,
      },
    },

    lng: localStorage.getItem("appLanguage") || "en",
    fallbackLng: "en",

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },
  });

export default i18n;
