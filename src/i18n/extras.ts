import type { ExtraGroup, ExtraId } from "@/data/extras";
import type { Lang } from "@/lib/types";

/** Texts of the additional cleanings and of the reference code shown after a request. */
export type ExtrasCopy = {
  heading: string;
  intro: string;
  groups: Record<ExtraGroup, string>;
  items: Record<ExtraId, { label: string; description: string }>;
  notes: string;
  notesHelp: string;
  notesPlaceholder: string;
  photosTitle: string;
  photosHelp: string;
  reviewLabel: string;
  reference: string;
  referenceHelp: string;
  summary: string;
  summaryServices: string;
};

export const extras: Record<Lang, ExtrasCopy> = {
  fr: {
    heading: "Nettoyages supplémentaires",
    intro: "Facultatif : ajoutez les travaux que vous souhaitez combiner avec vos services.",
    groups: {
      kitchen: "Cuisine et électroménagers",
      interiors: "Intérieurs",
      deep: "Nettoyage en profondeur",
      special: "Nettoyages spéciaux",
      other: "Autres espaces",
    },
    items: {
      oven: { label: "Nettoyage de fours", description: "Intérieur, grilles et vitre du four." },
      fridge: { label: "Nettoyage de réfrigérateurs", description: "Intérieur, tablettes et bacs." },
      appliances: { label: "Nettoyage d’électroménagers", description: "Micro-ondes, lave-vaisselle, hotte et autres appareils." },
      cabinets_inside: { label: "Intérieur des armoires", description: "Tablettes et tiroirs, une fois vidés." },
      walls_doors: { label: "Murs et portes", description: "Taches et traces sur les murs, portes et cadres." },
      baseboards: { label: "Plinthes", description: "Dépoussiérage et lavage des plinthes." },
      deep_bathrooms: { label: "Salles de bain en profondeur", description: "Joints, calcaire, douche, baignoire et toilettes." },
      hard_to_reach: { label: "Endroits difficiles d’accès", description: "Derrière les meubles, dessus d’armoires, coins et hauteurs." },
      post_move: { label: "Après un déménagement", description: "Logement vide à remettre en état." },
      post_construction: { label: "Après construction ou rénovation", description: "Poussière fine et résidus de chantier." },
      basement: { label: "Sous-sols", description: "Planchers, surfaces et espaces de rangement." },
      garage: { label: "Garages", description: "Plancher, surfaces et rangements." },
    },
    notes: "Précisions sur ces travaux",
    notesHelp: "Dimensions, quantité, état des lieux, accès ou conditions particulières.",
    notesPlaceholder: "ex. 2 fours, garage double, sous-sol d’environ 60 m²",
    photosTitle: "Photos pour les nettoyages supplémentaires",
    photosHelp: "Ajoutez des photos des espaces ou des appareils pour nous aider à évaluer le travail.",
    reviewLabel: "Nettoyages supplémentaires",
    reference: "Votre code de référence",
    referenceHelp: "Conservez ce code : il identifie votre demande auprès d’ANGA.",
    summary: "Résumé de votre demande",
    summaryServices: "Services",
  },
  en: {
    heading: "Additional cleaning",
    intro: "Optional: add the jobs you would like to combine with your services.",
    groups: {
      kitchen: "Kitchen and appliances",
      interiors: "Interiors",
      deep: "Deep cleaning",
      special: "Special cleaning",
      other: "Other areas",
    },
    items: {
      oven: { label: "Oven cleaning", description: "Inside, racks and oven door glass." },
      fridge: { label: "Fridge cleaning", description: "Inside, shelves and drawers." },
      appliances: { label: "Appliance cleaning", description: "Microwave, dishwasher, range hood and other appliances." },
      cabinets_inside: { label: "Inside cabinets", description: "Shelves and drawers, once emptied." },
      walls_doors: { label: "Walls and doors", description: "Marks and stains on walls, doors and frames." },
      baseboards: { label: "Baseboards", description: "Dusting and washing of baseboards." },
      deep_bathrooms: { label: "Deep bathroom cleaning", description: "Grout, limescale, shower, bathtub and toilet." },
      hard_to_reach: { label: "Hard-to-reach areas", description: "Behind furniture, tops of cabinets, corners and high spots." },
      post_move: { label: "After a move", description: "Empty home to be left clean." },
      post_construction: { label: "After construction or renovation", description: "Fine dust and work residue." },
      basement: { label: "Basements", description: "Floors, surfaces and storage areas." },
      garage: { label: "Garages", description: "Floor, surfaces and storage." },
    },
    notes: "Details about these jobs",
    notesHelp: "Dimensions, quantity, condition of the space, access or special conditions.",
    notesPlaceholder: "e.g. 2 ovens, double garage, basement of about 650 sq ft",
    photosTitle: "Photos for the additional cleaning",
    photosHelp: "Add photos of the areas or appliances to help us assess the work.",
    reviewLabel: "Additional cleaning",
    reference: "Your reference code",
    referenceHelp: "Keep this code: it identifies your request with ANGA.",
    summary: "Summary of your request",
    summaryServices: "Services",
  },
  es: {
    heading: "Limpiezas adicionales",
    intro: "Opcional: agrega los trabajos que quieras combinar con tus servicios.",
    groups: {
      kitchen: "Cocina y electrodomésticos",
      interiors: "Interiores",
      deep: "Limpieza profunda",
      special: "Limpiezas especiales",
      other: "Otras áreas",
    },
    items: {
      oven: { label: "Limpieza de hornos", description: "Interior, rejillas y vidrio del horno." },
      fridge: { label: "Limpieza de neveras y refrigeradores", description: "Interior, estantes y cajones." },
      appliances: { label: "Limpieza de electrodomésticos", description: "Microondas, lavavajillas, campana y otros aparatos." },
      cabinets_inside: { label: "Interiores de armarios", description: "Estantes y cajones, una vez vacíos." },
      walls_doors: { label: "Paredes y puertas", description: "Manchas y marcas en paredes, puertas y marcos." },
      baseboards: { label: "Zócalos y rodapiés", description: "Limpieza del polvo y lavado de zócalos." },
      deep_bathrooms: { label: "Limpieza profunda de baños", description: "Juntas, sarro, ducha, bañera e inodoro." },
      hard_to_reach: { label: "Áreas difíciles de alcanzar", description: "Detrás de muebles, encima de armarios, rincones y zonas altas." },
      post_move: { label: "Después de una mudanza", description: "Vivienda vacía que debe quedar limpia." },
      post_construction: { label: "Después de construcción o renovación", description: "Polvo fino y residuos de obra." },
      basement: { label: "Sótanos", description: "Pisos, superficies y zonas de almacenamiento." },
      garage: { label: "Garajes", description: "Piso, superficies y zonas de almacenamiento." },
    },
    notes: "Precisiones sobre estos trabajos",
    notesHelp: "Dimensiones, cantidad, estado del espacio, accesos o condiciones especiales.",
    notesPlaceholder: "ej. 2 hornos, garaje doble, sótano de unos 60 m²",
    photosTitle: "Fotos para las limpiezas adicionales",
    photosHelp: "Agrega fotos de los espacios o aparatos para ayudarnos a evaluar el trabajo.",
    reviewLabel: "Limpiezas adicionales",
    reference: "Tu código de referencia",
    referenceHelp: "Guarda este código: identifica tu solicitud ante ANGA.",
    summary: "Resumen de tu solicitud",
    summaryServices: "Servicios",
  },
};
