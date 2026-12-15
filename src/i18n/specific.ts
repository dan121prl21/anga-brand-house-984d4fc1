import type { Lang } from "@/lib/types";

/** Texts of the specific services: their category, their questions and the client type. */
export type SpecificCopy = {
  category: string;
  categoryDescription: string;
  heading: string;
  intro: string;
  detailsHeading: string;
  detailsIntro: string;
  photos: string;
  fields: Record<string, string>;
  options: Record<string, string>;
  clientType: string;
  clientTypes: { individual: string; business: string };
  invalidNumber: string;
  chosen: string;
  catalogHeading: string;
  catalogIntro: string;
  mainHeading: string;
  galleryEmpty: string;
  galleryNote: string;
  contactCta: string;
  portalLink: string;
  referenceCopy: string;
};

export const specific: Record<Lang, SpecificCopy> = {
  fr: {
    category: "Services spécifiques",
    categoryDescription: "Fours, réfrigérateurs, salles de bain en profondeur, déménagement, après-travaux, sous-sols, garages et plus.",
    heading: "Services spécifiques : choisissez vos services",
    intro: "Chaque service peut être demandé seul ou combiné avec d’autres. Vous pouvez les retirer à tout moment.",
    detailsHeading: "Précisions pour les services spécifiques",
    detailsIntro: "Ces réponses nous permettent d’évaluer chaque travail choisi.",
    photos: "Photos (facultatif)",
    fields: {
      count: "Quantité",
      notes: "Précisions",
      list: "Quels électroménagers?",
      scope: "Armoires à nettoyer",
      rooms: "Nombre de pièces",
      coverage: "Étendue",
      level: "Type de nettoyage",
      areas: "Quels endroits?",
      move_type: "Type de déménagement",
      property: "Type de logement",
      bedrooms: "Nombre de chambres",
      space: "Type d’espace",
      work: "Étendue du travail",
      area: "Superficie approximative",
      size: "Grandeur",
      condition: "État général",
      garage_size: "Grandeur du garage",
      garage_cleaning: "Type de nettoyage",
    },
    options: {
      kitchen: "Cuisine", bathroom: "Salle de bain", whole_home: "Tout le logement", some_rooms: "Quelques pièces",
      deep: "Nettoyage en profondeur", heavy_buildup: "Accumulation importante (calcaire, moisissure)",
      move_in: "Emménagement (entrée)", move_out: "Départ (sortie)",
      house: "Maison", apartment: "Appartement", condo: "Condo", commercial: "Local commercial", single_room: "Une seule pièce",
      rough: "Premier nettoyage (gros résidus)", final: "Nettoyage final", both: "Les deux",
      small: "Petit", medium: "Moyen", large: "Grand",
      finished: "Aménagé", unfinished: "Non aménagé", cluttered: "Encombré",
      single: "Simple", double: "Double", triple_plus: "Triple ou plus",
      sweep: "Balayage et dépoussiérage", wash: "Lavage du plancher", full: "Nettoyage complet",
    },
    clientType: "Type de client",
    clientTypes: { individual: "Particulier", business: "Entreprise" },
    invalidNumber: "Entrez un nombre (1 ou plus).",
    chosen: "Service spécifique",
    catalogHeading: "Tous nos services",
    catalogIntro: "Chaque service peut être demandé seul ou combiné avec d’autres.",
    mainHeading: "Services principaux",
    galleryEmpty: "Les photos de nos réalisations seront ajoutées ici prochainement.",
    galleryNote: "Seules de vraies photos de travaux ANGA seront publiées dans cette galerie.",
    contactCta: "Parlons de votre projet",
    portalLink: "Espace client",
    referenceCopy: "Copier",
  },
  en: {
    category: "Specific services",
    categoryDescription: "Ovens, fridges, deep bathroom cleaning, moving, post-construction, basements, garages and more.",
    heading: "Specific services: choose your services",
    intro: "Each service can be requested alone or combined with others. You can remove them at any time.",
    detailsHeading: "Details for the specific services",
    detailsIntro: "These answers let us assess each job you chose.",
    photos: "Photos (optional)",
    fields: {
      count: "Quantity",
      notes: "Details",
      list: "Which appliances?",
      scope: "Cabinets to clean",
      rooms: "Number of rooms",
      coverage: "Coverage",
      level: "Type of cleaning",
      areas: "Which areas?",
      move_type: "Type of move",
      property: "Type of property",
      bedrooms: "Number of bedrooms",
      space: "Type of space",
      work: "Scope of the work",
      area: "Approximate area",
      size: "Size",
      condition: "General condition",
      garage_size: "Garage size",
      garage_cleaning: "Type of cleaning",
    },
    options: {
      kitchen: "Kitchen", bathroom: "Bathroom", whole_home: "Whole home", some_rooms: "Some rooms",
      deep: "Deep cleaning", heavy_buildup: "Heavy build-up (limescale, mould)",
      move_in: "Move-in", move_out: "Move-out",
      house: "House", apartment: "Apartment", condo: "Condo", commercial: "Commercial space", single_room: "A single room",
      rough: "Rough clean (heavy residue)", final: "Final clean", both: "Both",
      small: "Small", medium: "Medium", large: "Large",
      finished: "Finished", unfinished: "Unfinished", cluttered: "Cluttered",
      single: "Single", double: "Double", triple_plus: "Triple or more",
      sweep: "Sweeping and dusting", wash: "Floor washing", full: "Full cleaning",
    },
    clientType: "Type of client",
    clientTypes: { individual: "Individual", business: "Business" },
    invalidNumber: "Enter a number (1 or more).",
    chosen: "Specific service",
    catalogHeading: "All our services",
    catalogIntro: "Each service can be requested alone or combined with others.",
    mainHeading: "Main services",
    galleryEmpty: "Photos of our work will be added here soon.",
    galleryNote: "Only real photos of ANGA jobs will be published in this gallery.",
    contactCta: "Let’s talk about your project",
    portalLink: "Client portal",
    referenceCopy: "Copy",
  },
  es: {
    category: "Servicios específicos",
    categoryDescription: "Hornos, refrigeradores, baños a fondo, mudanzas, post-construcción, sótanos, garajes y más.",
    heading: "Servicios específicos: elige tus servicios",
    intro: "Cada servicio puede solicitarse solo o combinado con otros. Puedes retirarlos en cualquier momento.",
    detailsHeading: "Detalles de los servicios específicos",
    detailsIntro: "Estas respuestas nos permiten evaluar cada trabajo elegido.",
    photos: "Fotos (opcional)",
    fields: {
      count: "Cantidad",
      notes: "Detalles",
      list: "¿Qué electrodomésticos?",
      scope: "Armarios a limpiar",
      rooms: "Número de habitaciones",
      coverage: "Alcance",
      level: "Tipo de limpieza",
      areas: "¿Qué zonas?",
      move_type: "Tipo de mudanza",
      property: "Tipo de inmueble",
      bedrooms: "Número de dormitorios",
      space: "Tipo de espacio",
      work: "Alcance del trabajo",
      area: "Superficie aproximada",
      size: "Tamaño",
      condition: "Estado general",
      garage_size: "Tamaño del garaje",
      garage_cleaning: "Tipo de limpieza",
    },
    options: {
      kitchen: "Cocina", bathroom: "Baño", whole_home: "Toda la vivienda", some_rooms: "Algunas habitaciones",
      deep: "Limpieza profunda", heavy_buildup: "Acumulación importante (sarro, moho)",
      move_in: "Entrada", move_out: "Salida",
      house: "Casa", apartment: "Apartamento", condo: "Condominio", commercial: "Local comercial", single_room: "Una sola habitación",
      rough: "Primera limpieza (residuos gruesos)", final: "Limpieza final", both: "Ambas",
      small: "Pequeño", medium: "Mediano", large: "Grande",
      finished: "Acondicionado", unfinished: "Sin acondicionar", cluttered: "Con muchos objetos",
      single: "Sencillo", double: "Doble", triple_plus: "Triple o más",
      sweep: "Barrido y limpieza de polvo", wash: "Lavado del piso", full: "Limpieza completa",
    },
    clientType: "Tipo de cliente",
    clientTypes: { individual: "Particular", business: "Empresa" },
    invalidNumber: "Escribe un número (1 o más).",
    chosen: "Servicio específico",
    catalogHeading: "Todos nuestros servicios",
    catalogIntro: "Cada servicio puede solicitarse solo o combinado con otros.",
    mainHeading: "Servicios principales",
    galleryEmpty: "Las fotos de nuestros trabajos se agregarán aquí próximamente.",
    galleryNote: "En esta galería solo se publicarán fotos reales de trabajos de ANGA.",
    contactCta: "Hablemos de tu proyecto",
    portalLink: "Portal de clientes",
    referenceCopy: "Copiar",
  },
};
