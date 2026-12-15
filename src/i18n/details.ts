import type { PhotoGroup, QuoteDetails } from "@/data/quote-details";
import type { ServiceCategory } from "@/data/services";
import type { Lang } from "@/lib/types";

type Group = keyof QuoteDetails;
type FieldLabels = { [G in Group]: Record<keyof QuoteDetails[G], string> };

/** Texts for the questions that depend on the services chosen, the photos and the review. */
export type DetailsCopy = {
  sectionHeading: string;
  sectionIntro: string;
  groupTitles: Record<ServiceCategory, string>;
  fields: FieldLabels;
  /** Choices of each select or checkbox group, keyed by "group.field". */
  options: Record<string, Record<string, string>>;
  placeholders: Record<string, string>;
  choose: string;
  optional: string;
  photos: {
    titles: Record<PhotoGroup, string>;
    help: Record<PhotoGroup, string>;
    formats: string;
    choose: string;
    take: string;
    remove: string;
    noPreview: string;
    tooMany: string;
    tooLarge: string;
    badType: string;
    uploading: string;
    uploadError: string;
    count: { one: string; many: string };
  };
  review: {
    heading: string;
    intro: string;
    contact: string;
    request: string;
    photos: string;
    empty: string;
  };
};

export const details: Record<Lang, DetailsCopy> = {
  fr: {
    sectionHeading: "Précisions selon vos services",
    sectionIntro: "Ces questions correspondent aux services choisis et nous aident à évaluer le travail.",
    groupTitles: {
      residential: "Nettoyage résidentiel",
      commercial: "Nettoyage commercial",
      windows: "Nettoyage de fenêtres",
      gutters: "Nettoyage de gouttières",
    },
    fields: {
      residential: {
        cleaning_type: "Type de nettoyage",
        dwelling: "Type d’habitation",
        stories: "Nombre d’étages de la maison",
        bedrooms: "Nombre de chambres",
        bathrooms: "Nombre de salles de bain",
        extras: "Services complémentaires",
        extras_other: "Autre complément souhaité",
      },
      commercial: {
        space_type: "Type d’espace commercial",
        space_other: "Précisez le type d’espace",
        area: "Superficie approximative",
        levels: "Nombre d’étages ou de niveaux",
        schedule: "Moment souhaité pour le service",
      },
      windows: {
        types: "Type de fenêtres",
        height: "Hauteur des fenêtres",
        height_note: "Hauteur approximative, si vous la connaissez",
        size: "Taille approximative",
        dimensions: "Dimensions, si vous les connaissez",
        count: "Nombre de fenêtres",
        access: "Accès aux fenêtres",
        access_note: "Conditions du lieu (obstacles, terrain, stationnement…)",
      },
      gutters: {
        building: "Type d’habitation ou de bâtiment",
        stories: "Nombre d’étages",
        height: "Hauteur approximative de l’habitation",
        length: "Longueur approximative des gouttières",
        dimensions: "Dimensions ou taille des gouttières, si vous les connaissez",
        sections: "Nombre de sections ou de tronçons",
        roof: "Caractéristiques du toit (pente, matériau…)",
        access: "Accès aux gouttières",
        notes: "Observations supplémentaires",
      },
    },
    options: {
      "residential.cleaning_type": {
        regular: "Nettoyage régulier",
        deep: "Grand ménage",
        pre_move: "Nettoyage avant déménagement",
        post_move: "Nettoyage après déménagement",
        post_construction: "Nettoyage après construction ou rénovation",
      },
      "residential.dwelling": { house: "Maison", apartment: "Appartement" },
      "residential.extras": {
        oven: "Nettoyage du four",
        fridge: "Nettoyage du réfrigérateur",
        cabinets: "Nettoyage des armoires",
      },
      "commercial.space_type": {
        office: "Bureau",
        supermarket: "Supermarché",
        other: "Autre espace commercial",
      },
      "commercial.schedule": {
        business_hours: "Pendant les heures d’ouverture",
        after_hours: "En dehors des heures d’ouverture",
        flexible: "Flexible",
      },
      "windows.types": {
        sliding: "Coulissantes",
        casement: "À battant",
        fixed: "Fixes",
        bay: "En baie",
        storefront: "Vitrines",
        skylight: "Puits de lumière",
        other: "Autre ou je ne sais pas",
      },
      "windows.height": {
        ground: "Rez-de-chaussée",
        second: "Deuxième étage",
        third_plus: "Troisième étage ou plus",
      },
      "windows.size": {
        small: "Petites (moins de 1 m)",
        medium: "Moyennes (1 à 2 m)",
        large: "Grandes (plus de 2 m)",
        mixed: "Tailles variées",
      },
      "windows.access": {
        easy: "Accès facile",
        obstacles: "Obstacles (arbustes, clôture, terrasse…)",
        ladder: "Échelle nécessaire",
        unknown: "Je ne sais pas",
      },
      "residential.stories": { one: "1 étage", two: "2 étages", three_plus: "3 étages ou plus" },
      "gutters.stories": { one: "1 étage", two: "2 étages", three_plus: "3 étages ou plus" },
      "gutters.access": {
        easy: "Accès facile",
        obstacles: "Obstacles (arbustes, clôture, terrasse…)",
        ladder: "Échelle nécessaire",
        unknown: "Je ne sais pas",
      },
    },
    placeholders: {
      "commercial.area": "ex. 2 500 pi²",
      "windows.height_note": "ex. environ 5 m",
      "windows.dimensions": "ex. 1,2 m × 1,5 m",
      "gutters.height": "ex. environ 6 m",
      "gutters.building": "ex. maison unifamiliale, duplex",
      "gutters.length": "ex. 25 m ou 80 pi",
      "gutters.dimensions": "ex. 5 po de largeur",
      "gutters.roof": "ex. toit en pente, bardeaux",
    },
    choose: "Choisir…",
    optional: "facultatif",
    photos: {
      titles: { commercial: "Photos de l’espace", windows: "Photos des fenêtres", gutters: "Photos de l’habitation et des gouttières", extras: "Photos pour les nettoyages supplémentaires" },
      help: {
        commercial: "Ajoutez des photos de l’espace pour nous aider à évaluer le travail.",
        windows: "Ajoutez des photos des fenêtres pour nous aider à évaluer la hauteur et l’accès.",
        gutters: "Ajoutez une photo de l’habitation montrant sa hauteur, puis d’autres photos si nécessaire.",
        extras: "Ajoutez des photos des espaces ou des appareils pour nous aider à évaluer le travail.",
      },
      formats: "JPG, PNG, WEBP ou HEIC · 10 Mo maximum par photo · {max} photos maximum",
      choose: "Choisir des photos",
      take: "Prendre une photo",
      remove: "Retirer la photo",
      noPreview: "Aperçu non disponible",
      tooMany: "Vous pouvez ajouter {max} photos au maximum.",
      tooLarge: "{name} dépasse 10 Mo.",
      badType: "{name} n’est pas une image acceptée.",
      uploading: "Envoi des photos : {done} sur {total}",
      uploadError: "Les photos n’ont pas pu être envoyées. Vos réponses sont conservées : réessayez.",
      count: { one: "photo", many: "photos" },
    },
    review: {
      heading: "Vérifiez votre demande",
      intro: "Relisez les informations avant l’envoi. Vous pouvez encore les modifier ci-dessus.",
      contact: "Coordonnées",
      request: "Service",
      photos: "Photos jointes",
      empty: "—",
    },
  },
  en: {
    sectionHeading: "Details for your services",
    sectionIntro: "These questions match the services you chose and help us assess the work.",
    groupTitles: {
      residential: "Residential cleaning",
      commercial: "Commercial cleaning",
      windows: "Window cleaning",
      gutters: "Gutter cleaning",
    },
    fields: {
      residential: {
        cleaning_type: "Type of cleaning",
        dwelling: "Type of home",
        stories: "Number of floors of the house",
        bedrooms: "Number of bedrooms",
        bathrooms: "Number of bathrooms",
        extras: "Add-on services",
        extras_other: "Other add-on you would like",
      },
      commercial: {
        space_type: "Type of commercial space",
        space_other: "Describe the type of space",
        area: "Approximate area",
        levels: "Number of floors or levels",
        schedule: "Preferred time for the service",
      },
      windows: {
        types: "Type of windows",
        height: "Height of the windows",
        height_note: "Approximate height, if you know it",
        size: "Approximate size",
        dimensions: "Dimensions, if you know them",
        count: "Number of windows",
        access: "Access to the windows",
        access_note: "Site conditions (obstacles, ground, parking…)",
      },
      gutters: {
        building: "Type of home or building",
        stories: "Number of storeys",
        height: "Approximate height of the home",
        length: "Approximate length of the gutters",
        dimensions: "Gutter dimensions or size, if you know them",
        sections: "Number of sections or runs",
        roof: "Roof characteristics (slope, material…)",
        access: "Access to the gutters",
        notes: "Additional notes",
      },
    },
    options: {
      "residential.cleaning_type": {
        regular: "Regular cleaning",
        deep: "Deep cleaning",
        pre_move: "Move-in cleaning (before moving)",
        post_move: "Move-out cleaning (after moving)",
        post_construction: "Post-construction or renovation cleaning",
      },
      "residential.dwelling": { house: "House", apartment: "Apartment" },
      "residential.extras": {
        oven: "Oven cleaning",
        fridge: "Fridge cleaning",
        cabinets: "Cabinet cleaning",
      },
      "commercial.space_type": {
        office: "Office",
        supermarket: "Supermarket",
        other: "Other commercial space",
      },
      "commercial.schedule": {
        business_hours: "During business hours",
        after_hours: "Outside business hours",
        flexible: "Flexible",
      },
      "windows.types": {
        sliding: "Sliding",
        casement: "Casement",
        fixed: "Fixed",
        bay: "Bay",
        storefront: "Storefront",
        skylight: "Skylight",
        other: "Other or not sure",
      },
      "windows.height": {
        ground: "Ground floor",
        second: "Second floor",
        third_plus: "Third floor or higher",
      },
      "windows.size": {
        small: "Small (under 1 m)",
        medium: "Medium (1 to 2 m)",
        large: "Large (over 2 m)",
        mixed: "Mixed sizes",
      },
      "windows.access": {
        easy: "Easy access",
        obstacles: "Obstacles (shrubs, fence, deck…)",
        ladder: "Ladder needed",
        unknown: "Not sure",
      },
      "residential.stories": { one: "1 floor", two: "2 floors", three_plus: "3 floors or more" },
      "gutters.stories": { one: "1 storey", two: "2 storeys", three_plus: "3 storeys or more" },
      "gutters.access": {
        easy: "Easy access",
        obstacles: "Obstacles (shrubs, fence, deck…)",
        ladder: "Ladder needed",
        unknown: "Not sure",
      },
    },
    placeholders: {
      "commercial.area": "e.g. 2,500 sq ft",
      "windows.height_note": "e.g. about 5 m",
      "windows.dimensions": "e.g. 1.2 m × 1.5 m",
      "gutters.height": "e.g. about 6 m",
      "gutters.building": "e.g. single-family house, duplex",
      "gutters.length": "e.g. 25 m or 80 ft",
      "gutters.dimensions": "e.g. 5 in wide",
      "gutters.roof": "e.g. sloped roof, shingles",
    },
    choose: "Choose…",
    optional: "optional",
    photos: {
      titles: { commercial: "Photos of the space", windows: "Photos of the windows", gutters: "Photos of the home and gutters", extras: "Photos for the additional cleaning" },
      help: {
        commercial: "Add photos of the space to help us assess the work.",
        windows: "Add photos of the windows to help us assess height and access.",
        gutters: "Add a photo of the home showing its height, then more photos if needed.",
        extras: "Add photos of the areas or appliances to help us assess the work.",
      },
      formats: "JPG, PNG, WEBP or HEIC · 10 MB maximum per photo · up to {max} photos",
      choose: "Choose photos",
      take: "Take a photo",
      remove: "Remove photo",
      noPreview: "Preview not available",
      tooMany: "You can add up to {max} photos.",
      tooLarge: "{name} is larger than 10 MB.",
      badType: "{name} is not an accepted image.",
      uploading: "Uploading photos: {done} of {total}",
      uploadError: "The photos could not be uploaded. Your answers are kept: please try again.",
      count: { one: "photo", many: "photos" },
    },
    review: {
      heading: "Review your request",
      intro: "Check the information before sending. You can still change it above.",
      contact: "Contact details",
      request: "Service",
      photos: "Photos attached",
      empty: "—",
    },
  },
  es: {
    sectionHeading: "Detalles según tus servicios",
    sectionIntro: "Estas preguntas corresponden a los servicios elegidos y nos ayudan a evaluar el trabajo.",
    groupTitles: {
      residential: "Limpieza residencial",
      commercial: "Limpieza comercial",
      windows: "Limpieza de ventanas",
      gutters: "Limpieza de canaletas",
    },
    fields: {
      residential: {
        cleaning_type: "Tipo de limpieza",
        dwelling: "Tipo de vivienda",
        stories: "Número de pisos de la casa",
        bedrooms: "Número de habitaciones",
        bathrooms: "Número de baños",
        extras: "Servicios complementarios",
        extras_other: "Otro complemento que necesites",
      },
      commercial: {
        space_type: "Tipo de espacio comercial",
        space_other: "Indica el tipo de espacio",
        area: "Superficie aproximada",
        levels: "Número de pisos o niveles",
        schedule: "Horario preferido para el servicio",
      },
      windows: {
        types: "Tipo de ventanas",
        height: "Altura de las ventanas",
        height_note: "Altura aproximada, si la conoces",
        size: "Tamaño aproximado",
        dimensions: "Dimensiones, si las conoces",
        count: "Cantidad de ventanas",
        access: "Acceso a las ventanas",
        access_note: "Condiciones del lugar (obstáculos, terreno, estacionamiento…)",
      },
      gutters: {
        building: "Tipo de vivienda o construcción",
        stories: "Número de pisos",
        height: "Altura aproximada de la vivienda",
        length: "Longitud aproximada de las canaletas",
        dimensions: "Dimensiones o tamaño de las canaletas, si los conoces",
        sections: "Cantidad de secciones o tramos",
        roof: "Características del techo (pendiente, material…)",
        access: "Acceso a las canaletas",
        notes: "Observaciones adicionales",
      },
    },
    options: {
      "residential.cleaning_type": {
        regular: "Limpieza regular",
        deep: "Limpieza profunda",
        pre_move: "Limpieza antes de mudanza",
        post_move: "Limpieza después de mudanza",
        post_construction: "Limpieza postconstrucción o remodelación",
      },
      "residential.dwelling": { house: "Casa", apartment: "Apartamento" },
      "residential.extras": {
        oven: "Limpieza de horno",
        fridge: "Limpieza de nevera",
        cabinets: "Limpieza de gabinetes",
      },
      "commercial.space_type": {
        office: "Oficina",
        supermarket: "Supermercado",
        other: "Otro espacio comercial",
      },
      "commercial.schedule": {
        business_hours: "En horario de atención",
        after_hours: "Fuera del horario de atención",
        flexible: "Flexible",
      },
      "windows.types": {
        sliding: "Corredizas",
        casement: "Abatibles",
        fixed: "Fijas",
        bay: "En saliente (bay window)",
        storefront: "Vitrinas",
        skylight: "Tragaluces",
        other: "Otro o no lo sé",
      },
      "windows.height": {
        ground: "Planta baja",
        second: "Segundo piso",
        third_plus: "Tercer piso o más",
      },
      "windows.size": {
        small: "Pequeñas (menos de 1 m)",
        medium: "Medianas (1 a 2 m)",
        large: "Grandes (más de 2 m)",
        mixed: "Tamaños variados",
      },
      "windows.access": {
        easy: "Acceso fácil",
        obstacles: "Obstáculos (arbustos, cerca, terraza…)",
        ladder: "Se necesita escalera",
        unknown: "No lo sé",
      },
      "residential.stories": { one: "1 piso", two: "2 pisos", three_plus: "3 pisos o más" },
      "gutters.stories": { one: "1 piso", two: "2 pisos", three_plus: "3 pisos o más" },
      "gutters.access": {
        easy: "Acceso fácil",
        obstacles: "Obstáculos (arbustos, cerca, terraza…)",
        ladder: "Se necesita escalera",
        unknown: "No lo sé",
      },
    },
    placeholders: {
      "commercial.area": "ej. 2 500 pies²",
      "windows.height_note": "ej. unos 5 m",
      "windows.dimensions": "ej. 1,2 m × 1,5 m",
      "gutters.height": "ej. unos 6 m",
      "gutters.building": "ej. casa unifamiliar, dúplex",
      "gutters.length": "ej. 25 m u 80 pies",
      "gutters.dimensions": "ej. 5 pulgadas de ancho",
      "gutters.roof": "ej. techo inclinado, tejas",
    },
    choose: "Elegir…",
    optional: "opcional",
    photos: {
      titles: { commercial: "Fotos del espacio", windows: "Fotos de las ventanas", gutters: "Fotos de la vivienda y las canaletas", extras: "Fotos para las limpiezas adicionales" },
      help: {
        commercial: "Agrega fotos del espacio para ayudarnos a evaluar el trabajo.",
        windows: "Agrega fotos de las ventanas para ayudarnos a evaluar la altura y el acceso.",
        gutters: "Agrega una foto de la vivienda donde se vea su altura y otras fotos si hacen falta.",
        extras: "Agrega fotos de los espacios o aparatos para ayudarnos a evaluar el trabajo.",
      },
      formats: "JPG, PNG, WEBP o HEIC · 10 MB máximo por foto · hasta {max} fotos",
      choose: "Elegir fotos",
      take: "Tomar una foto",
      remove: "Quitar la foto",
      noPreview: "Vista previa no disponible",
      tooMany: "Puedes agregar hasta {max} fotos.",
      tooLarge: "{name} supera los 10 MB.",
      badType: "{name} no es una imagen aceptada.",
      uploading: "Subiendo fotos: {done} de {total}",
      uploadError: "No se pudieron subir las fotos. Tus respuestas se conservan: inténtalo de nuevo.",
      count: { one: "foto", many: "fotos" },
    },
    review: {
      heading: "Revisa tu solicitud",
      intro: "Comprueba la información antes de enviarla. Aún puedes cambiarla arriba.",
      contact: "Datos de contacto",
      request: "Servicio",
      photos: "Fotos adjuntas",
      empty: "—",
    },
  },
};
