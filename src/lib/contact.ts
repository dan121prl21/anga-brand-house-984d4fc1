import type { Lang } from "./types";

// The only public phone number the business has authorised. Never publish another one.
export const primaryPhone = {
  tel: "+15142934805",
  display: "514 293 4805",
};

// WhatsApp is the one channel on a different number, as the owner asked.
export const whatsappPhone = {
  number: "573005687848",
  display: "+57 300 568 7848",
};
const messages: Record<Lang, string> = {
  fr: "Bonjour, je souhaite obtenir une soumission pour un service de nettoyage.",
  en: "Hello, I would like to request a quote for a cleaning service.",
  es: "Hola, quisiera solicitar una cotización para un servicio de limpieza.",
};

export function whatsappUrl(lang: Lang, context?: string) {
  const prefix = messages[lang];
  const message = context ? `${prefix} ${context}` : prefix;
  return `https://wa.me/${whatsappPhone.number}?text=${encodeURIComponent(message)}`;
}
