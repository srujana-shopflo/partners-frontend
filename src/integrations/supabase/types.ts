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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          brand_name: string
          created_at: string
          id: string
          mid: string
          partner_id: string
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
        }
        Insert: {
          brand_name: string
          created_at?: string
          id?: string
          mid: string
          partner_id: string
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
        }
        Update: {
          brand_name?: string
          created_at?: string
          id?: string
          mid?: string
          partner_id?: string
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      commissions: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          date: string
          due_date: string
          id: string
          invoice_number: string
          invoiced_value: number
          partner_id: string
          quarter: string
          status: Database["public"]["Enums"]["payment_status"]
          year: number
        }
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          date: string
          due_date: string
          id?: string
          invoice_number: string
          invoiced_value?: number
          partner_id: string
          quarter: string
          status?: Database["public"]["Enums"]["payment_status"]
          year: number
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          date?: string
          due_date?: string
          id?: string
          invoice_number?: string
          invoiced_value?: number
          partner_id?: string
          quarter?: string
          status?: Database["public"]["Enums"]["payment_status"]
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "commissions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          commission_id: string | null
          created_at: string
          file_url: string | null
          id: string
          invoice_number: string
          notes: string | null
          partner_id: string
          quarter: string | null
          status: string
          type: string
          updated_at: string
          year: number | null
        }
        Insert: {
          amount: number
          commission_id?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          invoice_number: string
          notes?: string | null
          partner_id: string
          quarter?: string | null
          status?: string
          type?: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          amount?: number
          commission_id?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          invoice_number?: string
          notes?: string | null
          partner_id?: string
          quarter?: string | null
          status?: string
          type?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: false
            referencedRelation: "commissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          agency_type: Database["public"]["Enums"]["agency_type"]
          bank_account_number: string | null
          bank_beneficiary_name: string | null
          bank_ifsc_code: string | null
          bank_name: string | null
          business_address: string | null
          business_legal_name: string | null
          created_at: string
          email: string
          gst_number: string | null
          hq_location: string | null
          id: string
          name: string
          pan_number: string | null
          phone: string
          total_brands: number
          updated_at: string
          user_id: string
        }
        Insert: {
          agency_type: Database["public"]["Enums"]["agency_type"]
          bank_account_number?: string | null
          bank_beneficiary_name?: string | null
          bank_ifsc_code?: string | null
          bank_name?: string | null
          business_address?: string | null
          business_legal_name?: string | null
          created_at?: string
          email: string
          gst_number?: string | null
          hq_location?: string | null
          id?: string
          name: string
          pan_number?: string | null
          phone: string
          total_brands?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_type?: Database["public"]["Enums"]["agency_type"]
          bank_account_number?: string | null
          bank_beneficiary_name?: string | null
          bank_ifsc_code?: string | null
          bank_name?: string | null
          business_address?: string | null
          business_legal_name?: string | null
          created_at?: string
          email?: string
          gst_number?: string | null
          hq_location?: string | null
          id?: string
          name?: string
          pan_number?: string | null
          phone?: string
          total_brands?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          gmv: number
          id: string
          no_of_orders: number
          partner_id: string
          poc_email: string
          poc_name: string
          poc_number: string
          status: string
          updated_at: string
          website_url: string
        }
        Insert: {
          created_at?: string
          gmv: number
          id?: string
          no_of_orders: number
          partner_id: string
          poc_email: string
          poc_name: string
          poc_number: string
          status?: string
          updated_at?: string
          website_url: string
        }
        Update: {
          created_at?: string
          gmv?: number
          id?: string
          no_of_orders?: number
          partner_id?: string
          poc_email?: string
          poc_name?: string
          poc_number?: string
          status?: string
          updated_at?: string
          website_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      account_status: "live" | "churned"
      agency_type: "shopify_website_developer" | "cro" | "marketing_and_ads"
      payment_status: "paid" | "pending" | "overdue"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      account_status: ["live", "churned"],
      agency_type: ["shopify_website_developer", "cro", "marketing_and_ads"],
      payment_status: ["paid", "pending", "overdue"],
    },
  },
} as const
