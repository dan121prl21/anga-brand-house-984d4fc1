import { get, type Path, type UseFormReturn } from "react-hook-form";
import { PhotoPicker } from "@/components/site/photo-picker";
import type { ExtraId } from "@/data/extras";
import { specificFields } from "@/data/specific-details";
import { details } from "@/i18n/details";
import { extras as extrasCopy } from "@/i18n/extras";
import { specific } from "@/i18n/specific";
import type { Lang } from "@/lib/types";
import type { QuoteFormInput, QuoteFormOutput } from "@/lib/validations/quote";

type Form = UseFormReturn<QuoteFormInput, unknown, QuoteFormOutput>;

/** The questions of each specific service chosen; a service that was not chosen asks nothing. */
export function SpecificDetailFields({
  lang,
  chosen,
  form,
  messages,
  busy,
}: {
  lang: Lang;
  chosen: readonly ExtraId[];
  form: Form;
  messages: { required: string; select: string };
  busy: boolean;
}) {
  const copy = specific[lang];
  const base = details[lang];
  const {
    register,
    watch,
    formState: { errors },
  } = form;
  if (chosen.length === 0) return null;
  return (
    <div className="detail-groups">
      <div className="detail-groups-heading">
        <h4>{copy.detailsHeading}</h4>
        <p>{copy.detailsIntro}</p>
      </div>
      {chosen.map((id) => (
        <fieldset className="detail-group" key={id} data-detail-group={`specific-${id}`}>
          <legend>{extrasCopy[lang].items[id].label}</legend>
          <div className="form-grid">
            {specificFields[id].map((field) => {
              const path = `extras_details.${id}.${field.key}` as Path<QuoteFormInput>;
              const inputId = `quote-specific-${id}-${field.key}`;
              const invalid = Boolean(get(errors, path));
              const value = watch(path);
              const typed = typeof value === "string" && value.trim() !== "";
              const described = invalid ? `${inputId}-error` : undefined;
              return (
                <label className={`field${field.key === "notes" || field.kind === "text" ? " field-wide" : ""}`} key={field.key}>
                  <span>
                    {copy.fields[field.key] ?? field.key}
                    {field.required ? <b aria-hidden="true">*</b> : <em className="field-optional">({base.optional})</em>}
                  </span>
                  {field.kind === "select" ? (
                    <select id={inputId} {...register(path)} aria-invalid={invalid} aria-describedby={described} aria-required={field.required}>
                      <option value="">{base.choose}</option>
                      {(field.options ?? []).map((option) => (
                        <option key={option} value={option}>
                          {copy.options[option] ?? option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={inputId}
                      {...register(path)}
                      inputMode={field.kind === "number" ? "numeric" : undefined}
                      maxLength={field.kind === "number" ? 3 : 300}
                      autoComplete="off"
                      aria-invalid={invalid}
                      aria-describedby={described}
                      aria-required={field.required}
                    />
                  )}
                  {invalid && (
                    <small id={`${inputId}-error`} className="field-error">
                      {field.kind === "select" ? messages.select : field.kind === "number" && typed ? copy.invalidNumber : messages.required}
                    </small>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <PhotoPicker lang={lang} group="extras" disabled={busy} />
    </div>
  );
}
