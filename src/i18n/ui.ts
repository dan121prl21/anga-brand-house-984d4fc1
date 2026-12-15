import type { Lang } from "@/lib/types";

/** Texts of the two header controls: the language selector and the theme selector. */
export type UiCopy = {
  language: string;
  theme: {
    label: string;
    auto: string;
    light: string;
    dark: string;
    autoHint: string;
    noticeAuto: string;
    noticeLight: string;
    noticeDark: string;
  };
};

export const ui: Record<Lang, UiCopy> = {
  fr: {
    language: "Langue",
    theme: {
      label: "Thème",
      auto: "Automatique",
      light: "Clair",
      dark: "Sombre",
      autoHint: "Suit le réglage de votre appareil",
      noticeAuto: "Thème automatique",
      noticeLight: "Thème clair activé",
      noticeDark: "Thème sombre activé",
    },
  },
  en: {
    language: "Language",
    theme: {
      label: "Theme",
      auto: "Automatic",
      light: "Light",
      dark: "Dark",
      autoHint: "Follows your device setting",
      noticeAuto: "Automatic theme",
      noticeLight: "Light theme enabled",
      noticeDark: "Dark theme enabled",
    },
  },
  es: {
    language: "Idioma",
    theme: {
      label: "Tema",
      auto: "Automático",
      light: "Claro",
      dark: "Oscuro",
      autoHint: "Sigue el ajuste de tu dispositivo",
      noticeAuto: "Tema automático",
      noticeLight: "Tema claro activado",
      noticeDark: "Tema oscuro activado",
    },
  },
};
