import type { Lang } from "@/lib/types";

/** Texts for the step-by-step selection (category, type of space, services, quote, contact). */
export type FlowCopy = {
  steps: [string, string, string, string];
  stepOf: string;
  progressLabel: string;
  spaceKicker: string;
  spaceHeading: string;
  spaceIntro: string;
  chooseSpace: string;
  servicesKicker: string;
  servicesHeading: string;
  servicesIntro: string;
  back: string;
  backToCategories: string;
  backToSpaces: string;
  continueLabel: string;
  categoryLabel: string;
  spaceLabel: string;
  servicesLabel: string;
  successContact: string;
  openMenu: string;
  closeMenu: string;
  mainNav: string;
  footerNav: string;
  home: string;
  backHome: string;
  notFoundTitle: string;
  homeHeading: string;
  homeLead: string;
  confirmTitle: string;
  confirmText: string;
  clearAll: string;
  newQuote: string;
  restartIn: string;
};

export const flow: Record<Lang, FlowCopy> = {
  fr: {
    steps: ["Catégorie", "Type d’espace", "Services", "Devis"],
    stepOf: "Étape {n} sur 4",
    progressLabel: "Étapes de la demande",
    spaceKicker: "TYPE D’ESPACE",
    spaceHeading: "{category} : quel type d’espace?",
    spaceIntro: "Choisissez le type d’espace pour voir les services qui lui correspondent.",
    chooseSpace: "Choisir {space}",
    servicesKicker: "SERVICES",
    servicesHeading: "{space} : choisissez vos services",
    servicesIntro: "Sélectionnez un ou plusieurs services. Vous pouvez les retirer à tout moment.",
    back: "Retour",
    backToCategories: "Retour aux catégories",
    backToSpaces: "Retour au type d’espace",
    continueLabel: "Continuer",
    categoryLabel: "Catégorie",
    spaceLabel: "Type d’espace",
    servicesLabel: "Services",
    successContact: "Voir nos coordonnées",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    mainNav: "Navigation principale",
    footerNav: "Liens du pied de page",
    home: "ANGA — Accueil",
    backHome: "Retour à l’accueil",
    notFoundTitle: "Cette page est introuvable.",
    homeHeading: "Un service attentif, pensé autour de vos besoins.",
    homeLead: "Des espaces soignés et un quotidien plus léger, à la maison comme au travail.",
    confirmTitle: "Merci pour votre confiance !",
    confirmText: "Votre demande de soumission a bien été envoyée. Notre équipe examinera votre demande et communiquera avec vous prochainement.",
    clearAll: "Tout effacer",
    newQuote: "Nouvelle demande",
    restartIn: "Retour au début dans {n} s",
  },
  en: {
    steps: ["Category", "Type of space", "Services", "Quote"],
    stepOf: "Step {n} of 4",
    progressLabel: "Request steps",
    spaceKicker: "TYPE OF SPACE",
    spaceHeading: "{category}: which type of space?",
    spaceIntro: "Choose the type of space to see the services that apply to it.",
    chooseSpace: "Choose {space}",
    servicesKicker: "SERVICES",
    servicesHeading: "{space}: choose your services",
    servicesIntro: "Select one or more services. You can remove them at any time.",
    back: "Back",
    backToCategories: "Back to categories",
    backToSpaces: "Back to type of space",
    continueLabel: "Continue",
    categoryLabel: "Category",
    spaceLabel: "Type of space",
    servicesLabel: "Services",
    successContact: "See our contact details",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainNav: "Main navigation",
    footerNav: "Footer links",
    home: "ANGA — Home",
    backHome: "Back to home",
    notFoundTitle: "This page could not be found.",
    homeHeading: "Considerate service, shaped around your needs.",
    homeLead: "Well-kept spaces and a lighter everyday, at home and at work.",
    confirmTitle: "Thank you for your trust!",
    confirmText: "Your quote request has been successfully submitted. Our team will review your request and get back to you shortly.",
    clearAll: "Clear all",
    newQuote: "New request",
    restartIn: "Back to the start in {n} s",
  },
  es: {
    steps: ["Categoría", "Tipo de espacio", "Servicios", "Cotización"],
    stepOf: "Paso {n} de 4",
    progressLabel: "Pasos de la solicitud",
    spaceKicker: "TIPO DE ESPACIO",
    spaceHeading: "{category}: ¿qué tipo de espacio?",
    spaceIntro: "Elige el tipo de espacio para ver los servicios que le corresponden.",
    chooseSpace: "Elegir {space}",
    servicesKicker: "SERVICIOS",
    servicesHeading: "{space}: elige tus servicios",
    servicesIntro: "Selecciona uno o varios servicios. Puedes quitarlos en cualquier momento.",
    back: "Regresar",
    backToCategories: "Volver a las categorías",
    backToSpaces: "Volver al tipo de espacio",
    continueLabel: "Continuar",
    categoryLabel: "Categoría",
    spaceLabel: "Tipo de espacio",
    servicesLabel: "Servicios",
    successContact: "Ver nuestros datos de contacto",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    mainNav: "Navegación principal",
    footerNav: "Enlaces del pie de página",
    home: "ANGA — Inicio",
    backHome: "Volver al inicio",
    notFoundTitle: "No se encontró esta página.",
    homeHeading: "Un servicio atento, pensado para tus necesidades.",
    homeLead: "Espacios cuidados y un día a día más ligero, en casa y en el trabajo.",
    confirmTitle: "¡Gracias por confiar en ANGA!",
    confirmText: "Tu solicitud de cotización se ha enviado correctamente. Nuestro equipo revisará tu solicitud y se pondrá en contacto contigo próximamente.",
    clearAll: "Borrar todo",
    newQuote: "Nueva cotización",
    restartIn: "Volviendo al inicio en {n} s",
  },
};
