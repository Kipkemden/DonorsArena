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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activation_payments: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string | null
          id: string
          payment_method: string
          payment_reference: string
          status: string
          user_id: string
        }
        Insert: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          id?: string
          payment_method?: string
          payment_reference: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          id?: string
          payment_method?: string
          payment_reference?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activation_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          new_value: Json | null
          previous_value: Json | null
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
        }
        Relationships: []
      }
      campaign_categories: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          icon: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      campaign_comments: {
        Row: {
          author_id: string | null
          author_name: string
          campaign_id: string
          content: string
          created_at: string | null
          id: string
          is_organiser: boolean
        }
        Insert: {
          author_id?: string | null
          author_name: string
          campaign_id: string
          content: string
          created_at?: string | null
          id?: string
          is_organiser?: boolean
        }
        Update: {
          author_id?: string | null
          author_name?: string
          campaign_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_organiser?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campaign_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_comments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_comments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_images: {
        Row: {
          campaign_id: string
          caption: string | null
          created_at: string | null
          id: string
          image_url: string
        }
        Insert: {
          campaign_id: string
          caption?: string | null
          created_at?: string | null
          id?: string
          image_url: string
        }
        Update: {
          campaign_id?: string
          caption?: string | null
          created_at?: string | null
          id?: string
          image_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_images_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_images_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_updates: {
        Row: {
          campaign_id: string
          content: string
          created_at: string | null
          id: string
          title: string
        }
        Insert: {
          campaign_id: string
          content: string
          created_at?: string | null
          id?: string
          title: string
        }
        Update: {
          campaign_id?: string
          content?: string
          created_at?: string | null
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          approved_at: string | null
          beneficiary_name: string
          beneficiary_relationship: string
          category_id: string
          county: string
          cover_image_url: string
          created_at: string | null
          currency: string
          description: string
          duration_days: number
          ends_at: string
          fund_breakdown: string
          id: string
          is_featured: boolean
          location: string
          organiser_id: string
          reason: string
          slug: string
          status: string
          summary: string
          target_amount: number
          title: string
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          approved_at?: string | null
          beneficiary_name: string
          beneficiary_relationship: string
          category_id: string
          county: string
          cover_image_url: string
          created_at?: string | null
          currency?: string
          description: string
          duration_days?: number
          ends_at?: string
          fund_breakdown: string
          id?: string
          is_featured?: boolean
          location: string
          organiser_id: string
          reason: string
          slug: string
          status?: string
          summary: string
          target_amount: number
          title: string
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          approved_at?: string | null
          beneficiary_name?: string
          beneficiary_relationship?: string
          category_id?: string
          county?: string
          cover_image_url?: string
          created_at?: string | null
          currency?: string
          description?: string
          duration_days?: number
          ends_at?: string
          fund_breakdown?: string
          id?: string
          is_featured?: boolean
          location?: string
          organiser_id?: string
          reason?: string
          slug?: string
          status?: string
          summary?: string
          target_amount?: number
          title?: string
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "campaign_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_organiser_id_fkey"
            columns: ["organiser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_receipts: {
        Row: {
          donation_id: string
          id: string
          issued_at: string | null
          receipt_number: string
        }
        Insert: {
          donation_id: string
          id?: string
          issued_at?: string | null
          receipt_number: string
        }
        Update: {
          donation_id?: string
          id?: string
          issued_at?: string | null
          receipt_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "donation_receipts_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_receipts_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "public_donations"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          amount: number
          campaign_id: string
          comment: string | null
          created_at: string | null
          currency: string
          donor_email: string | null
          donor_id: string | null
          donor_name: string
          donor_phone: string | null
          id: string
          is_anonymous: boolean
          payment_method: string
          payment_reference: string
          status: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          campaign_id: string
          comment?: string | null
          created_at?: string | null
          currency?: string
          donor_email?: string | null
          donor_id?: string | null
          donor_name: string
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          payment_method?: string
          payment_reference: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          campaign_id?: string
          comment?: string | null
          created_at?: string | null
          currency?: string
          donor_email?: string | null
          donor_id?: string | null
          donor_name?: string
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          payment_method?: string
          payment_reference?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          activation_fee: number
          id: string
          max_withdrawal: number
          min_withdrawal: number
          platform_name: string
          support_email: string
          support_phone: string
          updated_at: string | null
          withdrawal_fee_rate: number
        }
        Insert: {
          activation_fee?: number
          id?: string
          max_withdrawal?: number
          min_withdrawal?: number
          platform_name?: string
          support_email?: string
          support_phone?: string
          updated_at?: string | null
          withdrawal_fee_rate?: number
        }
        Update: {
          activation_fee?: number
          id?: string
          max_withdrawal?: number
          min_withdrawal?: number
          platform_name?: string
          support_email?: string
          support_phone?: string
          updated_at?: string | null
          withdrawal_fee_rate?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          activation_status: string
          avatar_url: string | null
          bio: string | null
          country: string
          county: string | null
          created_at: string | null
          date_of_birth: string | null
          email: string
          full_name: string
          id: string
          id_number: string | null
          is_suspended: boolean
          organisation_name: string | null
          phone: string
          registration_number: string | null
          town: string | null
          updated_at: string | null
          verification_status: string
        }
        Insert: {
          account_type?: string
          activation_status?: string
          avatar_url?: string | null
          bio?: string | null
          country?: string
          county?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email: string
          full_name: string
          id: string
          id_number?: string | null
          is_suspended?: boolean
          organisation_name?: string | null
          phone: string
          registration_number?: string | null
          town?: string | null
          updated_at?: string | null
          verification_status?: string
        }
        Update: {
          account_type?: string
          activation_status?: string
          avatar_url?: string | null
          bio?: string | null
          country?: string
          county?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string
          full_name?: string
          id?: string
          id_number?: string | null
          is_suspended?: boolean
          organisation_name?: string | null
          phone?: string
          registration_number?: string | null
          town?: string | null
          updated_at?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          campaign_id: string
          created_at: string | null
          details: string | null
          id: string
          reason: string
          reporter_id: string | null
          status: string
        }
        Insert: {
          campaign_id: string
          created_at?: string | null
          details?: string | null
          id?: string
          reason: string
          reporter_id?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string | null
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verification_submissions: {
        Row: {
          account_type: string | null
          admin_note: string | null
          created_at: string | null
          id: string
          id_back_url: string | null
          id_front_url: string | null
          id_number: string | null
          organisation_name: string | null
          proof_of_residence_url: string | null
          registration_number: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_url: string | null
          status: string
          supporting_docs_url: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          account_type?: string | null
          admin_note?: string | null
          created_at?: string | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          organisation_name?: string | null
          proof_of_residence_url?: string | null
          registration_number?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: string
          supporting_docs_url?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_type?: string | null
          admin_note?: string | null
          created_at?: string | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          organisation_name?: string | null
          proof_of_residence_url?: string | null
          registration_number?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: string
          supporting_docs_url?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      withdrawals: {
        Row: {
          admin_note: string | null
          campaign_id: string | null
          created_at: string | null
          fee_amount: number
          fee_rate: number
          gross_amount: number
          id: string
          net_amount: number
          organiser_id: string
          payment_destination: string
          payout_reference: string | null
          processed_at: string | null
          reference: string
          status: string
        }
        Insert: {
          admin_note?: string | null
          campaign_id?: string | null
          created_at?: string | null
          fee_amount?: number
          fee_rate?: number
          gross_amount: number
          id?: string
          net_amount?: number
          organiser_id: string
          payment_destination: string
          payout_reference?: string | null
          processed_at?: string | null
          reference: string
          status?: string
        }
        Update: {
          admin_note?: string | null
          campaign_id?: string | null
          created_at?: string | null
          fee_amount?: number
          fee_rate?: number
          gross_amount?: number
          id?: string
          net_amount?: number
          organiser_id?: string
          payment_destination?: string
          payout_reference?: string | null
          processed_at?: string | null
          reference?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawals_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawals_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawals_organiser_id_fkey"
            columns: ["organiser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_campaigns: {
        Row: {
          approved_at: string | null
          beneficiary_name: string | null
          beneficiary_relationship: string | null
          category_id: string | null
          category_name: string | null
          category_slug: string | null
          county: string | null
          cover_image_url: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          donation_count: number | null
          duration_days: number | null
          ends_at: string | null
          fund_breakdown: string | null
          id: string | null
          is_featured: boolean | null
          location: string | null
          organiser_id: string | null
          organiser_name: string | null
          organiser_type: string | null
          organiser_verification: string | null
          reason: string | null
          slug: string | null
          status: string | null
          summary: string | null
          target_amount: number | null
          title: string | null
          total_raised: number | null
          video_url: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "campaign_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_organiser_id_fkey"
            columns: ["organiser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      public_donations: {
        Row: {
          amount: number | null
          campaign_id: string | null
          campaign_slug: string | null
          campaign_title: string | null
          comment: string | null
          created_at: string | null
          currency: string | null
          donor_name: string | null
          id: string | null
          is_anonymous: boolean | null
          payment_method: string | null
          payment_reference: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "donor" | "organiser" | "admin"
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
      app_role: ["donor", "organiser", "admin"],
    },
  },
} as const
