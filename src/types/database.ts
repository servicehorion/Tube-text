// Types générés depuis le schéma Supabase — NE PAS MODIFIER MANUELLEMENT
// Régénérer avec : npx supabase gen types typescript --project-id wzqcrfihmkvddjufxwps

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
      addresses: {
        Row: {
          city: string | null
          country: string
          created_at: string
          full_address: string
          id: string
          is_default: boolean
          label: string
          lat: number | null
          line1: string | null
          line2: string | null
          lng: number | null
          postal_code: string | null
          user_id: string
        }
        Insert: {
          city?: string | null
          country?: string
          created_at?: string
          full_address: string
          id?: string
          is_default?: boolean
          label: string
          lat?: number | null
          line1?: string | null
          line2?: string | null
          lng?: number | null
          postal_code?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string
          created_at?: string
          full_address?: string
          id?: string
          is_default?: boolean
          label?: string
          lat?: number | null
          line1?: string | null
          line2?: string | null
          lng?: number | null
          postal_code?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          created_at: string
          dish_id: string
          id: string
          notes: string | null
          options: Json | null
          qty: number
          restaurant_id: string
          unit_price_xaf_snapshot: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dish_id: string
          id?: string
          notes?: string | null
          options?: Json | null
          qty?: number
          restaurant_id: string
          unit_price_xaf_snapshot?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dish_id?: string
          id?: string
          notes?: string | null
          options?: Json | null
          qty?: number
          restaurant_id?: string
          unit_price_xaf_snapshot?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dishes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image: string | null
          is_active: boolean
          is_available: boolean
          name: string
          options_groups: Json | null
          popular: boolean
          price_xaf: number
          restaurant_id: string
          section: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_active?: boolean
          is_available?: boolean
          name: string
          options_groups?: Json | null
          popular?: boolean
          price_xaf: number
          restaurant_id: string
          section?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          is_active?: boolean
          is_available?: boolean
          name?: string
          options_groups?: Json | null
          popular?: boolean
          price_xaf?: number
          restaurant_id?: string
          section?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dishes_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_dishes: {
        Row: {
          created_at: string
          dish_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dish_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          dish_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorite_dishes_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_dishes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_restaurants: {
        Row: {
          created_at: string
          restaurant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          restaurant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          restaurant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorite_restaurants_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorite_restaurants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_prefs: {
        Row: {
          app_news: boolean
          delivery_tracking: boolean
          newsletter: boolean
          order_updates: boolean
          promos: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          app_news?: boolean
          delivery_tracking?: boolean
          newsletter?: boolean
          order_updates?: boolean
          promos?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          app_news?: boolean
          delivery_tracking?: boolean
          newsletter?: boolean
          order_updates?: boolean
          promos?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_prefs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          related_order_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          related_order_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          related_order_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_faq: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_active: boolean
          question: string
          sort_order: number
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_active?: boolean
          question: string
          sort_order?: number
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_active?: boolean
          question?: string
          sort_order?: number
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          created_at: string
          id: string
          message: string
          status: string
          subject: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          status?: string
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          status?: string
          subject?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_privacy_settings: {
        Row: {
          analytics: boolean
          marketing: boolean
          personalization: boolean
          updated_at: string
          user_id: string
          visibility: string
        }
        Insert: {
          analytics?: boolean
          marketing?: boolean
          personalization?: boolean
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          analytics?: boolean
          marketing?: boolean
          personalization?: boolean
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_privacy_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          dish_id: string
          dish_name_snapshot: string
          id: string
          options: Json | null
          options_summary: string | null
          order_id: string
          qty: number
          special_instructions: string | null
          unit_price_xaf_snapshot: number
        }
        Insert: {
          created_at?: string
          dish_id: string
          dish_name_snapshot: string
          id?: string
          options?: Json | null
          options_summary?: string | null
          order_id: string
          qty: number
          special_instructions?: string | null
          unit_price_xaf_snapshot: number
        }
        Update: {
          created_at?: string
          dish_id?: string
          dish_name_snapshot?: string
          id?: string
          options?: Json | null
          options_summary?: string | null
          order_id?: string
          qty?: number
          special_instructions?: string | null
          unit_price_xaf_snapshot?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_dish_id_fkey"
            columns: ["dish_id"]
            isOneToOne: false
            referencedRelation: "dishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_timeline_events: {
        Row: {
          created_at: string
          id: string
          note: string | null
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          order_id?: string
          status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "order_timeline_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          delivery_address_id: string | null
          delivery_address_snapshot: string | null
          delivery_fee_xaf: number
          discount_xaf: number
          id: string
          payment_method_id: string | null
          promo_code: string | null
          rating: number | null
          rating_comment: string | null
          restaurant_id: string
          service_fee_xaf: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal_xaf: number
          total_xaf: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          delivery_address_id?: string | null
          delivery_address_snapshot?: string | null
          delivery_fee_xaf?: number
          discount_xaf?: number
          id?: string
          payment_method_id?: string | null
          promo_code?: string | null
          rating?: number | null
          rating_comment?: string | null
          restaurant_id: string
          service_fee_xaf?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_xaf?: number
          total_xaf?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_address_id?: string | null
          delivery_address_snapshot?: string | null
          delivery_fee_xaf?: number
          discount_xaf?: number
          id?: string
          payment_method_id?: string | null
          promo_code?: string | null
          rating?: number | null
          rating_comment?: string | null
          restaurant_id?: string
          service_fee_xaf?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_xaf?: number
          total_xaf?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_delivery_address_id_fkey"
            columns: ["delivery_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          brand: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_default: boolean
          label: string
          last4: string | null
          phone_number: string | null
          type: Database["public"]["Enums"]["payment_method_type"]
          user_id: string
        }
        Insert: {
          brand?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_default?: boolean
          label: string
          last4?: string | null
          phone_number?: string | null
          type: Database["public"]["Enums"]["payment_method_type"]
          user_id: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_default?: boolean
          label?: string
          last4?: string | null
          phone_number?: string | null
          type?: Database["public"]["Enums"]["payment_method_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          birth_date: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          loyalty_points: number
          loyalty_tier: string
          phone: string | null
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          birth_date?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          loyalty_points?: number
          loyalty_tier?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          birth_date?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          loyalty_points?: number
          loyalty_tier?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      restaurants: {
        Row: {
          category: string
          cover_image: string | null
          created_at: string
          delivery_fee_xaf: number
          delivery_label: string
          delivery_time_max: number
          delivery_time_min: number
          description: string | null
          eta: string
          id: string
          image: string | null
          is_active: boolean
          name: string
          owner_id: string | null
          rating: number
          slug: string
          updated_at: string
        }
        Insert: {
          category?: string
          cover_image?: string | null
          created_at?: string
          delivery_fee_xaf?: number
          delivery_label?: string
          delivery_time_max?: number
          delivery_time_min?: number
          description?: string | null
          eta?: string
          id?: string
          image?: string | null
          is_active?: boolean
          name: string
          owner_id?: string | null
          rating?: number
          slug: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_image?: string | null
          created_at?: string
          delivery_fee_xaf?: number
          delivery_label?: string
          delivery_time_max?: number
          delivery_time_min?: number
          description?: string | null
          eta?: string
          id?: string
          image?: string | null
          is_active?: boolean
          name?: string
          owner_id?: string | null
          rating?: number
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          language: string
          theme: string
          updated_at: string
          user_id: string
        }
        Insert: {
          language?: string
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          language?: string
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount_xaf: number
          created_at: string
          id: string
          label: string
          related_order_id: string | null
          related_user_id: string | null
          type: Database["public"]["Enums"]["wallet_tx_type"]
          user_id: string
        }
        Insert: {
          amount_xaf: number
          created_at?: string
          id?: string
          label: string
          related_order_id?: string | null
          related_user_id?: string | null
          type: Database["public"]["Enums"]["wallet_tx_type"]
          user_id: string
        }
        Update: {
          amount_xaf?: number
          created_at?: string
          id?: string
          label?: string
          related_order_id?: string | null
          related_user_id?: string | null
          type?: Database["public"]["Enums"]["wallet_tx_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_related_user_id_fkey"
            columns: ["related_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      wallet_balance: {
        Row: {
          balance_xaf: number | null
          currency: string | null
          last_transaction_at: string | null
          transaction_count: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      generate_slug: { Args: { input: string }; Returns: string }
      get_unread_notification_count: {
        Args: { p_user_id: string }
        Returns: number
      }
    }
    Enums: {
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "on_the_way"
        | "delivered"
        | "cancelled"
      payment_method_type:
        | "visa"
        | "mastercard"
        | "mobile_money"
        | "cash"
        | "wallet"
        | "apple_pay"
        | "klarna"
      wallet_tx_type:
        | "topup"
        | "order"
        | "transfer_out"
        | "transfer_in"
        | "request"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helpers de commodité
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"]

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"]

export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T]
