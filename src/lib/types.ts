import type { SelectedService, LegacyServiceId, QuoteCategory, Frequency, ServiceId, ServiceCategory, TaskId } from '@/data/services'

export type Lang = 'fr' | 'en' | 'es'
export type AnalyticsEventName =
  | 'whatsapp_click'
  | 'phone_click'
  | 'quote_cta_click'
  | 'quote_form_started'
  | 'quote_submitted'
  | 'service_category_selected'
  | 'service_selected'
  | 'service_removed'
  | 'selection_summary_opened'
  | 'quote_selection_completed'

export type QuoteFormValues = {
  full_name: string
  company?: string
  email: string
  phone: string
  selected_services: SelectedService[]
  location: string
  space_size?: string
  frequency: Frequency
  preferred_date?: string
  requested_tasks: TaskId[]
  message: string
  consent: boolean
  website?: string
  language: Lang
}

export type Quote = {
  id: string
  full_name: string
  company: string | null
  email: string
  phone: string
  category: QuoteCategory
  service: LegacyServiceId
  selected_services: SelectedService[]
  location: string
  space_size: string | null
  frequency: Frequency
  preferred_date: string | null
  requested_tasks: TaskId[]
  message: string | null
  language: Lang
  status: 'new' | 'reviewing' | 'contacted' | 'quote_sent' | 'accepted' | 'rejected'
  created_at: string
}

export type AnalyticsEvent = {
  id: string
  event_name: AnalyticsEventName
  service: ServiceId | LegacyServiceId | null
  category: ServiceCategory | null
  lang: Lang
  path: string | null
  created_at: string
}
