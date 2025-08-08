import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseUrl) {
  console.warn('NEXT_PUBLIC_SUPABASE_URL is not set. Using placeholder values for development.')
}

if (!supabaseAnonKey) {
  console.warn('NEXT_PUBLIC_SUPABASE_ANON_KEY is not set. Using placeholder values for development.')
}

// Use placeholder values if environment variables are not set
const defaultUrl = 'https://placeholder.supabase.co'
const defaultKey = 'placeholder-anon-key'

export const supabase = createClient(
  supabaseUrl || defaultUrl, 
  supabaseAnonKey || defaultKey
)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string
          role: 'student' | 'advisor' | 'admin'
          student_id: string | null
          advisor_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: 'student' | 'advisor' | 'admin'
          student_id?: string | null
          advisor_id?: string | null
        }
        Update: {
          full_name?: string
          role?: 'student' | 'advisor' | 'admin'
          student_id?: string | null
          advisor_id?: string | null
        }
      }
      courses: {
        Row: {
          id: string
          code: string
          title: string
          description: string | null
          credits: number
          max_seats: number
          enrolled_count: number
          prerequisites: string[]
          semester: string
          year: number
          created_at: string
          updated_at: string
        }
        Insert: {
          code: string
          title: string
          description?: string | null
          credits?: number
          max_seats?: number
          enrolled_count?: number
          prerequisites?: string[]
          semester: string
          year: number
        }
        Update: {
          code?: string
          title?: string
          description?: string | null
          credits?: number
          max_seats?: number
          enrolled_count?: number
          prerequisites?: string[]
          semester?: string
          year?: number
        }
      }
      course_schedules: {
        Row: {
          id: string
          course_id: string
          day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time: string
          end_time: string
          room: string | null
          instructor: string | null
          created_at: string
        }
        Insert: {
          course_id: string
          day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time: string
          end_time: string
          room?: string | null
          instructor?: string | null
        }
        Update: {
          day_of_week?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
          start_time?: string
          end_time?: string
          room?: string | null
          instructor?: string | null
        }
      }
      course_plans: {
        Row: {
          id: string
          student_id: string
          semester: string
          year: number
          status: 'pending' | 'approved' | 'rejected' | 'revision_requested'
          advisor_feedback: string | null
          submitted_at: string
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          student_id: string
          semester: string
          year: number
          status?: 'pending' | 'approved' | 'rejected' | 'revision_requested'
          advisor_feedback?: string | null
        }
        Update: {
          status?: 'pending' | 'approved' | 'rejected' | 'revision_requested'
          advisor_feedback?: string | null
          reviewed_at?: string | null
        }
      }
      course_plan_items: {
        Row: {
          id: string
          plan_id: string
          course_id: string
          created_at: string
        }
        Insert: {
          plan_id: string
          course_id: string
        }
        Update: {
          course_id?: string
        }
      }
      enrollments: {
        Row: {
          id: string
          student_id: string
          course_id: string
          enrolled_at: string
        }
        Insert: {
          student_id: string
          course_id: string
        }
        Update: {
          enrolled_at?: string
        }
      }
    }
  }
}
