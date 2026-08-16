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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      analysis_runs: {
        Row: {
          created_at: string
          created_by: string | null
          detected_categories: string[]
          duration_ms: number | null
          error: string | null
          id: string
          media_type: string | null
          meme_id: string | null
          model: string | null
          moderation_confidence: number | null
          moderation_reason: string | null
          moderation_status: string | null
          provider: string | null
          raw_result: Json | null
          status: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          detected_categories?: string[]
          duration_ms?: number | null
          error?: string | null
          id?: string
          media_type?: string | null
          meme_id?: string | null
          model?: string | null
          moderation_confidence?: number | null
          moderation_reason?: string | null
          moderation_status?: string | null
          provider?: string | null
          raw_result?: Json | null
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          detected_categories?: string[]
          duration_ms?: number | null
          error?: string | null
          id?: string
          media_type?: string | null
          meme_id?: string | null
          model?: string | null
          moderation_confidence?: number | null
          moderation_reason?: string | null
          moderation_status?: string | null
          provider?: string | null
          raw_result?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_runs_meme_id_fkey"
            columns: ["meme_id"]
            isOneToOne: false
            referencedRelation: "memes"
            referencedColumns: ["id"]
          },
        ]
      }
      meme_sdgs: {
        Row: {
          explanation: string | null
          id: string
          meme_id: string
          relevance: number
          sdg_name: string
          sdg_number: number
        }
        Insert: {
          explanation?: string | null
          id?: string
          meme_id: string
          relevance: number
          sdg_name: string
          sdg_number: number
        }
        Update: {
          explanation?: string | null
          id?: string
          meme_id?: string
          relevance?: number
          sdg_name?: string
          sdg_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "meme_sdgs_meme_id_fkey"
            columns: ["meme_id"]
            isOneToOne: false
            referencedRelation: "memes"
            referencedColumns: ["id"]
          },
        ]
      }
      memes: {
        Row: {
          ai_model: string
          ai_summary: string | null
          analysis_confidence: number | null
          analysis_status: string
          analysis_version: string
          context: string | null
          context_confidence: number | null
          created_at: string
          detected_categories: string[]
          emotion_toward_problem: string | null
          emotion_toward_problem_confidence: number | null
          emotions: Json
          evidence: Json
          id: string
          is_ai_generated_analysis: boolean
          life_cycle: Json
          life_cycle_status: string | null
          media_type: string
          media_url: string | null
          moderation_confidence: number | null
          moderation_reason: string | null
          moderation_status: string
          objectives: Json
          origin_date: string | null
          problem: string | null
          problem_confidence: number | null
          severity: number | null
          severity_explanation: string | null
          social_groups: Json
          source: string | null
          text_content: string | null
          thumbnail_url: string | null
          title: string
          topic: string | null
          topic_confidence: number | null
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          ai_model?: string
          ai_summary?: string | null
          analysis_confidence?: number | null
          analysis_status?: string
          analysis_version?: string
          context?: string | null
          context_confidence?: number | null
          created_at?: string
          detected_categories?: string[]
          emotion_toward_problem?: string | null
          emotion_toward_problem_confidence?: number | null
          emotions?: Json
          evidence?: Json
          id?: string
          is_ai_generated_analysis?: boolean
          life_cycle?: Json
          life_cycle_status?: string | null
          media_type: string
          media_url?: string | null
          moderation_confidence?: number | null
          moderation_reason?: string | null
          moderation_status?: string
          objectives?: Json
          origin_date?: string | null
          problem?: string | null
          problem_confidence?: number | null
          severity?: number | null
          severity_explanation?: string | null
          social_groups?: Json
          source?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
          title: string
          topic?: string | null
          topic_confidence?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          ai_model?: string
          ai_summary?: string | null
          analysis_confidence?: number | null
          analysis_status?: string
          analysis_version?: string
          context?: string | null
          context_confidence?: number | null
          created_at?: string
          detected_categories?: string[]
          emotion_toward_problem?: string | null
          emotion_toward_problem_confidence?: number | null
          emotions?: Json
          evidence?: Json
          id?: string
          is_ai_generated_analysis?: boolean
          life_cycle?: Json
          life_cycle_status?: string | null
          media_type?: string
          media_url?: string | null
          moderation_confidence?: number | null
          moderation_reason?: string | null
          moderation_status?: string
          objectives?: Json
          origin_date?: string | null
          problem?: string | null
          problem_confidence?: number | null
          severity?: number | null
          severity_explanation?: string | null
          social_groups?: Json
          source?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
          title?: string
          topic?: string | null
          topic_confidence?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      sdgs: {
        Row: {
          name: string
          number: number
        }
        Insert: {
          name: string
          number: number
        }
        Update: {
          name?: string
          number?: number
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
      [_ in never]: never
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
      app_role: "admin" | "curator" | "user"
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
      app_role: ["admin", "curator", "user"],
    },
  },
} as const
