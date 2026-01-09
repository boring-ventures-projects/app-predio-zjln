export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          first_name: string | null
          last_name: string | null
          avatar_url: string | null
          updated_at: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          phone: string | null
          bio: string | null
          company_name: string | null
          license_number: string | null
          verified_agent: boolean | null
          rating: number | null
          total_reviews: number | null
          properties_sold: number | null
          properties_rented: number | null
          years_experience: number | null
          specialties: Json | null
          service_areas: Json | null
          whatsapp_number: string | null
          facebook_url: string | null
          instagram_url: string | null
          linkedin_url: string | null
          website_url: string | null
          is_active: boolean | null
          last_seen: string | null
          notification_preferences: Json | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          first_name?: string | null
          last_name?: string | null
          avatar_url?: string | null
          updated_at?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          phone?: string | null
          bio?: string | null
          company_name?: string | null
          license_number?: string | null
          verified_agent?: boolean | null
          rating?: number | null
          total_reviews?: number | null
          properties_sold?: number | null
          properties_rented?: number | null
          years_experience?: number | null
          specialties?: Json | null
          service_areas?: Json | null
          whatsapp_number?: string | null
          facebook_url?: string | null
          instagram_url?: string | null
          linkedin_url?: string | null
          website_url?: string | null
          is_active?: boolean | null
          last_seen?: string | null
          notification_preferences?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          avatar_url?: string | null
          updated_at?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          phone?: string | null
          bio?: string | null
          company_name?: string | null
          license_number?: string | null
          verified_agent?: boolean | null
          rating?: number | null
          total_reviews?: number | null
          properties_sold?: number | null
          properties_rented?: number | null
          years_experience?: number | null
          specialties?: Json | null
          service_areas?: Json | null
          whatsapp_number?: string | null
          facebook_url?: string | null
          instagram_url?: string | null
          linkedin_url?: string | null
          website_url?: string | null
          is_active?: boolean | null
          last_seen?: string | null
          notification_preferences?: Json | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          id: string
          agent_id: string
          title: string
          description: string
          property_type: Database["public"]["Enums"]["property_type"]
          operation_type: Database["public"]["Enums"]["operation_type"]
          price: number | null
          price_per_m2: number | null
          currency: string | null
          address: string
          neighborhood: string | null
          city: string
          state: string | null
          country: string | null
          postal_code: string | null
          latitude: number
          longitude: number
          location: unknown | null
          bedrooms: number | null
          bathrooms: number | null
          half_bathrooms: number | null
          parking_spaces: number | null
          total_area_m2: number | null
          built_area_m2: number | null
          lot_area_m2: number | null
          floors: number | null
          year_built: number | null
          amenities: Json | null
          features: Json | null
          main_image_url: string | null
          images: string[] | null
          virtual_tour_url: string | null
          video_url: string | null
          floor_plan_urls: string[] | null
          status: Database["public"]["Enums"]["property_status"] | null
          featured: boolean | null
          views_count: number | null
          favorites_count: number | null
          created_at: string | null
          updated_at: string | null
          published_at: string | null
          sold_at: string | null
          search_vector: unknown | null
          visit_availability_days: string[] | null
          visit_time_slots: string[] | null
          visit_duration_default: number | null
          visit_notes: string | null
        }
        Insert: {
          id?: string
          agent_id: string
          title: string
          description: string
          property_type: Database["public"]["Enums"]["property_type"]
          operation_type: Database["public"]["Enums"]["operation_type"]
          price?: number | null
          price_per_m2?: number | null
          currency?: string | null
          address: string
          neighborhood?: string | null
          city: string
          state?: string | null
          country?: string | null
          postal_code?: string | null
          latitude: number
          longitude: number
          location?: unknown | null
          bedrooms?: number | null
          bathrooms?: number | null
          half_bathrooms?: number | null
          parking_spaces?: number | null
          total_area_m2?: number | null
          built_area_m2?: number | null
          lot_area_m2?: number | null
          floors?: number | null
          year_built?: number | null
          amenities?: Json | null
          features?: Json | null
          main_image_url?: string | null
          images?: string[] | null
          virtual_tour_url?: string | null
          video_url?: string | null
          floor_plan_urls?: string[] | null
          status?: Database["public"]["Enums"]["property_status"] | null
          featured?: boolean | null
          views_count?: number | null
          favorites_count?: number | null
          created_at?: string | null
          updated_at?: string | null
          published_at?: string | null
          sold_at?: string | null
          search_vector?: unknown | null
          visit_availability_days?: string[] | null
          visit_time_slots?: string[] | null
          visit_duration_default?: number | null
          visit_notes?: string | null
        }
        Update: {
          id?: string
          agent_id?: string
          title?: string
          description?: string
          property_type?: Database["public"]["Enums"]["property_type"]
          operation_type?: Database["public"]["Enums"]["operation_type"]
          price?: number | null
          price_per_m2?: number | null
          currency?: string | null
          address?: string
          neighborhood?: string | null
          city?: string
          state?: string | null
          country?: string | null
          postal_code?: string | null
          latitude?: number
          longitude?: number
          location?: unknown | null
          bedrooms?: number | null
          bathrooms?: number | null
          half_bathrooms?: number | null
          parking_spaces?: number | null
          total_area_m2?: number | null
          built_area_m2?: number | null
          lot_area_m2?: number | null
          floors?: number | null
          year_built?: number | null
          amenities?: Json | null
          features?: Json | null
          main_image_url?: string | null
          images?: string[] | null
          virtual_tour_url?: string | null
          video_url?: string | null
          floor_plan_urls?: string[] | null
          status?: Database["public"]["Enums"]["property_status"] | null
          featured?: boolean | null
          views_count?: number | null
          favorites_count?: number | null
          created_at?: string | null
          updated_at?: string | null
          published_at?: string | null
          sold_at?: string | null
          search_vector?: unknown | null
          visit_availability_days?: string[] | null
          visit_time_slots?: string[] | null
          visit_duration_default?: number | null
          visit_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          id: string
          property_id: string
          client_id: string | null
          agent_id: string
          scheduled_date: string
          duration_minutes: number | null
          status: Database["public"]["Enums"]["visit_status"] | null
          notes: string | null
          client_notes: string | null
          agent_notes: string | null
          client_confirmed: boolean | null
          agent_confirmed: boolean | null
          property_rating: number | null
          agent_rating: number | null
          created_at: string | null
          updated_at: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cancellation_reason: string | null
          completed_at: string | null
          lead_id: string | null
        }
        Insert: {
          id?: string
          property_id: string
          client_id?: string | null
          agent_id: string
          scheduled_date: string
          duration_minutes?: number | null
          status?: Database["public"]["Enums"]["visit_status"] | null
          notes?: string | null
          client_notes?: string | null
          agent_notes?: string | null
          client_confirmed?: boolean | null
          agent_confirmed?: boolean | null
          property_rating?: number | null
          agent_rating?: number | null
          created_at?: string | null
          updated_at?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          completed_at?: string | null
          lead_id?: string | null
        }
        Update: {
          id?: string
          property_id?: string
          client_id?: string | null
          agent_id?: string
          scheduled_date?: string
          duration_minutes?: number | null
          status?: Database["public"]["Enums"]["visit_status"] | null
          notes?: string | null
          client_notes?: string | null
          agent_notes?: string | null
          client_confirmed?: boolean | null
          agent_confirmed?: boolean | null
          property_rating?: number | null
          agent_rating?: number | null
          created_at?: string | null
          updated_at?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancellation_reason?: string | null
          completed_at?: string | null
          lead_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          id: string
          property_id: string | null
          client_id: string
          agent_id: string
          is_active: boolean | null
          last_message_at: string | null
          last_message_preview: string | null
          client_unread_count: number | null
          agent_unread_count: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          property_id?: string | null
          client_id: string
          agent_id: string
          is_active?: boolean | null
          last_message_at?: string | null
          last_message_preview?: string | null
          client_unread_count?: number | null
          agent_unread_count?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          property_id?: string | null
          client_id?: string
          agent_id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          last_message_preview?: string | null
          client_unread_count?: number | null
          agent_unread_count?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          content: string
          message_type: string | null
          attachments: Json | null
          status: Database["public"]["Enums"]["message_status"] | null
          is_edited: boolean | null
          edited_at: string | null
          created_at: string | null
          read_at: string | null
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id: string
          content: string
          message_type?: string | null
          attachments?: Json | null
          status?: Database["public"]["Enums"]["message_status"] | null
          is_edited?: boolean | null
          edited_at?: string | null
          created_at?: string | null
          read_at?: string | null
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string
          content?: string
          message_type?: string | null
          attachments?: Json | null
          status?: Database["public"]["Enums"]["message_status"] | null
          is_edited?: boolean | null
          edited_at?: string | null
          created_at?: string | null
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          property_id: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          property_id: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          property_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_searches: {
        Row: {
          id: string
          user_id: string
          name: string | null
          filters: Json
          notification_enabled: boolean | null
          notification_frequency: string | null
          created_at: string | null
          updated_at: string | null
          last_notified_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name?: string | null
          filters: Json
          notification_enabled?: boolean | null
          notification_frequency?: string | null
          created_at?: string | null
          updated_at?: string | null
          last_notified_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string | null
          filters?: Json
          notification_enabled?: boolean | null
          notification_frequency?: string | null
          created_at?: string | null
          updated_at?: string | null
          last_notified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_assessments: {
        Row: {
          id: string
          user_id: string
          monthly_income: number
          other_income: number | null
          monthly_expenses: number | null
          existing_debts: number | null
          max_loan_amount: number | null
          recommended_loan_amount: number | null
          max_monthly_payment: number | null
          debt_to_income_ratio: number | null
          preferred_term_months: number | null
          preferred_interest_rate: number | null
          down_payment_percentage: number | null
          created_at: string | null
          updated_at: string | null
          expires_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          monthly_income: number
          other_income?: number | null
          monthly_expenses?: number | null
          existing_debts?: number | null
          max_loan_amount?: number | null
          recommended_loan_amount?: number | null
          max_monthly_payment?: number | null
          debt_to_income_ratio?: number | null
          preferred_term_months?: number | null
          preferred_interest_rate?: number | null
          down_payment_percentage?: number | null
          created_at?: string | null
          updated_at?: string | null
          expires_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          monthly_income?: number
          other_income?: number | null
          monthly_expenses?: number | null
          existing_debts?: number | null
          max_loan_amount?: number | null
          recommended_loan_amount?: number | null
          max_monthly_payment?: number | null
          debt_to_income_ratio?: number | null
          preferred_term_months?: number | null
          preferred_interest_rate?: number | null
          down_payment_percentage?: number | null
          created_at?: string | null
          updated_at?: string | null
          expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credit_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_packages: {
        Row: {
          id: string
          name: string
          package_type: Database["public"]["Enums"]["package_type"]
          monthly_listings_limit: number
          featured_listings_limit: number
          photos_per_listing_limit: number
          virtual_tours_included: boolean | null
          analytics_access: boolean | null
          priority_support: boolean | null
          monthly_price: number
          annual_price: number | null
          currency: string | null
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          package_type: Database["public"]["Enums"]["package_type"]
          monthly_listings_limit: number
          featured_listings_limit: number
          photos_per_listing_limit: number
          virtual_tours_included?: boolean | null
          analytics_access?: boolean | null
          priority_support?: boolean | null
          monthly_price: number
          annual_price?: number | null
          currency?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          package_type?: Database["public"]["Enums"]["package_type"]
          monthly_listings_limit?: number
          featured_listings_limit?: number
          photos_per_listing_limit?: number
          virtual_tours_included?: boolean | null
          analytics_access?: boolean | null
          priority_support?: boolean | null
          monthly_price?: number
          annual_price?: number | null
          currency?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      agent_subscriptions: {
        Row: {
          id: string
          agent_id: string
          package_id: string
          start_date: string
          end_date: string
          is_active: boolean | null
          listings_used: number | null
          featured_listings_used: number | null
          payment_status: string | null
          payment_method: string | null
          created_at: string | null
          updated_at: string | null
          cancelled_at: string | null
        }
        Insert: {
          id?: string
          agent_id: string
          package_id: string
          start_date: string
          end_date: string
          is_active?: boolean | null
          listings_used?: number | null
          featured_listings_used?: number | null
          payment_status?: string | null
          payment_method?: string | null
          created_at?: string | null
          updated_at?: string | null
          cancelled_at?: string | null
        }
        Update: {
          id?: string
          agent_id?: string
          package_id?: string
          start_date?: string
          end_date?: string
          is_active?: boolean | null
          listings_used?: number | null
          featured_listings_used?: number | null
          payment_status?: string | null
          payment_method?: string | null
          created_at?: string | null
          updated_at?: string | null
          cancelled_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_subscriptions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_subscriptions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "agent_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          body: string
          type: string
          reference_id: string | null
          reference_type: string | null
          is_read: boolean | null
          read_at: string | null
          created_at: string | null
          expires_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          body: string
          type: string
          reference_id?: string | null
          reference_type?: string | null
          is_read?: boolean | null
          read_at?: string | null
          created_at?: string | null
          expires_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          body?: string
          type?: string
          reference_id?: string | null
          reference_type?: string | null
          is_read?: boolean | null
          read_at?: string | null
          created_at?: string | null
          expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_logs: {
        Row: {
          id: string
          user_id: string | null
          event_type: string
          event_data: Json | null
          property_id: string | null
          agent_id: string | null
          ip_address: string | null
          user_agent: string | null
          platform: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          event_type: string
          event_data?: Json | null
          property_id?: string | null
          agent_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          platform?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          event_type?: string
          event_data?: Json | null
          property_id?: string | null
          agent_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          platform?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          id: string
          agent_id: string
          first_name: string
          last_name: string | null
          phone: string
          email: string | null
          status: Database["public"]["Enums"]["lead_status"]
          source: Database["public"]["Enums"]["lead_source"]
          source_details: Json | null
          interested_properties: string[] | null
          budget_min: number | null
          budget_max: number | null
          currency: string | null
          preferred_operation_type: Database["public"]["Enums"]["operation_type"] | null
          preferred_property_types: Database["public"]["Enums"]["property_type"][] | null
          preferred_locations: Json | null
          notes: string | null
          tags: string[] | null
          priority: Database["public"]["Enums"]["lead_priority"] | null
          converted_user_id: string | null
          converted_at: string | null
          consent_data_processing: boolean | null
          consent_marketing: boolean | null
          consent_date: string | null
          created_at: string | null
          updated_at: string | null
          last_contact_at: string | null
          next_followup_at: string | null
        }
        Insert: {
          id?: string
          agent_id: string
          first_name: string
          last_name?: string | null
          phone: string
          email?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          source: Database["public"]["Enums"]["lead_source"]
          source_details?: Json | null
          interested_properties?: string[] | null
          budget_min?: number | null
          budget_max?: number | null
          currency?: string | null
          preferred_operation_type?: Database["public"]["Enums"]["operation_type"] | null
          preferred_property_types?: Database["public"]["Enums"]["property_type"][] | null
          preferred_locations?: Json | null
          notes?: string | null
          tags?: string[] | null
          priority?: Database["public"]["Enums"]["lead_priority"] | null
          converted_user_id?: string | null
          converted_at?: string | null
          consent_data_processing?: boolean | null
          consent_marketing?: boolean | null
          consent_date?: string | null
          created_at?: string | null
          updated_at?: string | null
          last_contact_at?: string | null
          next_followup_at?: string | null
        }
        Update: {
          id?: string
          agent_id?: string
          first_name?: string
          last_name?: string | null
          phone?: string
          email?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          source?: Database["public"]["Enums"]["lead_source"]
          source_details?: Json | null
          interested_properties?: string[] | null
          budget_min?: number | null
          budget_max?: number | null
          currency?: string | null
          preferred_operation_type?: Database["public"]["Enums"]["operation_type"] | null
          preferred_property_types?: Database["public"]["Enums"]["property_type"][] | null
          preferred_locations?: Json | null
          notes?: string | null
          tags?: string[] | null
          priority?: Database["public"]["Enums"]["lead_priority"] | null
          converted_user_id?: string | null
          converted_at?: string | null
          consent_data_processing?: boolean | null
          consent_marketing?: boolean | null
          consent_date?: string | null
          created_at?: string | null
          updated_at?: string | null
          last_contact_at?: string | null
          next_followup_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_converted_user_id_fkey"
            columns: ["converted_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_interactions: {
        Row: {
          id: string
          lead_id: string
          agent_id: string
          interaction_type: Database["public"]["Enums"]["interaction_type"]
          channel: Database["public"]["Enums"]["communication_channel"]
          content: string | null
          metadata: Json | null
          scheduled_at: string | null
          completed_at: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          lead_id: string
          agent_id: string
          interaction_type: Database["public"]["Enums"]["interaction_type"]
          channel: Database["public"]["Enums"]["communication_channel"]
          content?: string | null
          metadata?: Json | null
          scheduled_at?: string | null
          completed_at?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          lead_id?: string
          agent_id?: string
          interaction_type?: Database["public"]["Enums"]["interaction_type"]
          channel?: Database["public"]["Enums"]["communication_channel"]
          content?: string | null
          metadata?: Json | null
          scheduled_at?: string | null
          completed_at?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_interactions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_interests: {
        Row: {
          id: string
          property_id: string
          lead_id: string | null
          user_id: string | null
          interest_level: Database["public"]["Enums"]["interest_level"] | null
          notes: string | null
          shown_at: string | null
          feedback: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          property_id: string
          lead_id?: string | null
          user_id?: string | null
          interest_level?: Database["public"]["Enums"]["interest_level"] | null
          notes?: string | null
          shown_at?: string | null
          feedback?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          property_id?: string
          lead_id?: string | null
          user_id?: string | null
          interest_level?: Database["public"]["Enums"]["interest_level"] | null
          notes?: string | null
          shown_at?: string | null
          feedback?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_interests_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_interests_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      amenities: {
        Row: {
          id: string
          name: string
          description: string | null
          icon: string | null
          category: string | null
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon?: string | null
          category?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon?: string | null
          category?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      property_amenities: {
        Row: {
          id: string
          property_id: string
          amenity_id: string
          created_at: string | null
        }
        Insert: {
          id?: string
          property_id: string
          amenity_id: string
          created_at?: string | null
        }
        Update: {
          id?: string
          property_id?: string
          amenity_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_amenities_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_amenities_amenity_id_fkey"
            columns: ["amenity_id"]
            isOneToOne: false
            referencedRelation: "amenities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_property_amenities: {
        Args: {
          property_uuid: string
        }
        Returns: {
          id: string
          name: string
          description: string | null
          icon: string | null
          category: string | null
        }[]
      }
      increment_property_views: {
        Args: {
          property_id: string
        }
        Returns: void
      }
      convert_lead_to_user: {
        Args: {
          lead_uuid: string
          user_email: string
          user_password: string
          additional_profile_data: Json
        }
        Returns: {
          success: boolean
          user_id: string | null
          error: string | null
        }
      }
    }
    Enums: {
      user_role: "client" | "agent" | "admin"
      property_type: "house" | "apartment" | "land" | "commercial" | "office"
      operation_type: "sale" | "rent" | "anticretic"
      property_status: "active" | "sold" | "rented" | "inactive" | "pending"
      visit_status: "pending" | "confirmed" | "completed" | "cancelled" | "rescheduled"
      message_status: "sent" | "delivered" | "read"
      package_type: "basic" | "professional" | "premium"
      lead_status: "prospect" | "contacted" | "active" | "converted" | "lost" | "inactive"
      lead_source: "whatsapp" | "facebook" | "instagram" | "phone" | "referral" | "walk_in" | "website" | "other"
      lead_priority: "low" | "medium" | "high" | "urgent"
      interaction_type: "call" | "whatsapp_message" | "email" | "meeting" | "property_visit" | "follow_up"
      communication_channel: "whatsapp" | "phone" | "email" | "in_person" | "facebook" | "instagram"
      interest_level: "interested" | "very_interested" | "not_interested" | "visited" | "made_offer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

// Legacy exports for backward compatibility
export type UserRole = Database["public"]["Enums"]["user_role"]
export type PropertyType = Database["public"]["Enums"]["property_type"]
export type OperationType = Database["public"]["Enums"]["operation_type"]
export type PropertyStatus = Database["public"]["Enums"]["property_status"]
export type VisitStatus = Database["public"]["Enums"]["visit_status"]
export type MessageStatus = Database["public"]["Enums"]["message_status"]
export type PackageType = Database["public"]["Enums"]["package_type"]
export type LeadStatus = Database["public"]["Enums"]["lead_status"]
export type LeadSource = Database["public"]["Enums"]["lead_source"]
export type LeadPriority = Database["public"]["Enums"]["lead_priority"]
export type InteractionType = Database["public"]["Enums"]["interaction_type"]
export type CommunicationChannel = Database["public"]["Enums"]["communication_channel"]
export type InterestLevel = Database["public"]["Enums"]["interest_level"]

export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
export type Property = Database["public"]["Tables"]["properties"]["Row"]
export type Visit = Database["public"]["Tables"]["visits"]["Row"]
export type Conversation = Database["public"]["Tables"]["conversations"]["Row"]
export type Message = Database["public"]["Tables"]["messages"]["Row"]
export type Favorite = Database["public"]["Tables"]["favorites"]["Row"]
export type SavedSearch = Database["public"]["Tables"]["saved_searches"]["Row"]
export type CreditAssessment = Database["public"]["Tables"]["credit_assessments"]["Row"]
export type AgentPackage = Database["public"]["Tables"]["agent_packages"]["Row"]
export type AgentSubscription = Database["public"]["Tables"]["agent_subscriptions"]["Row"]
export type Notification = Database["public"]["Tables"]["notifications"]["Row"]
export type ActivityLog = Database["public"]["Tables"]["activity_logs"]["Row"]
export type Lead = Database["public"]["Tables"]["leads"]["Row"]
export type LeadInteraction = Database["public"]["Tables"]["lead_interactions"]["Row"]
export type PropertyInterest = Database["public"]["Tables"]["property_interests"]["Row"]
export type Amenity = Database["public"]["Tables"]["amenities"]["Row"]
export type PropertyAmenity = Database["public"]["Tables"]["property_amenities"]["Row"]
