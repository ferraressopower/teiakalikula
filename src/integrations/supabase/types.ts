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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          action_text: string
          activity_type: string
          created_at: string
          id: string
          target_id: string | null
          target_text: string | null
          target_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          action_text: string
          activity_type: string
          created_at?: string
          id?: string
          target_id?: string | null
          target_text?: string | null
          target_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          action_text?: string
          activity_type?: string
          created_at?: string
          id?: string
          target_id?: string | null
          target_text?: string | null
          target_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_automation_actions: {
        Row: {
          action_type: string
          automation_id: string
          config: Json
          created_at: string
          execution_order: number
          id: string
        }
        Insert: {
          action_type: string
          automation_id: string
          config?: Json
          created_at?: string
          execution_order?: number
          id?: string
        }
        Update: {
          action_type?: string
          automation_id?: string
          config?: Json
          created_at?: string
          execution_order?: number
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_automation_actions_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "admin_automations"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_automation_logs: {
        Row: {
          action_type: string | null
          automation_id: string | null
          automation_name: string | null
          error_message: string | null
          executed_at: string
          id: string
          payload: Json | null
          status: string
          trigger_event: string
          user_id: string | null
        }
        Insert: {
          action_type?: string | null
          automation_id?: string | null
          automation_name?: string | null
          error_message?: string | null
          executed_at?: string
          id?: string
          payload?: Json | null
          status?: string
          trigger_event: string
          user_id?: string | null
        }
        Update: {
          action_type?: string | null
          automation_id?: string | null
          automation_name?: string | null
          error_message?: string | null
          executed_at?: string
          id?: string
          payload?: Json | null
          status?: string
          trigger_event?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_automation_logs_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "admin_automations"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_automations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          trigger_event: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          trigger_event: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          trigger_event?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_email_conversions: {
        Row: {
          action_id: string | null
          automation_id: string | null
          conversion_type: string
          conversion_value: number | null
          created_at: string | null
          email_id: string | null
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action_id?: string | null
          automation_id?: string | null
          conversion_type: string
          conversion_value?: number | null
          created_at?: string | null
          email_id?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action_id?: string | null
          automation_id?: string | null
          conversion_type?: string
          conversion_value?: number | null
          created_at?: string | null
          email_id?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_email_events: {
        Row: {
          action_id: string | null
          automation_id: string | null
          created_at: string | null
          email_message_id: string | null
          event_type: string
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action_id?: string | null
          automation_id?: string | null
          created_at?: string | null
          email_message_id?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action_id?: string | null
          automation_id?: string | null
          created_at?: string | null
          email_message_id?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_events_log: {
        Row: {
          event_type: string
          id: string
          payload: Json | null
          received_at: string
          source: string | null
          user_id: string | null
        }
        Insert: {
          event_type: string
          id?: string
          payload?: Json | null
          received_at?: string
          source?: string | null
          user_id?: string | null
        }
        Update: {
          event_type?: string
          id?: string
          payload?: Json | null
          received_at?: string
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_external_users: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          last_seen_at: string | null
          metadata: Json | null
          registered_at: string | null
          subscription_plan: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          last_seen_at?: string | null
          metadata?: Json | null
          registered_at?: string | null
          subscription_plan?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          last_seen_at?: string | null
          metadata?: Json | null
          registered_at?: string | null
          subscription_plan?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_scheduled_actions: {
        Row: {
          action_config: Json
          action_type: string
          automation_id: string
          created_at: string
          error_message: string | null
          id: string
          payload: Json | null
          processed_at: string | null
          scheduled_for: string
          status: string
          trigger_event: string
          user_id: string | null
        }
        Insert: {
          action_config?: Json
          action_type: string
          automation_id: string
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: Json | null
          processed_at?: string | null
          scheduled_for: string
          status?: string
          trigger_event: string
          user_id?: string | null
        }
        Update: {
          action_config?: Json
          action_type?: string
          automation_id?: string
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: Json | null
          processed_at?: string | null
          scheduled_for?: string
          status?: string
          trigger_event?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_scheduled_actions_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "admin_automations"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_sessions: {
        Row: {
          duration_seconds: number | null
          ended_at: string | null
          id: string
          is_active: boolean | null
          last_ping_at: string | null
          started_at: string
          user_id: string
        }
        Insert: {
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          is_active?: boolean | null
          last_ping_at?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          is_active?: boolean | null
          last_ping_at?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_webhook_endpoints: {
        Row: {
          created_at: string
          created_by: string | null
          events: string[] | null
          headers: Json | null
          id: string
          is_active: boolean | null
          max_retries: number | null
          name: string
          timeout_ms: number | null
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          events?: string[] | null
          headers?: Json | null
          id?: string
          is_active?: boolean | null
          max_retries?: number | null
          name: string
          timeout_ms?: number | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          events?: string[] | null
          headers?: Json | null
          id?: string
          is_active?: boolean | null
          max_retries?: number | null
          name?: string
          timeout_ms?: number | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      admin_webhook_logs: {
        Row: {
          attempt: number | null
          endpoint_id: string | null
          error_message: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          sent_at: string
          status: string | null
        }
        Insert: {
          attempt?: number | null
          endpoint_id?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          sent_at?: string
          status?: string | null
        }
        Update: {
          attempt?: number | null
          endpoint_id?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          sent_at?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_webhook_logs_endpoint_id_fkey"
            columns: ["endpoint_id"]
            isOneToOne: false
            referencedRelation: "admin_webhook_endpoints"
            referencedColumns: ["id"]
          },
        ]
      }
      convites: {
        Row: {
          codigo_curto: string
          created_at: string
          id: string
          mensagem_personalizada: string | null
          slug: string
          total_cadastros: number
          total_cliques: number
          user_id: string
          username_snapshot: string
        }
        Insert: {
          codigo_curto: string
          created_at?: string
          id?: string
          mensagem_personalizada?: string | null
          slug: string
          total_cadastros?: number
          total_cliques?: number
          user_id: string
          username_snapshot: string
        }
        Update: {
          codigo_curto?: string
          created_at?: string
          id?: string
          mensagem_personalizada?: string | null
          slug?: string
          total_cadastros?: number
          total_cliques?: number
          user_id?: string
          username_snapshot?: string
        }
        Relationships: []
      }
      course_lessons: {
        Row: {
          content: string | null
          created_at: string
          description: string | null
          display_order: number
          duration_minutes: number | null
          id: string
          is_active: boolean
          is_free: boolean
          module_id: string
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          is_free?: boolean
          module_id: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          is_free?: boolean
          module_id?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_phases: {
        Row: {
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          cover_image: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          is_free: boolean
          phase_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cover_image?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          is_free?: boolean
          phase_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_image?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          is_free?: boolean
          phase_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "course_phases"
            referencedColumns: ["id"]
          },
        ]
      }
      event_post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      event_post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: []
      }
      event_posts: {
        Row: {
          comments_count: number | null
          content: string
          created_at: string
          event_id: string
          id: string
          likes_count: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comments_count?: number | null
          content: string
          created_at?: string
          event_id: string
          id?: string
          likes_count?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comments_count?: number | null
          content?: string
          created_at?: string
          event_id?: string
          id?: string
          likes_count?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          event_id: string
          id: string
          registered_at: string | null
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          registered_at?: string | null
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          registered_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cover_image: string | null
          created_at: string | null
          created_by: string
          date_time: string
          description: string
          details: Json | null
          id: string
          location: string
          max_participants: number | null
          requirements: string | null
          slug: string
          speaker: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          cover_image?: string | null
          created_at?: string | null
          created_by: string
          date_time: string
          description: string
          details?: Json | null
          id?: string
          location: string
          max_participants?: number | null
          requirements?: string | null
          slug: string
          speaker?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          cover_image?: string | null
          created_at?: string | null
          created_by?: string
          date_time?: string
          description?: string
          details?: Json | null
          id?: string
          location?: string
          max_participants?: number | null
          requirements?: string | null
          slug?: string
          speaker?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      garden_messages: {
        Row: {
          category: string
          created_at: string
          id: string
          is_active: boolean
          message_text: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          is_active?: boolean
          message_text: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          message_text?: string
        }
        Relationships: []
      }
      garden_plant_combinations: {
        Row: {
          combination_type: string
          created_at: string
          id: string
          plant_a_id: string
          plant_b_id: string
        }
        Insert: {
          combination_type: string
          created_at?: string
          id?: string
          plant_a_id: string
          plant_b_id: string
        }
        Update: {
          combination_type?: string
          created_at?: string
          id?: string
          plant_a_id?: string
          plant_b_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "garden_plant_combinations_plant_a_id_fkey"
            columns: ["plant_a_id"]
            isOneToOne: false
            referencedRelation: "garden_plants_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garden_plant_combinations_plant_b_id_fkey"
            columns: ["plant_b_id"]
            isOneToOne: false
            referencedRelation: "garden_plants_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      garden_plants_catalog: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          harvest_days: number
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          harvest_days?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          harvest_days?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      garden_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      group_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      group_files: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          group_id: string
          id: string
          updated_at: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          file_type: string
          file_url: string
          group_id: string
          id?: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          file_type?: string
          file_url?: string
          group_id?: string
          id?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      group_last_visits: {
        Row: {
          created_at: string
          group_id: string
          id: string
          last_visited_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          last_visited_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          last_visited_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string | null
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          category: string | null
          cover_image: string | null
          created_at: string
          created_by: string
          description: string | null
          icon: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          cover_image?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          cover_image?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      herb_achievements: {
        Row: {
          description: string
          icon: string
          id: number
          name: string
          points: number
          requirement_count: number
          requirement_type: string
        }
        Insert: {
          description: string
          icon: string
          id?: number
          name: string
          points?: number
          requirement_count?: number
          requirement_type: string
        }
        Update: {
          description?: string
          icon?: string
          id?: number
          name?: string
          points?: number
          requirement_count?: number
          requirement_type?: string
        }
        Relationships: []
      }
      herb_discoveries: {
        Row: {
          created_at: string
          description: string
          id: string
          is_validated: boolean | null
          latitude: number | null
          location: string
          longitude: number | null
          name_popular: string
          name_scientific: string | null
          part_used: string | null
          photos: string[] | null
          tags: string[] | null
          updated_at: string
          user_id: string
          uses: string | null
          validation_score: number | null
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_validated?: boolean | null
          latitude?: number | null
          location: string
          longitude?: number | null
          name_popular: string
          name_scientific?: string | null
          part_used?: string | null
          photos?: string[] | null
          tags?: string[] | null
          updated_at?: string
          user_id: string
          uses?: string | null
          validation_score?: number | null
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_validated?: boolean | null
          latitude?: number | null
          location?: string
          longitude?: number | null
          name_popular?: string
          name_scientific?: string | null
          part_used?: string | null
          photos?: string[] | null
          tags?: string[] | null
          updated_at?: string
          user_id?: string
          uses?: string | null
          validation_score?: number | null
        }
        Relationships: []
      }
      herb_discovery_comments: {
        Row: {
          content: string
          created_at: string
          discovery_id: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          discovery_id: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          discovery_id?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "herb_discovery_comments_discovery_id_fkey"
            columns: ["discovery_id"]
            isOneToOne: false
            referencedRelation: "herb_discoveries"
            referencedColumns: ["id"]
          },
        ]
      }
      herb_regional_names: {
        Row: {
          created_at: string
          discovery_id: string
          id: string
          region: string
          regional_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          discovery_id: string
          id?: string
          region: string
          regional_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          discovery_id?: string
          id?: string
          region?: string
          regional_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "herb_regional_names_discovery_id_fkey"
            columns: ["discovery_id"]
            isOneToOne: false
            referencedRelation: "herb_discoveries"
            referencedColumns: ["id"]
          },
        ]
      }
      herb_trades: {
        Row: {
          created_at: string
          has_active_chat: boolean
          has_herb: string
          id: string
          is_active: boolean
          latitude: number | null
          location: string
          longitude: number | null
          updated_at: string
          user_id: string
          wants_herb: string
        }
        Insert: {
          created_at?: string
          has_active_chat?: boolean
          has_herb: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          location: string
          longitude?: number | null
          updated_at?: string
          user_id: string
          wants_herb: string
        }
        Update: {
          created_at?: string
          has_active_chat?: boolean
          has_herb?: string
          id?: string
          is_active?: boolean
          latitude?: number | null
          location?: string
          longitude?: number | null
          updated_at?: string
          user_id?: string
          wants_herb?: string
        }
        Relationships: []
      }
      herb_tribe_members: {
        Row: {
          id: string
          joined_at: string
          tribe_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          tribe_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          tribe_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "herb_tribe_members_tribe_id_fkey"
            columns: ["tribe_id"]
            isOneToOne: false
            referencedRelation: "herb_tribes"
            referencedColumns: ["id"]
          },
        ]
      }
      herb_tribes: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          icon: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      herb_validations: {
        Row: {
          created_at: string
          discovery_id: string
          id: string
          is_positive: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          discovery_id: string
          id?: string
          is_positive: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          discovery_id?: string
          id?: string
          is_positive?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "herb_validations_discovery_id_fkey"
            columns: ["discovery_id"]
            isOneToOne: false
            referencedRelation: "herb_discoveries"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_comment_likes: {
        Row: {
          comment_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "lesson_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          lesson_id: string
          likes_count: number
          parent_id: string | null
          replies_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          lesson_id: string
          likes_count?: number
          parent_id?: string | null
          replies_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          lesson_id?: string
          likes_count?: number
          parent_id?: string | null
          replies_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_comments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "lesson_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          lesson_id: string
          progress_percent: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          progress_percent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          progress_percent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      member_banners: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_position: string | null
          image_url: string
          is_active: boolean
          link_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_position?: string | null
          image_url: string
          is_active?: boolean
          link_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_position?: string | null
          image_url?: string
          is_active?: boolean
          link_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      monthly_quiz_usage: {
        Row: {
          created_at: string
          id: string
          month_year: string
          quiz_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          month_year: string
          quiz_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          month_year?: string
          quiz_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          link: string | null
          message: string
          read: boolean
          related_comment_id: string | null
          related_post_id: string | null
          related_quiz_id: string | null
          related_user_id: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          link?: string | null
          message: string
          read?: boolean
          related_comment_id?: string | null
          related_post_id?: string | null
          related_quiz_id?: string | null
          related_user_id?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          link?: string | null
          message?: string
          read?: boolean
          related_comment_id?: string | null
          related_post_id?: string | null
          related_quiz_id?: string | null
          related_user_id?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          comments_count: number | null
          content_embed_url: string | null
          content_image: string | null
          content_link: Json | null
          content_poll: Json | null
          content_text: string
          content_type: string
          content_video: string | null
          content_video_url: string | null
          created_at: string
          group_id: string | null
          group_name: string | null
          id: string
          is_featured: boolean | null
          is_pinned: boolean | null
          likes_count: number | null
          pinned_at: string | null
          shares_count: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comments_count?: number | null
          content_embed_url?: string | null
          content_image?: string | null
          content_link?: Json | null
          content_poll?: Json | null
          content_text: string
          content_type?: string
          content_video?: string | null
          content_video_url?: string | null
          created_at?: string
          group_id?: string | null
          group_name?: string | null
          id?: string
          is_featured?: boolean | null
          is_pinned?: boolean | null
          likes_count?: number | null
          pinned_at?: string | null
          shares_count?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comments_count?: number | null
          content_embed_url?: string | null
          content_image?: string | null
          content_link?: Json | null
          content_poll?: Json | null
          content_text?: string
          content_type?: string
          content_video?: string | null
          content_video_url?: string | null
          created_at?: string
          group_id?: string | null
          group_name?: string | null
          id?: string
          is_featured?: boolean | null
          is_pinned?: boolean | null
          likes_count?: number | null
          pinned_at?: string | null
          shares_count?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_image: string | null
          created_at: string
          display_name: string | null
          gamification_level: number | null
          gamification_points: number | null
          id: string
          invited_by: string | null
          last_seen: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          successful_trades_count: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_image?: string | null
          created_at?: string
          display_name?: string | null
          gamification_level?: number | null
          gamification_points?: number | null
          id?: string
          invited_by?: string | null
          last_seen?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          successful_trades_count?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_image?: string | null
          created_at?: string
          display_name?: string | null
          gamification_level?: number | null
          gamification_points?: number | null
          id?: string
          invited_by?: string | null
          last_seen?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          successful_trades_count?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_completions: {
        Row: {
          completed_at: string
          correct_answers: number
          difficulty: string
          id: string
          quiz_id: string
          score: number
          time_used: number
          total_questions: number
          user_id: string
        }
        Insert: {
          completed_at?: string
          correct_answers: number
          difficulty: string
          id?: string
          quiz_id: string
          score: number
          time_used: number
          total_questions: number
          user_id: string
        }
        Update: {
          completed_at?: string
          correct_answers?: number
          difficulty?: string
          id?: string
          quiz_id?: string
          score?: number
          time_used?: number
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_completions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_xp_bonuses: {
        Row: {
          awarded_at: string
          bonus_xp: number
          difficulty: string
          id: string
          quiz_id: string
          score: number
          user_id: string
        }
        Insert: {
          awarded_at?: string
          bonus_xp: number
          difficulty: string
          id?: string
          quiz_id: string
          score: number
          user_id: string
        }
        Update: {
          awarded_at?: string
          bonus_xp?: number
          difficulty?: string
          id?: string
          quiz_id?: string
          score?: number
          user_id?: string
        }
        Relationships: []
      }
      quizzes: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          difficulty: string
          id: string
          questions: Json
          time_limit: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          difficulty: string
          id?: string
          questions: Json
          time_limit?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          difficulty?: string
          id?: string
          questions?: Json
          time_limit?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          post_id: string
          reason: string
          reported_by: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          post_id: string
          reason: string
          reported_by: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          post_id?: string
          reason?: string
          reported_by?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_posts: {
        Row: {
          id: string
          post_id: string
          saved_at: string
          user_id: string
        }
        Insert: {
          id?: string
          post_id: string
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          post_id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_saved_posts_post_id"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          started_at: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          started_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trade_chats: {
        Row: {
          created_at: string
          id: string
          initiator_id: string
          is_active: boolean
          recipient_id: string
          trade_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          initiator_id: string
          is_active?: boolean
          recipient_id: string
          trade_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          initiator_id?: string
          is_active?: boolean
          recipient_id?: string
          trade_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_chats_trade_id_fkey"
            columns: ["trade_id"]
            isOneToOne: false
            referencedRelation: "herb_trades"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_confirmations: {
        Row: {
          chat_id: string
          confirmed_at: string
          id: string
          user_id: string
        }
        Insert: {
          chat_id: string
          confirmed_at?: string
          id?: string
          user_id: string
        }
        Update: {
          chat_id?: string
          confirmed_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_confirmations_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "trade_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_messages: {
        Row: {
          chat_id: string
          content: string
          created_at: string
          file_url: string | null
          id: string
          message_type: string
          sender_id: string
        }
        Insert: {
          chat_id: string
          content: string
          created_at?: string
          file_url?: string | null
          id?: string
          message_type?: string
          sender_id: string
        }
        Update: {
          chat_id?: string
          content?: string
          created_at?: string
          file_url?: string | null
          id?: string
          message_type?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "trade_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: number
          id: string
          points_earned: number
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_id: number
          id?: string
          points_earned?: number
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: number
          id?: string
          points_earned?: number
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_actions: {
        Row: {
          action_data: Json | null
          action_type: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          action_data?: Json | null
          action_type: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          action_data?: Json | null
          action_type?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_garden_achievements: {
        Row: {
          achievement_key: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_key: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_key?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_garden_cells: {
        Row: {
          created_at: string
          garden_id: string
          harvested_at: string | null
          id: string
          notes: string | null
          plant_id: string | null
          planted_at: string | null
          position_x: number
          position_y: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          garden_id: string
          harvested_at?: string | null
          id?: string
          notes?: string | null
          plant_id?: string | null
          planted_at?: string | null
          position_x: number
          position_y: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          garden_id?: string
          harvested_at?: string | null
          id?: string
          notes?: string | null
          plant_id?: string | null
          planted_at?: string | null
          position_x?: number
          position_y?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_garden_cells_garden_id_fkey"
            columns: ["garden_id"]
            isOneToOne: false
            referencedRelation: "user_gardens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_garden_cells_plant_id_fkey"
            columns: ["plant_id"]
            isOneToOne: false
            referencedRelation: "garden_plants_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      user_garden_compost_log: {
        Row: {
          fed_at: string
          garden_id: string
          id: string
          user_id: string
        }
        Insert: {
          fed_at?: string
          garden_id: string
          id?: string
          user_id: string
        }
        Update: {
          fed_at?: string
          garden_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_garden_compost_log_garden_id_fkey"
            columns: ["garden_id"]
            isOneToOne: false
            referencedRelation: "user_gardens"
            referencedColumns: ["id"]
          },
        ]
      }
      user_gardens: {
        Row: {
          compost_last_decay_at: string
          compost_last_fed_at: string | null
          compost_level: number
          created_at: string
          grid_cols: number
          grid_rows: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          compost_last_decay_at?: string
          compost_last_fed_at?: string | null
          compost_level?: number
          created_at?: string
          grid_cols?: number
          grid_rows?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          compost_last_decay_at?: string
          compost_last_fed_at?: string | null
          compost_level?: number
          created_at?: string
          grid_cols?: number
          grid_rows?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_herb_achievements: {
        Row: {
          achievement_id: number
          id: string
          points_earned: number
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_id: number
          id?: string
          points_earned?: number
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: number
          id?: string
          points_earned?: number
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_herb_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "herb_achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["admin_app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["admin_app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["admin_app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string | null
          id: string
          invite_code: string | null
          language: string | null
          location: string | null
          notification_comments: boolean | null
          notification_mentions: boolean | null
          profile_visibility: string | null
          push_notifications: boolean | null
          show_location: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          invite_code?: string | null
          language?: string | null
          location?: string | null
          notification_comments?: boolean | null
          notification_mentions?: boolean | null
          profile_visibility?: string | null
          push_notifications?: boolean | null
          show_location?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          invite_code?: string | null
          language?: string | null
          location?: string | null
          notification_comments?: boolean | null
          notification_mentions?: boolean | null
          profile_visibility?: string | null
          push_notifications?: boolean | null
          show_location?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_stats: {
        Row: {
          content_shared: number | null
          groups_created: number | null
          groups_joined: number | null
          hard_quizzes_completed: number | null
          id: string
          likes_received: number | null
          member_since: string | null
          posts_commented: number | null
          posts_created: number | null
          quizzes_completed: number | null
          updated_at: string
          user_id: string
          visual_posts_created: number | null
        }
        Insert: {
          content_shared?: number | null
          groups_created?: number | null
          groups_joined?: number | null
          hard_quizzes_completed?: number | null
          id?: string
          likes_received?: number | null
          member_since?: string | null
          posts_commented?: number | null
          posts_created?: number | null
          quizzes_completed?: number | null
          updated_at?: string
          user_id: string
          visual_posts_created?: number | null
        }
        Update: {
          content_shared?: number | null
          groups_created?: number | null
          groups_joined?: number | null
          hard_quizzes_completed?: number | null
          id?: string
          likes_received?: number | null
          member_since?: string | null
          posts_commented?: number | null
          posts_created?: number | null
          quizzes_completed?: number | null
          updated_at?: string
          user_id?: string
          visual_posts_created?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_quiz_xp_bonus:
        | {
            Args: {
              p_difficulty: string
              p_quiz_id: string
              p_score: number
              p_user_id: string
            }
            Returns: number
          }
        | {
            Args: {
              p_correct_answers?: number
              p_difficulty: string
              p_quiz_id: string
              p_score: number
              p_user_id: string
            }
            Returns: number
          }
      can_access_feature: {
        Args: { feature_name: string; user_uuid: string }
        Returns: boolean
      }
      cancel_subscription: { Args: { user_uuid: string }; Returns: boolean }
      cleanup_expired_trades: { Args: never; Returns: undefined }
      complete_trade: { Args: { p_chat_id: string }; Returns: string }
      confirm_trade: { Args: { p_chat_id: string }; Returns: string }
      create_activity: {
        Args: {
          p_action_text: string
          p_activity_type: string
          p_target_id?: string
          p_target_text?: string
          p_target_type?: string
          p_user_id: string
        }
        Returns: string
      }
      create_notification: {
        Args: {
          p_icon?: string
          p_link?: string
          p_message: string
          p_related_comment_id?: string
          p_related_post_id?: string
          p_related_quiz_id?: string
          p_related_user_id?: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      feed_compost: { Args: { p_garden_id: string }; Returns: number }
      get_monthly_quiz_count: { Args: { user_uuid: string }; Returns: number }
      get_user_role: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      get_user_subscription: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["subscription_plan"]
      }
      global_search: {
        Args: { search_term: string }
        Returns: {
          avatar_url: string
          content: string
          created_at: string
          display_name: string
          group_id: string
          id: string
          title: string
          type: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["admin_app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_invite_clicks: { Args: { p_slug: string }; Returns: string }
      increment_invite_signups: { Args: { p_slug: string }; Returns: undefined }
      increment_quiz_count: { Args: { user_uuid: string }; Returns: number }
      increment_successful_trades: {
        Args: { p_chat_id: string }
        Returns: undefined
      }
      schedule_cleanup: { Args: never; Returns: undefined }
    }
    Enums: {
      admin_app_role: "admin" | "moderator" | "user"
      subscription_plan: "free" | "monthly" | "intermediate" | "premium"
      user_role: "admin" | "user"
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
      admin_app_role: ["admin", "moderator", "user"],
      subscription_plan: ["free", "monthly", "intermediate", "premium"],
      user_role: ["admin", "user"],
    },
  },
} as const
