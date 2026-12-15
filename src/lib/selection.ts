import {
  legacyCategories,
  legacyCategoryFor,
  legacyServiceFor,
  legacyServiceIds,
  legacyServices,
  serviceCategoryById,
  serviceIds,
  services,
  taskIds,
  tasksByService,
  type LegacyServiceId,
  type QuoteCategory,
  type SelectedService,
  type ServiceCategory,
  type ServiceId,
  type TaskId,
} from "@/data/services";

// Step 1 picks a QuoteCategory, step 2 a SpaceId, step 3 one or more options of that space.
// The stored value stays the SelectedService[] the quote form and the database already use.
export type SpaceId = LegacyServiceId;
export type TaskSpaceId = "houses" | "apartments" | "offices" | "supermarkets";
export type OptionId = TaskId | ServiceId;

export const spacesByCategory: Record<QuoteCategory, readonly SpaceId[]> = legacyServices;

export const optionsBySpace: Record<SpaceId, readonly OptionId[]> = {
  houses: tasksByService.houses,
  apartments: tasksByService.apartments,
  offices: tasksByService.offices,
  supermarkets: tasksByService.supermarkets,
  windows: services.windows,
  gutters: services.gutters,
};

export function isQuoteCategory(value: string): value is QuoteCategory {
  return (legacyCategories as readonly string[]).includes(value);
}
export function isSpaceId(value: string): value is SpaceId {
  return (legacyServiceIds as readonly string[]).includes(value);
}
export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === "string" && (serviceIds as readonly string[]).includes(value);
}
export function isTaskId(value: unknown): value is TaskId {
  return typeof value === "string" && (taskIds as readonly string[]).includes(value);
}
export function isTaskSpace(space: SpaceId): space is TaskSpaceId {
  return space !== "windows" && space !== "gutters";
}
export function categoryOfSpace(space: SpaceId): QuoteCategory {
  return isTaskSpace(space) ? legacyCategoryFor[serviceCategoryById[space]] : "specialized";
}
export function serviceCategoryOfSpace(space: SpaceId): ServiceCategory {
  return isTaskSpace(space) ? serviceCategoryById[space] : space;
}
export function spaceBelongsTo(category: QuoteCategory, space: string): space is SpaceId {
  return (spacesByCategory[category] as readonly string[]).includes(space);
}

export function isOptionSelected(
  selection: readonly SelectedService[],
  space: SpaceId,
  option: OptionId,
): boolean {
  if (isTaskSpace(space)) {
    return selection.some(
      (item) => item.id === space && (item.tasks as readonly string[]).includes(option),
    );
  }
  return selection.some((item) => item.id === option);
}

export function toggleOption(
  selection: readonly SelectedService[],
  space: SpaceId,
  option: OptionId,
): SelectedService[] {
  if (!(optionsBySpace[space] as readonly string[]).includes(option)) return [...selection];

  if (isTaskSpace(space)) {
    if (!isTaskId(option)) return [...selection];
    const task = option;
    const existing = selection.find((item) => item.id === space);
    if (!existing) {
      return [...selection, { id: space, category: serviceCategoryById[space], tasks: [task] }];
    }
    const tasks = existing.tasks.includes(task)
      ? existing.tasks.filter((item) => item !== task)
      : [...existing.tasks, task];
    // A space with no service left is no longer part of the request.
    if (tasks.length === 0) return selection.filter((item) => item.id !== space);
    return selection.map((item) => (item.id === space ? { ...item, tasks } : item));
  }

  if (!isServiceId(option)) return [...selection];
  const service = option;
  if (selection.some((item) => item.id === service)) {
    return selection.filter((item) => item.id !== service);
  }
  return [...selection, { id: service, category: serviceCategoryById[service], tasks: [] }];
}

export type SummaryItem = { category: QuoteCategory; space: SpaceId; option: OptionId };

export function summaryItems(selection: readonly SelectedService[]): SummaryItem[] {
  return selection.flatMap((item): SummaryItem[] => {
    const space = legacyServiceFor[item.id];
    const category = legacyCategoryFor[item.category];
    if (isTaskSpace(space)) return item.tasks.map((task) => ({ category, space, option: task }));
    return [{ category, space, option: item.id }];
  });
}

export function countSelected(selection: readonly SelectedService[]): number {
  return summaryItems(selection).length;
}
export function countInSpace(selection: readonly SelectedService[], space: SpaceId): number {
  return summaryItems(selection).filter((item) => item.space === space).length;
}
export function countInCategory(
  selection: readonly SelectedService[],
  category: QuoteCategory,
): number {
  return summaryItems(selection).filter((item) => item.category === category).length;
}

/** Rebuilds a stored selection, dropping anything the catalogue does not define. */
export function sanitizeSelection(value: unknown): SelectedService[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<ServiceId>();
  return value.flatMap((entry): SelectedService[] => {
    if (!entry || typeof entry !== "object") return [];
    const id: unknown = Reflect.get(entry, "id");
    if (!isServiceId(id)) return [];
    const service = id;
    if (seen.has(service)) return [];
    const rawTasks: unknown = Reflect.get(entry, "tasks");
    const tasks = Array.isArray(rawTasks)
      ? [
          ...new Set(
            rawTasks.filter(
              (task): task is TaskId => isTaskId(task) && tasksByService[service].includes(task),
            ),
          ),
        ]
      : [];
    seen.add(service);
    return [{ id: service, category: serviceCategoryById[service], tasks }];
  });
}

/** Where a legacy ?category=&service= link lands in the step-by-step flow. */
export function presetTarget(
  category?: string,
  service?: string,
): { category: QuoteCategory; space?: SpaceId } | null {
  if (service) {
    const space = isSpaceId(service)
      ? service
      : isServiceId(service)
        ? legacyServiceFor[service]
        : null;
    if (space) return { category: categoryOfSpace(space), space };
  }
  if (category === "windows" || category === "gutters") {
    return { category: "specialized", space: category };
  }
  if (category && isQuoteCategory(category)) return { category };
  return null;
}
