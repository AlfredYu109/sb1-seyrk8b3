export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          bio: string
          city: string
          neighborhood: string
          availability: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          bio?: string
          city: string
          neighborhood?: string
          availability?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          bio?: string
          city?: string
          neighborhood?: string
          availability?: string
          created_at?: string
          updated_at?: string
        }
      }
      interests: {
        Row: {
          id: string
          profile_id: string
          tag: string
          created_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          tag: string
          created_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          tag?: string
          created_at?: string
        }
      }
      activities: {
        Row: {
          id: string
          profile_id: string
          activity: string
          created_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          activity: string
          created_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          activity?: string
          created_at?: string
        }
      }
      connections: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          status: string
          message: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          status?: string
          message?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          status?: string
          message?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
