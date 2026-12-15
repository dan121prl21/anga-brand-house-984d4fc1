import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { ArrowRight, Check, LoaderCircle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { QuoteDetailFields } from '@/components/site/quote-detail-fields'
import { SpecificDetailFields } from '@/components/site/specific-detail-fields'
import type { ExtraId } from '@/data/extras'
import { pruneSpecific } from '@/data/specific-details'
import { specific } from '@/i18n/specific'
import { specificLabel, specificSections } from '@/lib/specific-labels'
import { detailGroups, emptyDetails, photoGroupsFor, pruneDetails, withSelectionDefaults } from '@/data/quote-details'
import { content } from '@/i18n/content'
import { details as detailsCopy } from '@/i18n/details'
import { supabase } from '@/integrations/supabase/client'
import { detailSections } from '@/lib/detail-labels'
import { currentRequestId, markUploaded, readPhotos, resetRequest, usePhotos } from '@/lib/photo-store'
import { frequencies, legacyCategoryFor, legacyServiceFor, serviceLabels, tasksByService, type SelectedService, type TaskId } from '@/data/services'
import { flow } from '@/i18n/flow'
import { categoryLabel, spaceLabel } from '@/lib/labels'
import { isTaskSpace } from '@/lib/selection'
import { createPhotoUploads, submitQuote } from '@/lib/quotes.functions'
import { detailsSchema, quoteFormSchema, type QuoteFormInput, type QuoteFormOutput } from '@/lib/validations/quote'
import type { Lang } from '@/lib/types'

type SiteCopy = (typeof content)[Lang]

type Props = {
  lang: Lang
  copy: SiteCopy
  selectedServices: SelectedService[]
  onSelectionChange: (selection: SelectedService[]) => void
  extras: ExtraId[]
  onExtrasChange: (extras: ExtraId[]) => void
  onBackToSelection: () => void
  onStart: () => void
  onSuccess: (result: { reference: string | null }) => void
}

const quoteDraftStorageKey = 'anga-quote-draft-v1'
const PHOTO_BUCKET = 'quote-photos'

class PhotoUploadError extends Error {}

function errorId(name: string) {
  return `quote-${name}-error`
}

/** Keeps only text answers from a saved draft of the specific services. */
function pruneSpecificDraft(value: unknown): Record<string, Record<string, string>> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const result: Record<string, Record<string, string>> = {}
  for (const [id, group] of Object.entries(value)) {
    if (!group || typeof group !== 'object' || Array.isArray(group)) continue
    const answers: Record<string, string> = {}
    for (const [key, answer] of Object.entries(group)) {
      if (typeof answer === 'string') answers[key] = answer.slice(0, 500)
    }
    result[id] = answers
  }
  return result
}

function draftString(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.slice(0, maxLength) : ''
}

export function QuoteForm({ lang, copy, selectedServices, onSelectionChange, extras, onExtrasChange, onBackToSelection, onStart, onSuccess }: Props) {
  const special = specific[lang]
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [draftReady, setDraftReady] = useState(false)
  const [sent, setSent] = useState(false)
  const [upload, setUpload] = useState<{ done: number; total: number } | null>(null)
  const sendQuote = useServerFn(submitQuote)
  const prepareUploads = useServerFn(createPhotoUploads)
  const photos = usePhotos()
  const extra = detailsCopy[lang]
  const text = flow[lang]
  const started = useRef(false)
  const submittedSuccessfully = useRef(false)
  const formDefaults: QuoteFormInput = {
    full_name: '',
    company: '',
    email: '',
    phone: '',
    selected_services: selectedServices,
    details: withSelectionDefaults(emptyDetails, selectedServices),
    extras,
    extras_details: {},
    client_type: 'individual',
    location: '',
    space_size: '',
    frequency: 'tbd',
    preferred_date: '',
    message: '',
    consent: false,
    website: '',
    language: lang,
  }
  const form = useForm<QuoteFormInput, unknown, QuoteFormOutput>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: formDefaults,
    mode: 'onBlur',
  })
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = form

  const currentFrequency = watch('frequency')
  const selectedTasks = [...new Set(selectedServices.flatMap((service) => service.tasks))]
  const selectedCount = selectedServices.reduce((total, service) => total + Math.max(service.tasks.length, 1), 0) + extras.length
  const taskOptions = [...new Set(selectedServices.flatMap((service) => tasksByService[service.id]))]

  // Restores the visitor's unsent answers once per language.
  const restoreDraft = useEffectEvent(() => {
    try {
      const serialized = window.sessionStorage.getItem(quoteDraftStorageKey)
      if (serialized) {
        const parsed: unknown = JSON.parse(serialized)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const draft: Record<string, unknown> = Object.fromEntries(Object.entries(parsed))
          const rawFrequency = draft['frequency']
          const frequency = frequencies.find((item) => item === rawFrequency) ?? formDefaults.frequency
          const savedDetails = detailsSchema.safeParse(draft['details'])
          const savedSpecific = draft['extras_details']
          reset({
            ...formDefaults,
            extras_details: pruneSpecificDraft(savedSpecific),
            client_type: draft['client_type'] === 'business' ? 'business' : 'individual',
            details: withSelectionDefaults(savedDetails.success ? savedDetails.data : emptyDetails, selectedServices),
            full_name: draftString(draft['full_name'], 120),
            company: draftString(draft['company'], 160),
            email: draftString(draft['email'], 254),
            phone: draftString(draft['phone'], 40),
            location: draftString(draft['location'], 200),
            space_size: draftString(draft['space_size'], 120),
            frequency,
            preferred_date: draftString(draft['preferred_date'], 10),
            message: draftString(draft['message'], 3000),
            consent: draft['consent'] === true,
          })
        }
      }
    } catch {
      // An unavailable or malformed session draft does not block a new quote.
    }
    setDraftReady(true)
  })
  useEffect(() => restoreDraft(), [lang])

  useEffect(() => {
    if (!draftReady) return
    const subscription = watch((values) => {
      try {
        window.sessionStorage.setItem(quoteDraftStorageKey, JSON.stringify({
          full_name: values.full_name ?? '',
          company: values.company ?? '',
          email: values.email ?? '',
          phone: values.phone ?? '',
          location: values.location ?? '',
          space_size: values.space_size ?? '',
          frequency: values.frequency ?? 'tbd',
          preferred_date: values.preferred_date ?? '',
          message: values.message ?? '',
          consent: values.consent === true,
          details: values.details ?? emptyDetails,
          extras_details: values.extras_details ?? {},
          client_type: values.client_type ?? 'individual',
        }))
      } catch {
        // The live form remains usable when session storage is unavailable.
      }
    })
    return () => subscription.unsubscribe()
  }, [draftReady, watch])

  useEffect(() => {
    setValue('selected_services', selectedServices, { shouldValidate: true })
    // A house, apartment, office or supermarket already chosen answers its own question.
    setValue('details', withSelectionDefaults(getValues('details') ?? emptyDetails, selectedServices))
    clearErrors('selected_services')
  }, [selectedServices, setValue, getValues, clearErrors])

  useEffect(() => {
    setValue('extras', extras, { shouldValidate: false })
    clearErrors('selected_services')
  }, [extras, setValue, clearErrors])

  function markStarted() {
    if (started.current) return
    started.current = true
    onStart()
  }

  function updateSelection(next: SelectedService[]) {
    onSelectionChange(next)
    setValue('selected_services', next, { shouldDirty: true, shouldTouch: true, shouldValidate: true })
    clearErrors('selected_services')
  }

  function handleTaskToggle(task: TaskId) {
    const next = selectedServices.map((selection) => {
      if (!tasksByService[selection.id].includes(task)) return selection
      const tasks = selection.tasks.includes(task)
        ? selection.tasks.filter((item) => item !== task)
        : [...selection.tasks, task]
      return { ...selection, tasks }
    })
    updateSelection(next)
  }

  async function submit(values: QuoteFormOutput) {
    if (submittedSuccessfully.current) return
    setFeedback(null)
    const requestId = currentRequestId()
    const photoGroups = photoGroupsFor(selectedServices, extras)
    try {
      // Photos go first, straight to the private storage; the request is saved only afterwards.
      const relevant = readPhotos().filter((item) => photoGroups.includes(item.group))
      const pending = relevant.filter((item) => !item.path)
      if (pending.length > 0) {
        let done = relevant.length - pending.length
        setUpload({ done, total: relevant.length })
        const prepared = await prepareUploads({
          data: {
            request_id: requestId,
            files: pending.map((item) => ({ group: item.group, type: item.type, size: item.file.size })),
          },
        })
        if (!prepared.ok) throw new PhotoUploadError()
        for (const [index, item] of pending.entries()) {
          const target = prepared.uploads[index]
          if (!target) throw new PhotoUploadError()
          const { error } = await supabase.storage
            .from(PHOTO_BUCKET)
            .uploadToSignedUrl(target.path, target.token, item.file, { contentType: item.type })
          if (error) throw new PhotoUploadError()
          markUploaded(item.id, target.path)
          done += 1
          setUpload({ done, total: relevant.length })
        }
      }
      const uploaded = readPhotos().flatMap((item) =>
        item.path && photoGroups.includes(item.group)
          ? [{ group: item.group, path: item.path, name: item.file.name.slice(0, 200), size: item.file.size }]
          : [],
      )
      const result = await sendQuote({
        data: { ...values, extras, language: lang, request_id: requestId, photos: uploaded },
      })
      if (!result.ok) throw new Error('quote_submission_failed')
      submittedSuccessfully.current = true
      setSent(true)
      resetRequest()
      try {
        window.sessionStorage.removeItem(quoteDraftStorageKey)
      } catch {
        // A successful submission does not depend on clearing the optional draft.
      }
      setFeedback({ kind: 'success', text: copy.form.success })
      onSuccess({ reference: result.reference })
    } catch (error) {
      // Nothing is lost: the answers stay in the form and the photos already sent are kept.
      setFeedback({
        kind: 'error',
        text: error instanceof PhotoUploadError ? extra.photos.uploadError : copy.form.error,
      })
    } finally {
      setUpload(null)
    }
  }

  const groups = detailGroups(selectedServices)
  const reviewValues = watch()
  const reviewSections = detailSections(lang, pruneDetails(reviewValues.details ?? emptyDetails, selectedServices))
  const reviewSpecific = specificSections(lang, extras, pruneSpecific(reviewValues.extras_details ?? {}, extras))
  const attachedGroups = photoGroupsFor(selectedServices, extras)
  const attached = photos.filter((item) => attachedGroups.includes(item.group))

  const { ref: fullNameRef, ...fullNameRegistration } = register('full_name')
  const { ref: emailRef, ...emailRegistration } = register('email')
  const { ref: phoneRef, ...phoneRegistration } = register('phone')
  const { ref: locationRef, ...locationRegistration } = register('location')
  const { ref: messageRef, ...messageRegistration } = register('message')

  return (
    <form className="quote-form" onSubmit={handleSubmit(submit)} onFocusCapture={markStarted} noValidate>
      <input type="hidden" {...register('language')} value={lang} />
      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="quote-website">Website</label>
        <input id="quote-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <section className="quote-form-section quote-services-summary" aria-labelledby="quote-services-heading">
        <div className="form-section-heading">
          <div>
            <span className="form-step">✓</span>
            <h3 id="quote-services-heading">{copy.form.servicesHeading}</h3>
          </div>
          <p>{copy.form.servicesHelp}</p>
        </div>
        {selectedServices.length + extras.length > 0 ? (
          <ul className="quote-selected-groups">
            {selectedServices.map((selection) => {
              const space = legacyServiceFor[selection.id]
              const chosen = isTaskSpace(space)
                ? selection.tasks.map((task) => copy.taskLabels[task]).join(' · ')
                : serviceLabels[lang][selection.id]
              return (
                <li key={selection.id}>
                  <div><span className="quote-selected-term">{text.categoryLabel}</span><strong>{categoryLabel(lang, legacyCategoryFor[selection.category])}</strong></div>
                  <div><span className="quote-selected-term">{text.spaceLabel}</span><strong>{spaceLabel(lang, space)}</strong></div>
                  <div><span className="quote-selected-term">{text.servicesLabel}</span><strong>{chosen || '—'}</strong></div>
                  <button className="summary-remove quote-selected-remove" type="button" aria-label={`${copy.summaryRemove}: ${spaceLabel(lang, space)}`} onClick={() => updateSelection(selectedServices.filter((item) => item.id !== selection.id))}><X aria-hidden="true" /></button>
                </li>
              )
            })}
            {extras.map((id) => (
              <li key={`specific-${id}`}>
                <div><span className="quote-selected-term">{text.categoryLabel}</span><strong>{special.category}</strong></div>
                <div><span className="quote-selected-term">{text.servicesLabel}</span><strong>{specificLabel(lang, id)}</strong></div>
                <button className="summary-remove quote-selected-remove" type="button" aria-label={`${copy.summaryRemove}: ${specificLabel(lang, id)}`} onClick={() => onExtrasChange(extras.filter((item) => item !== id))}><X aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="quote-empty-selection" role="alert">{copy.form.noSelectedServices}</p>
        )}
        {errors.selected_services && <small className="field-error" id={errorId('selected-services')} role="alert">{copy.form.serviceRequired}</small>}
        <button className="form-back-link" type="button" onClick={onBackToSelection}><ArrowRight aria-hidden="true" />{copy.quoteBackToSelection}</button>
      </section>

      <section className="quote-form-section" aria-labelledby="quote-contact-heading">
        <div className="form-section-heading">
          <div><span className="form-step">01</span><h3 id="quote-contact-heading">{copy.form.contactHeading}</h3></div>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>{copy.form.name}<b aria-hidden="true">*</b></span>
            <input id="quote-full-name" required {...fullNameRegistration} ref={fullNameRef} maxLength={120} autoComplete="name" aria-invalid={Boolean(errors.full_name)} aria-describedby={errors.full_name ? errorId('full-name') : undefined} />
            {errors.full_name && <small id={errorId('full-name')} className="field-error">{copy.form.required}</small>}
          </label>
          <label className="field">
            <span>{special.clientType}</span>
            <select {...register('client_type')}>
              <option value="individual">{special.clientTypes.individual}</option>
              <option value="business">{special.clientTypes.business}</option>
            </select>
          </label>
          <label className="field"><span>{copy.form.company}</span><input {...register('company')} maxLength={160} autoComplete="organization" /></label>
          <label className="field">
            <span>{copy.form.email}<b aria-hidden="true">*</b></span>
            <input id="quote-email" required type="email" {...emailRegistration} ref={emailRef} maxLength={254} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? errorId('email') : undefined} />
            {errors.email && <small id={errorId('email')} className="field-error">{copy.form.invalidEmail}</small>}
          </label>
          <label className="field">
            <span>{copy.form.phone}<b aria-hidden="true">*</b></span>
            <input id="quote-phone" required type="tel" {...phoneRegistration} ref={phoneRef} maxLength={40} autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? errorId('phone') : undefined} />
            {errors.phone && <small id={errorId('phone')} className="field-error">{errors.phone.type === 'too_small' ? copy.form.phoneMin : copy.form.required}</small>}
          </label>
        </div>
      </section>

      <section className="quote-form-section" aria-labelledby="quote-details-heading">
        <div className="form-section-heading">
          <div><span className="form-step">02</span><h3 id="quote-details-heading">{copy.form.detailsHeading}</h3></div>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>{copy.form.location}<b aria-hidden="true">*</b></span>
            <input id="quote-location" required {...locationRegistration} ref={locationRef} maxLength={200} autoComplete="address-level2" aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? errorId('location') : undefined} />
            {errors.location && <small id={errorId('location')} className="field-error">{copy.form.required}</small>}
          </label>
          <label className="field"><span>{copy.form.size}</span><input {...register('space_size')} maxLength={120} autoComplete="off" /></label>
          <label className="field">
            <span>{copy.form.frequency}<b aria-hidden="true">*</b></span>
            <select {...register('frequency')} aria-invalid={Boolean(errors.frequency)} aria-describedby={errors.frequency ? errorId('frequency') : undefined}>
              {frequencies.map((frequency) => <option key={frequency} value={frequency}>{copy.form.frequencyOptions[frequency]}</option>)}
            </select>
            {errors.frequency && <small id={errorId('frequency')} className="field-error">{copy.form.select}</small>}
          </label>
          <label className="field"><span>{copy.form.date}</span><input type="date" {...register('preferred_date')} /></label>
        </div>
        {groups.length > 0 && (
          <QuoteDetailFields
            lang={lang}
            groups={groups}
            form={form}
            messages={{ required: copy.form.required, select: copy.form.select }}
            busy={isSubmitting || sent}
          />
        )}
        <SpecificDetailFields
          lang={lang}
          chosen={extras}
          form={form}
          messages={{ required: copy.form.required, select: copy.form.select }}
          busy={isSubmitting || sent}
        />
      </section>

      <section className="quote-form-section" aria-labelledby="quote-message-heading">
        <div className="form-section-heading">
          <div><span className="form-step">03</span><h3 id="quote-message-heading">{copy.form.messageHeading}</h3></div>
        </div>
        <fieldset className="task-fieldset">
          <legend>{copy.form.tasks}</legend>
          <p>{taskOptions.length ? copy.form.tasksHelp : copy.form.tasksUnavailable}</p>
          {taskOptions.length > 0 && (
            <div className="task-grid">
              {taskOptions.map((task) => (
                <label className={`task-choice${selectedTasks.includes(task) ? ' is-selected' : ''}`} key={task}>
                  <input type="checkbox" checked={selectedTasks.includes(task)} onChange={() => handleTaskToggle(task)} />
                  <span className="task-check" aria-hidden="true">{selectedTasks.includes(task) && <Check />}</span>
                  <span>{copy.taskLabels[task]}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <label className="field field-message">
          <span>{copy.form.message}<b aria-hidden="true">*</b></span>
          <textarea id="quote-message" required {...messageRegistration} ref={messageRef} rows={4} minLength={10} maxLength={3000} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? errorId('message') : undefined} />
          {errors.message && <small id={errorId('message')} className="field-error">{errors.message.type === 'too_small' ? copy.form.messageMin : copy.form.required}</small>}
        </label>
      </section>

      <section className="quote-form-section quote-form-confirmation" aria-labelledby="quote-confirmation-heading">
        <div className="form-section-heading">
          <div><span className="form-step">04</span><h3 id="quote-confirmation-heading">{copy.form.confirmationHeading}</h3></div>
        </div>
        <div className="quote-review" aria-labelledby="quote-review-heading">
          <h4 id="quote-review-heading">{extra.review.heading}</h4>
          <p>{extra.review.intro}</p>
          <dl>
            <div>
              <dt>{extra.review.contact}</dt>
              <dd>
                {[reviewValues.full_name, reviewValues.company, reviewValues.email, reviewValues.phone]
                  .map((item) => item?.trim())
                  .filter(Boolean)
                  .join(' · ') || extra.review.empty}
              </dd>
            </div>
            <div>
              <dt>{extra.review.request}</dt>
              <dd>
                {[reviewValues.location?.trim(), reviewValues.space_size?.trim(), copy.form.frequencyOptions[currentFrequency], reviewValues.preferred_date]
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
            </div>
            {reviewSections.map((section) => (
              <div key={section.group}>
                <dt>{section.title}</dt>
                <dd>
                  <ul>
                    {section.lines.map((line) => (
                      <li key={line.label}><span>{line.label}:</span> {line.value}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
            {reviewSpecific.map((section) => (
              <div key={section.id}>
                <dt>{section.title}</dt>
                <dd>
                  {section.lines.length > 0 ? (
                    <ul>
                      {section.lines.map((line) => (
                        <li key={line.label}><span>{line.label}:</span> {line.value}</li>
                      ))}
                    </ul>
                  ) : extra.review.empty}
                </dd>
              </div>
            ))}
            {attachedGroups.length > 0 && (
              <div>
                <dt>{extra.review.photos}</dt>
                <dd>{attached.length} {attached.length === 1 ? extra.photos.count.one : extra.photos.count.many}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="quote-form-footer">
          <label className="consent-choice">
            <input type="checkbox" required {...register('consent')} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? errorId('consent') : undefined} />
            <span>{copy.form.consent} <Link to="/$lang/privacy" params={{ lang }} target="_blank" rel="noreferrer">{copy.privacy}</Link>.</span>
          </label>
          {errors.consent && <small className="field-error" id={errorId('consent')} role="alert">{copy.form.consentRequired}</small>}
          <div className="form-submit-row">
            <div className="form-mini-summary">
              <strong>{selectedCount}</strong>
              <span>{selectedCount === 1 ? copy.selectionCount.one : copy.selectionCount.many}</span>
              <span className="form-summary-separator">·</span>
              <span>{copy.form.frequencyOptions[currentFrequency]}</span>
            </div>
            <button className="button button-primary quote-submit" type="submit" disabled={isSubmitting || sent}>
              {isSubmitting ? <><LoaderCircle aria-hidden="true" className="spinner-icon" />{copy.form.sending}</> : <>{copy.form.send}<ArrowRight aria-hidden="true" /></>}
            </button>
          </div>
          {upload && (
            <div className="upload-progress" role="status" aria-live="polite">
              <span>{extra.photos.uploading.replace('{done}', String(upload.done)).replace('{total}', String(upload.total))}</span>
              <progress max={upload.total} value={upload.done} />
            </div>
          )}
          {feedback && <p className={`form-feedback form-feedback-${feedback.kind}`} role={feedback.kind === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
          {sent && (
            <div className="form-success-next">
              <Link className="button button-primary" to="/$lang/contact" params={{ lang }}>{text.successContact}<ArrowRight aria-hidden="true" /></Link>
            </div>
          )}
        </div>
      </section>
    </form>
  )
}
