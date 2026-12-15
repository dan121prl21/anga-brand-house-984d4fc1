import { Check } from "lucide-react";
import { get, type Path, type UseFormReturn } from "react-hook-form";
import { PhotoPicker } from "@/components/site/photo-picker";
import {
  emptyDetails,
  windowTypes,
  type QuoteDetails,
} from "@/data/quote-details";
import type { ServiceCategory } from "@/data/services";
import { details } from "@/i18n/details";
import type { Lang } from "@/lib/types";
import type { QuoteFormInput, QuoteFormOutput } from "@/lib/validations/quote";

type Form = UseFormReturn<QuoteFormInput, unknown, QuoteFormOutput>;
type Spec = {
  path: Path<QuoteFormInput>;
  kind: "select" | "text" | "number" | "textarea";
  required?: true;
  wide?: true;
  /** Shown only for this answer of another question of the same group. */
  onlyIf?: (answers: QuoteDetails) => boolean;
};

// The questions of each service, in the order they are asked. Only the groups of the services
// chosen are rendered, so nobody is asked about a service they did not select.
const specs: Record<ServiceCategory, Spec[]> = {
  residential: [
    { path: "details.residential.cleaning_type", kind: "select", required: true },
    { path: "details.residential.dwelling", kind: "select", required: true },
    {
      path: "details.residential.stories",
      kind: "select",
      required: true,
      onlyIf: (answers) => answers.residential.dwelling === "house",
    },
    { path: "details.residential.bedrooms", kind: "number" },
    { path: "details.residential.bathrooms", kind: "number" },
  ],
  commercial: [
    { path: "details.commercial.space_type", kind: "select", required: true },
    {
      path: "details.commercial.space_other",
      kind: "text",
      required: true,
      onlyIf: (answers) => answers.commercial.space_type === "other",
    },
    { path: "details.commercial.area", kind: "text", required: true },
    { path: "details.commercial.levels", kind: "number" },
    { path: "details.commercial.schedule", kind: "select" },
  ],
  windows: [
    { path: "details.windows.height", kind: "select", required: true },
    { path: "details.windows.height_note", kind: "text" },
    { path: "details.windows.size", kind: "select", required: true },
    { path: "details.windows.dimensions", kind: "text" },
    { path: "details.windows.count", kind: "number" },
    { path: "details.windows.access", kind: "select", required: true },
    { path: "details.windows.access_note", kind: "textarea", wide: true },
  ],
  gutters: [
    { path: "details.gutters.building", kind: "text" },
    { path: "details.gutters.stories", kind: "select", required: true },
    { path: "details.gutters.height", kind: "text" },
    { path: "details.gutters.length", kind: "text" },
    { path: "details.gutters.dimensions", kind: "text" },
    { path: "details.gutters.sections", kind: "number" },
    { path: "details.gutters.roof", kind: "text" },
    { path: "details.gutters.access", kind: "select", required: true },
    { path: "details.gutters.notes", kind: "textarea", wide: true },
  ],
};

function fieldId(path: string) {
  return `quote-${path.replaceAll(".", "-")}`;
}

function CheckGroup<T extends string>({
  legend,
  options,
  labels,
  selected,
  onToggle,
  required,
  error,
  id,
}: {
  legend: string;
  options: readonly T[];
  labels: Record<string, string>;
  selected: readonly T[];
  onToggle: (option: T) => void;
  required: boolean;
  error: string | null;
  id: string;
}) {
  return (
    <fieldset className="task-fieldset detail-checks" aria-describedby={error ? `${id}-error` : undefined}>
      <legend>
        {legend}
        {required && <b aria-hidden="true"> *</b>}
      </legend>
      <div className="task-grid">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <label className={`task-choice${checked ? " is-selected" : ""}`} key={option}>
              <input type="checkbox" checked={checked} onChange={() => onToggle(option)} />
              <span className="task-check" aria-hidden="true">
                {checked && <Check />}
              </span>
              <span>{labels[option] ?? option}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <small className="field-error" id={`${id}-error`} role="alert">
          {error}
        </small>
      )}
    </fieldset>
  );
}

function toggled<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
}

export function QuoteDetailFields({
  lang,
  groups,
  form,
  messages,
  busy,
}: {
  lang: Lang;
  groups: readonly ServiceCategory[];
  form: Form;
  messages: { required: string; select: string };
  busy: boolean;
}) {
  const copy = details[lang];
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = form;
  const answers = watch("details") ?? emptyDetails;
  const hasError = (path: string) => Boolean(get(errors, path));

  return (
    <div className="detail-groups">
      <div className="detail-groups-heading">
        <h4>{copy.sectionHeading}</h4>
        <p>{copy.sectionIntro}</p>
      </div>
      {groups.map((group) => {
        const labels: Record<string, string> = copy.fields[group];
        return (
          <fieldset className="detail-group" key={group} data-detail-group={group}>
            <legend>{copy.groupTitles[group]}</legend>
            {group === "windows" && (
              <CheckGroup
                id="quote-details-windows-types"
                legend={copy.fields.windows.types}
                options={windowTypes}
                labels={copy.options["windows.types"] ?? {}}
                selected={answers.windows.types}
                required
                error={hasError("details.windows.types") ? messages.select : null}
                onToggle={(option) =>
                  setValue("details.windows.types", toggled(answers.windows.types, option), {
                    shouldDirty: true,
                    shouldValidate: hasError("details.windows.types"),
                  })
                }
              />
            )}
            <div className="form-grid">
              {specs[group].map((spec) => {
                if (spec.onlyIf && !spec.onlyIf(answers)) return null;
                const field = spec.path.split(".").pop() ?? "";
                const key = `${group}.${field}`;
                const id = fieldId(spec.path);
                const invalid = hasError(spec.path);
                const options = copy.options[key];
                const described = invalid ? `${id}-error` : undefined;
                return (
                  <label className={`field${spec.wide ? " field-wide" : ""}`} key={spec.path}>
                    <span>
                      {labels[field]}
                      {spec.required ? (
                        <b aria-hidden="true">*</b>
                      ) : (
                        <em className="field-optional">({copy.optional})</em>
                      )}
                    </span>
                    {spec.kind === "select" && options ? (
                      <select
                        id={id}
                        {...register(spec.path)}
                        aria-invalid={invalid}
                        aria-describedby={described}
                        aria-required={spec.required}
                      >
                        <option value="">{copy.choose}</option>
                        {Object.entries(options).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : spec.kind === "textarea" ? (
                      <textarea id={id} rows={3} maxLength={500} {...register(spec.path)} />
                    ) : (
                      <input
                        id={id}
                        {...register(spec.path)}
                        inputMode={spec.kind === "number" ? "numeric" : undefined}
                        maxLength={spec.kind === "number" ? 20 : 120}
                        placeholder={copy.placeholders[key]}
                        autoComplete="off"
                        aria-invalid={invalid}
                        aria-describedby={described}
                        aria-required={spec.required}
                      />
                    )}
                    {invalid && (
                      <small id={`${id}-error`} className="field-error">
                        {spec.kind === "select" ? messages.select : messages.required}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>
            {/* Oven, fridge and cabinets are now part of the additional cleanings section. */}
            {(group === "commercial" || group === "windows" || group === "gutters") && (
              <PhotoPicker lang={lang} group={group} disabled={busy} />
            )}
          </fieldset>
        );
      })}
    </div>
  );
}
