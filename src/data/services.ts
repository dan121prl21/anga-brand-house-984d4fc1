export const serviceCategories = ['residential', 'commercial', 'windows', 'gutters'] as const
export type ServiceCategory = (typeof serviceCategories)[number]

export const services = {
  residential: ['houses', 'apartments'],
  commercial: ['offices', 'supermarkets'],
  windows: ['interior_windows', 'exterior_windows'],
  gutters: ['gutter_cleaning', 'downspout_cleaning'],
} as const

export type ServiceId = (typeof services)[ServiceCategory][number]
export const serviceIds = [
  'houses',
  'apartments',
  'offices',
  'supermarkets',
  'interior_windows',
  'exterior_windows',
  'gutter_cleaning',
  'downspout_cleaning',
] as const satisfies readonly ServiceId[]

export const serviceCategoryById: Record<ServiceId, ServiceCategory> = {
  houses: 'residential',
  apartments: 'residential',
  offices: 'commercial',
  supermarkets: 'commercial',
  interior_windows: 'windows',
  exterior_windows: 'windows',
  gutter_cleaning: 'gutters',
  downspout_cleaning: 'gutters',
}

export const serviceLabels = {
  fr: {
    houses: 'Maisons',
    apartments: 'Appartements',
    offices: 'Bureaux',
    supermarkets: 'Supermarchés',
    interior_windows: 'Fenêtres intérieures',
    exterior_windows: 'Fenêtres extérieures',
    gutter_cleaning: 'Nettoyage des gouttières',
    downspout_cleaning: 'Nettoyage des descentes pluviales',
  },
  en: {
    houses: 'Houses',
    apartments: 'Apartments',
    offices: 'Offices',
    supermarkets: 'Supermarkets',
    interior_windows: 'Interior windows',
    exterior_windows: 'Exterior windows',
    gutter_cleaning: 'Gutter cleaning',
    downspout_cleaning: 'Downspout cleaning',
  },
  es: {
    houses: 'Casas',
    apartments: 'Apartamentos',
    offices: 'Oficinas',
    supermarkets: 'Supermercados',
    interior_windows: 'Ventanas interiores',
    exterior_windows: 'Ventanas exteriores',
    gutter_cleaning: 'Limpieza de canaletas',
    downspout_cleaning: 'Limpieza de bajantes',
  },
} as const

export const taskIds = [
  'kitchen',
  'bathrooms',
  'living_areas',
  'bedrooms',
  'floors',
  'dusting',
  'common_areas',
  'meeting_rooms',
  'restrooms',
  'breakrooms',
  'high_touch_surfaces',
  'interior_windows',
  'exterior_windows',
  'gutters',
  'downspouts',
] as const
export type TaskId = (typeof taskIds)[number]

const residentialTasks = ['kitchen', 'bathrooms', 'living_areas', 'bedrooms', 'floors', 'dusting'] as const satisfies readonly TaskId[]
const commercialTasks = ['common_areas', 'meeting_rooms', 'restrooms', 'breakrooms', 'floors', 'dusting', 'high_touch_surfaces'] as const satisfies readonly TaskId[]
const windowTasks = ['interior_windows', 'exterior_windows'] as const satisfies readonly TaskId[]
const gutterTasks = ['gutters', 'downspouts'] as const satisfies readonly TaskId[]

export const tasksByService: Record<ServiceId, readonly TaskId[]> = {
  houses: residentialTasks,
  apartments: residentialTasks,
  offices: commercialTasks,
  supermarkets: commercialTasks,
  interior_windows: [],
  exterior_windows: [],
  gutter_cleaning: [],
  downspout_cleaning: [],
}

export const tasksByCategory: Record<ServiceCategory, readonly TaskId[]> = {
  residential: residentialTasks,
  commercial: commercialTasks,
  windows: windowTasks,
  gutters: gutterTasks,
}

export const frequencies = ['once', 'weekly', 'biweekly', 'monthly', 'tbd'] as const
export type Frequency = (typeof frequencies)[number]

export const categoryLabels = {
  fr: { residential: 'Résidentiel', commercial: 'Commercial', windows: 'Fenêtres', gutters: 'Gouttières' },
  en: { residential: 'Residential', commercial: 'Commercial', windows: 'Windows', gutters: 'Gutters' },
  es: { residential: 'Residencial', commercial: 'Comercial', windows: 'Ventanas', gutters: 'Canaletas' },
} as const

export const legacyCategories = ['residential', 'commercial', 'specialized'] as const
export type QuoteCategory = (typeof legacyCategories)[number]
export const serviceCategoriesByQuoteCategory: Record<QuoteCategory, readonly ServiceCategory[]> = {
  residential: ['residential'],
  commercial: ['commercial'],
  specialized: ['windows', 'gutters'],
}
export const legacyServiceIds = ['houses', 'apartments', 'offices', 'supermarkets', 'windows', 'gutters'] as const
export type LegacyServiceId = (typeof legacyServiceIds)[number]

export const legacyServices: Record<QuoteCategory, readonly LegacyServiceId[]> = {
  residential: ['houses', 'apartments'],
  commercial: ['offices', 'supermarkets'],
  specialized: ['windows', 'gutters'],
}

export const legacyServiceFor: Record<ServiceId, LegacyServiceId> = {
  houses: 'houses',
  apartments: 'apartments',
  offices: 'offices',
  supermarkets: 'supermarkets',
  interior_windows: 'windows',
  exterior_windows: 'windows',
  gutter_cleaning: 'gutters',
  downspout_cleaning: 'gutters',
}

export const legacyCategoryFor: Record<ServiceCategory, QuoteCategory> = {
  residential: 'residential',
  commercial: 'commercial',
  windows: 'specialized',
  gutters: 'specialized',
}

export type SelectedService = {
  id: ServiceId
  category: ServiceCategory
  tasks: TaskId[]
}
