import { z } from 'zod'
import {
  frequencies,
  legacyCategoryFor,
  legacyServiceFor,
  legacyServiceIds,
  legacyServices,
  serviceCategoryById,
  serviceCategories,
  serviceIds,
  tasksByCategory,
  tasksByService,
  taskIds,
  type SelectedService,
  type ServiceId,
  type TaskId,
} from '@/data/services'
import { extraIds, sanitizeExtras } from '@/data/extras'
import { specificIssues } from '@/data/specific-details'
import {
  MAX_PHOTOS_PER_GROUP,
  MAX_PHOTO_BYTES,
  accessLevels,
  cleaningTypes,
  commercialSpaces,
  detailIssues,
  dwellings,
  houseStories,
  emptyDetails,
  gutterStories,
  photoGroups,
  photoGroupsFor,
  residentialExtras,
  schedules,
  windowHeights,
  windowSizes,
  windowTypes,
} from '@/data/quote-details'

const taskSchema = z.enum(taskIds)
const serviceSchema = z.enum(serviceIds)
const categorySchema = z.enum(serviceCategories)

function choice<const T extends readonly [string, ...string[]]>(values: T) {
  return z.union([z.literal(''), z.enum(values)])
}
const text = (max: number) => z.string().trim().max(max)

export const detailsSchema = z.object({
  residential: z.object({
    cleaning_type: choice(cleaningTypes),
    dwelling: choice(dwellings),
    stories: choice(houseStories),
    bedrooms: text(20),
    bathrooms: text(20),
    extras: z.array(z.enum(residentialExtras)).max(residentialExtras.length),
    extras_other: text(200),
  }),
  commercial: z.object({
    space_type: choice(commercialSpaces),
    space_other: text(120),
    area: text(120),
    levels: text(20),
    schedule: choice(schedules),
  }),
  windows: z.object({
    types: z.array(z.enum(windowTypes)).max(windowTypes.length),
    height: choice(windowHeights),
    height_note: text(120),
    size: choice(windowSizes),
    dimensions: text(200),
    count: text(20),
    access: choice(accessLevels),
    access_note: text(500),
  }),
  gutters: z.object({
    building: text(120),
    stories: choice(gutterStories),
    height: text(120),
    length: text(120),
    dimensions: text(200),
    sections: text(20),
    roof: text(200),
    access: choice(accessLevels),
    notes: text(1000),
  }),
})

// A photo already uploaded to the private bucket, inside the folder of this request.
export const photoPathPattern = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|heif)$/
export const photoSchema = z.object({
  group: z.enum(photoGroups),
  path: z.string().regex(photoPathPattern),
  name: z.string().trim().min(1).max(200),
  size: z.number().int().positive().max(MAX_PHOTO_BYTES),
})

const commonFields = {
  request_id: z.uuid().optional(),
  details: detailsSchema.optional().default(emptyDetails),
  photos: z.array(photoSchema).max(MAX_PHOTOS_PER_GROUP * photoGroups.length).optional().default([]),
  // Additional cleanings: optional, each one once.
  extras: z.array(z.enum(extraIds)).max(extraIds.length * 2).optional().default([]).transform((value) => sanitizeExtras(value)),
  extras_notes: z.string().trim().max(1000).optional().default(''),
  // Answers for the specific services chosen: one group of short texts per service.
  extras_details: z.partialRecord(z.enum(extraIds), z.record(z.string().max(40), z.string().trim().max(500))).optional().default({}),
  client_type: z.enum(['individual', 'business']).optional().default('individual'),
  full_name: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().max(254).pipe(z.email()),
  phone: z.string().trim().min(7).max(40),
  location: z.string().trim().min(2).max(200),
  space_size: z.string().trim().max(120).optional().default(''),
  frequency: z.enum(frequencies),
  preferred_date: z.union([z.literal(''), z.iso.date()]).optional().default(''),
  message: z.string().trim().min(10).max(3000),
  consent: z.boolean().refine((value) => value, 'Consent is required'),
  website: z.string().max(200).optional().default(''),
  language: z.enum(['fr', 'en', 'es']),
}

const selectedServiceSchema = z.object({
  id: serviceSchema,
  category: categorySchema,
  tasks: z.array(taskSchema).max(10),
})

export const quoteFormSchema = z.object({
  ...commonFields,
  selected_services: z.array(selectedServiceSchema).max(serviceIds.length),
}).superRefine((value, context) => {
  // A request needs at least one service: a main one, a specific one, or both.
  if (value.selected_services.length + value.extras.length === 0) {
    context.addIssue({ code: 'custom', path: ['selected_services'], message: 'At least one service is required' })
  }
  for (const issue of specificIssues(value.extras_details, value.extras)) {
    context.addIssue({ code: 'custom', path: ['extras_details', issue.id, issue.key], message: 'required' })
  }
  const seenServices = new Set<ServiceId>()
  for (const [index, selection] of value.selected_services.entries()) {
    if (seenServices.has(selection.id)) {
      context.addIssue({ code: 'custom', path: ['selected_services', index, 'id'], message: 'Duplicate service' })
    }
    seenServices.add(selection.id)

    if (serviceCategoryById[selection.id] !== selection.category) {
      context.addIssue({ code: 'custom', path: ['selected_services', index, 'category'], message: 'Service category does not match' })
    }

    const seenTasks = new Set<TaskId>()
    for (const task of selection.tasks) {
      if (seenTasks.has(task)) {
        context.addIssue({ code: 'custom', path: ['selected_services', index, 'tasks'], message: 'Duplicate task' })
      }
      seenTasks.add(task)
      if (!tasksByService[selection.id].includes(task)) {
        context.addIssue({ code: 'custom', path: ['selected_services', index, 'tasks'], message: 'Task is not available for this service' })
      }
    }
  }

  // Each service chosen brings its own required answers; the others are never asked for.
  const selected = value.selected_services as SelectedService[]
  for (const issue of detailIssues(value.details, selected)) {
    context.addIssue({ code: 'custom', path: ['details', ...issue.path], message: 'required' })
  }
  const allowedGroups = photoGroupsFor(selected, value.extras)
  for (const [index, photo] of value.photos.entries()) {
    if (!allowedGroups.includes(photo.group)) {
      context.addIssue({ code: 'custom', path: ['photos', index, 'group'], message: 'Photo does not match the services' })
    }
    if (!value.request_id || !photo.path.startsWith(`${value.request_id}/`)) {
      context.addIssue({ code: 'custom', path: ['photos', index, 'path'], message: 'Photo does not belong to this request' })
    }
    if (value.photos.filter((item) => item.group === photo.group).length > MAX_PHOTOS_PER_GROUP) {
      context.addIssue({ code: 'custom', path: ['photos', index], message: 'Too many photos' })
    }
  }
})

const legacyQuoteSchema = z.object({
  ...commonFields,
  category: z.enum(['residential', 'commercial', 'specialized']),
  service: z.enum(legacyServiceIds),
  requested_tasks: z.array(taskSchema).max(15).default([]),
}).superRefine((value, context) => {
  if (!legacyServices[value.category].includes(value.service)) {
    context.addIssue({ code: 'custom', path: ['service'], message: 'Service does not match category' })
  }

  const allowedTasks = value.category === 'specialized'
    ? [...tasksByCategory.windows, ...tasksByCategory.gutters]
    : tasksByCategory[value.category]
  for (const [index, task] of value.requested_tasks.entries()) {
    if (!allowedTasks.includes(task)) {
      context.addIssue({ code: 'custom', path: ['requested_tasks', index], message: 'Task does not match category' })
    }
  }
})

type LegacyQuote = z.output<typeof legacyQuoteSchema>

function makeSelection(id: ServiceId, tasks: TaskId[] = []): SelectedService {
  return { id, category: serviceCategoryById[id], tasks }
}

function normalizeLegacySelection(value: LegacyQuote): SelectedService[] {
  if (value.category === 'specialized') {
    const windows = value.requested_tasks.filter((task) => task === 'interior_windows' || task === 'exterior_windows')
    const gutters = value.requested_tasks.filter((task) => task === 'gutters' || task === 'downspouts')
    const selected: SelectedService[] = []

    if (windows.length) {
      selected.push(...windows.map((task) => makeSelection(task === 'interior_windows' ? 'interior_windows' : 'exterior_windows')))
    } else if (gutters.length === 0 && value.service === 'windows') {
      selected.push(makeSelection('interior_windows'), makeSelection('exterior_windows'))
    }

    if (gutters.length) {
      selected.push(...gutters.map((task) => makeSelection(task === 'gutters' ? 'gutter_cleaning' : 'downspout_cleaning')))
    } else if (windows.length === 0 && value.service === 'gutters') {
      selected.push(makeSelection('gutter_cleaning'), makeSelection('downspout_cleaning'))
    }

    return selected
  }

  const service: ServiceId | undefined = serviceIds.find((id) => id === value.service)
  return service ? [makeSelection(service, value.requested_tasks)] : []
}

function collectTasks(selections: SelectedService[]): TaskId[] {
  return [...new Set(selections.flatMap((selection) => {
    if (selection.id === 'interior_windows') return ['interior_windows' as const]
    if (selection.id === 'exterior_windows') return ['exterior_windows' as const]
    if (selection.id === 'gutter_cleaning') return ['gutters' as const]
    if (selection.id === 'downspout_cleaning') return ['downspouts' as const]
    return selection.tasks
  }))]
}

function legacyFields(selections: SelectedService[]) {
  const primary = selections[0]
  // Only specific services were chosen: the request has no main space.
  if (!primary) {
    return { category: 'specific' as const, service: 'specific' as const, selected_services: selections, requested_tasks: [] as TaskId[] }
  }
  return {
    category: legacyCategoryFor[primary.category],
    service: legacyServiceFor[primary.id],
    selected_services: selections,
    requested_tasks: collectTasks(selections),
  }
}

export const quoteSchema = z.union([quoteFormSchema, legacyQuoteSchema]).transform((value) => {
  const selectedServices = 'selected_services' in value
    ? value.selected_services as SelectedService[]
    : normalizeLegacySelection(value)

  return {
    ...value,
    ...legacyFields(selectedServices),
  }
})

export type QuoteFormInput = z.input<typeof quoteFormSchema>
export type QuoteFormOutput = z.output<typeof quoteFormSchema>
export type QuoteSubmission = z.output<typeof quoteSchema>
