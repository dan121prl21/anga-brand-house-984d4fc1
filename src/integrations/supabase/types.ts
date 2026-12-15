export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          customer_id: string | null
          detail: string | null
          entity: string
          entity_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          customer_id?: string | null
          detail?: string | null
          entity: string
          entity_id?: string | null
          id?: never
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          customer_id?: string | null
          detail?: string | null
          entity?: string
          entity_id?: string | null
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_emails: {
        Row: {
          created_at: string
          email: string
          is_owner: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          is_owner?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          is_owner?: boolean
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          category: string | null
          created_at: string
          event_name: string
          id: number
          lang: string
          path: string
          service: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          event_name: string
          id?: never
          lang: string
          path: string
          service?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          event_name?: string
          id?: never
          lang?: string
          path?: string
          service?: string | null
        }
        Relationships: []
      }
      business_settings: {
        Row: {
          address: string | null
          business_hours: NonNullable<Json>
          company_name: string
          currency: string
          default_job_minutes: number
          default_terms: string | null
          email: string | null
          id: boolean
          phone: string | null
          taxes: NonNullable<Json>
          updated_at: string
          validity_days: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_hours?: NonNullable<Json>
          company_name?: string
          currency?: string
          default_job_minutes?: number
          default_terms?: string | null
          email?: string | null
          id?: boolean
          phone?: string | null
          taxes?: NonNullable<Json>
          updated_at?: string
          validity_days?: number | null
          website?: string | null
        }
        Update: {
          address?: string | null
          business_hours?: NonNullable<Json>
          company_name?: string
          currency?: string
          default_job_minutes?: number
          default_terms?: string | null
          email?: string | null
          id?: boolean
          phone?: string | null
          taxes?: NonNullable<Json>
          updated_at?: string
          validity_days?: number | null
          website?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          city: string | null
          company: string | null
          created_at: string
          created_by: string | null
          email: string | null
          full_name: string
          id: string
          language: string
          notes: string | null
          phone: string | null
          phone_digits: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          language?: string
          notes?: string | null
          phone?: string | null
          phone_digits?: never
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          company?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          language?: string
          notes?: string | null
          phone?: string | null
          phone_digits?: never
          updated_at?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          active: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          position: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          position?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          position?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      estimates: {
        Row: {
          company_snapshot: NonNullable<Json>
          created_at: string
          created_by: string | null
          currency: string
          customer_id: string
          customer_snapshot: NonNullable<Json>
          id: string
          issue_date: string
          items: NonNullable<Json>
          language: string
          notes: string | null
          number: number
          quote_id: string | null
          status: string
          subtotal: number
          tax_total: number
          taxes: NonNullable<Json>
          terms: string | null
          total: number
          updated_at: string
          valid_until: string | null
          work_description: string
        }
        ComputedFields: never
        Insert: {
          company_snapshot?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id: string
          customer_snapshot?: NonNullable<Json>
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          language?: string
          notes?: string | null
          number?: number
          quote_id?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          taxes?: NonNullable<Json>
          terms?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
          work_description?: string
        }
        Update: {
          company_snapshot?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string
          customer_snapshot?: NonNullable<Json>
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          language?: string
          notes?: string | null
          number?: number
          quote_id?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          taxes?: NonNullable<Json>
          terms?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
          work_description?: string
        }
        Relationships: [
          {
            foreignKeyName: "estimates_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimates_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimates_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string | null
          employee_ids: string[]
          ends_at: string
          estimate_id: string | null
          id: string
          kind: string
          location: string | null
          notes: string | null
          quote_id: string | null
          starts_at: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          employee_ids?: string[]
          ends_at: string
          estimate_id?: string | null
          id?: string
          kind?: string
          location?: string | null
          notes?: string | null
          quote_id?: string | null
          starts_at: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          employee_ids?: string[]
          ends_at?: string
          estimate_id?: string | null
          id?: string
          kind?: string
          location?: string | null
          notes?: string | null
          quote_id?: string | null
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          customer_id: string | null
          estimate_id: string | null
          id: string
          method: string
          note: string | null
          paid_on: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          estimate_id?: string | null
          id?: string
          method?: string
          note?: string | null
          paid_on?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          estimate_id?: string | null
          id?: string
          method?: string
          note?: string | null
          paid_on?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_photos: {
        Row: {
          created_at: string
          file_name: string
          id: string
          quote_id: string
          service_group: string
          size_bytes: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          quote_id: string
          service_group: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          quote_id?: string
          service_group?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_photos_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_status_history: {
        Row: {
          changed_by: string | null
          changed_by_email: string | null
          created_at: string
          id: number
          new_status: Database["public"]["Enums"]["quote_status"]
          note: string | null
          old_status: Database["public"]["Enums"]["quote_status"] | null
          quote_id: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          changed_by_email?: string | null
          created_at?: string
          id?: never
          new_status: Database["public"]["Enums"]["quote_status"]
          note?: string | null
          old_status?: Database["public"]["Enums"]["quote_status"] | null
          quote_id: string
        }
        Update: {
          changed_by?: string | null
          changed_by_email?: string | null
          created_at?: string
          id?: never
          new_status?: Database["public"]["Enums"]["quote_status"]
          note?: string | null
          old_status?: Database["public"]["Enums"]["quote_status"] | null
          quote_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_status_history_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          category: Database["public"]["Enums"]["quote_category"]
          client_type: string | null
          company: string | null
          consent_at: string
          created_at: string
          customer_id: string | null
          details: NonNullable<Json>
          email: string
          extras: string[]
          extras_details: NonNullable<Json>
          extras_notes: string | null
          frequency: string | null
          full_name: string
          id: string
          internal_notes: string | null
          language: string
          location: string
          message: string
          notification_attempts: number
          notification_error: string | null
          notification_last_at: string | null
          notification_status: string
          notified: boolean
          phone: string
          preferred_date: string | null
          reference: string | null
          requested_tasks: string[]
          selected_services: NonNullable<Json>
          service: string
          space_size: string | null
          status: Database["public"]["Enums"]["quote_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["quote_category"]
          client_type?: string | null
          company?: string | null
          consent_at: string
          created_at?: string
          customer_id?: string | null
          details?: NonNullable<Json>
          email: string
          extras?: string[]
          extras_details?: NonNullable<Json>
          extras_notes?: string | null
          frequency?: string | null
          full_name: string
          id?: string
          internal_notes?: string | null
          language?: string
          location: string
          message: string
          notification_attempts?: number
          notification_error?: string | null
          notification_last_at?: string | null
          notification_status?: string
          notified?: boolean
          phone: string
          preferred_date?: string | null
          reference?: string | null
          requested_tasks?: string[]
          selected_services?: NonNullable<Json>
          service: string
          space_size?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["quote_category"]
          client_type?: string | null
          company?: string | null
          consent_at?: string
          created_at?: string
          customer_id?: string | null
          details?: NonNullable<Json>
          email?: string
          extras?: string[]
          extras_details?: NonNullable<Json>
          extras_notes?: string | null
          frequency?: string | null
          full_name?: string
          id?: string
          internal_notes?: string | null
          language?: string
          location?: string
          message?: string
          notification_attempts?: number
          notification_error?: string | null
          notification_last_at?: string | null
          notification_status?: string
          notified?: boolean
          phone?: string
          preferred_date?: string | null
          reference?: string | null
          requested_tasks?: string[]
          selected_services?: NonNullable<Json>
          service?: string
          space_size?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_settings: {
        Row: {
          default_minutes: number | null
          note: string | null
          reference_price: number | null
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_minutes?: number | null
          note?: string | null
          reference_price?: number | null
          service_id: string
          updated_at?: string
        }
        Update: {
          default_minutes?: number | null
          note?: string | null
          reference_price?: number | null
          service_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      customer_overview: {
        Row: {
          city: string | null
          company: string | null
          created_at: string | null
          email: string | null
          estimate_count: number | null
          full_name: string | null
          id: string | null
          is_recurring: boolean | null
          job_count: number | null
          language: string | null
          phone: string | null
          quote_count: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          company?: string | null
          created_at?: string | null
          email?: string | null
          estimate_count?: never
          full_name?: string | null
          id?: string | null
          is_recurring?: never
          job_count?: never
          language?: string | null
          phone?: string | null
          quote_count?: never
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          company?: string | null
          created_at?: string | null
          email?: string | null
          estimate_count?: never
          full_name?: string | null
          id?: string | null
          is_recurring?: never
          job_count?: never
          language?: string | null
          phone?: string | null
          quote_count?: never
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_estimate_balances: {
        Args: Record<PropertyKey, never>
        Returns: {
          balance: number
          currency: string
          customer_id: string
          customer_name: string
          estimate_id: string
          issue_date: string
          number: number
          paid: number
          total: number
        }[]
      }
      admin_report: { Args: { _from: string; _to: string }; Returns: Json }
      change_quote_status: {
        Args: {
          _note?: string
          _quote_id: string
          _status: Database["public"]["Enums"]["quote_status"]
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      portal_email: { Args: Record<PropertyKey, never>; Returns: string }
      portal_estimates: {
        Args: Record<PropertyKey, never>
        Returns: {
          company_snapshot: NonNullable<Json>
          created_at: string
          created_by: string | null
          currency: string
          customer_id: string
          customer_snapshot: NonNullable<Json>
          id: string
          issue_date: string
          items: NonNullable<Json>
          language: string
          notes: string | null
          number: number
          quote_id: string | null
          status: string
          subtotal: number
          tax_total: number
          taxes: NonNullable<Json>
          terms: string | null
          total: number
          updated_at: string
          valid_until: string | null
          work_description: string
        }[]
        SetofOptions: {
          from: "*"
          to: "estimates"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      portal_jobs: {
        Args: Record<PropertyKey, never>
        Returns: {
          ends_at: string
          id: string
          kind: string
          location: string
          starts_at: string
          status: string
          title: string
        }[]
      }
      portal_quotes: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          extras: string[]
          frequency: string
          id: string
          location: string
          preferred_date: string
          reference: string
          selected_services: Json
          status: Database["public"]["Enums"]["quote_status"]
        }[]
      }
    }
    Enums: {
      app_role: "admin"
      quote_category: "residential" | "commercial" | "specialized" | "specific"
      quote_status:
        | "new"
        | "reviewing"
        | "contacted"
        | "quote_sent"
        | "accepted"
        | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
      quote_category: ["residential", "commercial", "specialized", "specific"],
      quote_status: [
        "new",
        "reviewing",
        "contacted",
        "quote_sent",
        "accepted",
        "rejected",
      ],
    },
  },
} as const
