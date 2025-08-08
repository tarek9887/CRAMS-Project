// Demo data for when Supabase is not configured
export const demoUser = {
  id: 'demo-user-id',
  email: 'demo@university.edu',
  full_name: 'Demo User',
  role: 'student' as const,
  student_id: 'STU001',
  advisor_id: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export const demoCourses = [
  {
    id: '1',
    code: 'CS101',
    title: 'Introduction to Computer Science',
    description: 'Fundamental concepts of computer science and programming',
    credits: 3,
    max_seats: 30,
    enrolled_count: 25,
    prerequisites: [],
    semester: 'Spring',
    year: 2024,
    course_schedules: [
      {
        day_of_week: 'monday',
        start_time: '09:00',
        end_time: '09:50',
        room: 'CS-101',
        instructor: 'Dr. Smith'
      },
      {
        day_of_week: 'wednesday',
        start_time: '09:00',
        end_time: '09:50',
        room: 'CS-101',
        instructor: 'Dr. Smith'
      },
      {
        day_of_week: 'friday',
        start_time: '09:00',
        end_time: '09:50',
        room: 'CS-101',
        instructor: 'Dr. Smith'
      }
    ]
  },
  {
    id: '2',
    code: 'CS201',
    title: 'Data Structures and Algorithms',
    description: 'Study of fundamental data structures and algorithms',
    credits: 3,
    max_seats: 25,
    enrolled_count: 20,
    prerequisites: ['CS101'],
    semester: 'Spring',
    year: 2024,
    course_schedules: [
      {
        day_of_week: 'tuesday',
        start_time: '10:30',
        end_time: '11:45',
        room: 'CS-102',
        instructor: 'Dr. Johnson'
      },
      {
        day_of_week: 'thursday',
        start_time: '10:30',
        end_time: '11:45',
        room: 'CS-102',
        instructor: 'Dr. Johnson'
      }
    ]
  },
  {
    id: '3',
    code: 'MATH201',
    title: 'Discrete Mathematics',
    description: 'Mathematical foundations for computer science',
    credits: 3,
    max_seats: 35,
    enrolled_count: 30,
    prerequisites: ['MATH101'],
    semester: 'Spring',
    year: 2024,
    course_schedules: [
      {
        day_of_week: 'tuesday',
        start_time: '09:00',
        end_time: '10:15',
        room: 'MATH-202',
        instructor: 'Dr. Wilson'
      },
      {
        day_of_week: 'thursday',
        start_time: '09:00',
        end_time: '10:15',
        room: 'MATH-202',
        instructor: 'Dr. Wilson'
      }
    ]
  }
]

export function getDemoProfile() {
  const demoRole = localStorage.getItem('demo-role') || 'student'
  return {
    ...demoUser,
    role: demoRole as 'student' | 'advisor' | 'admin',
    full_name: `Demo ${demoRole.charAt(0).toUpperCase() + demoRole.slice(1)}`
  }
}

export function isDemoMode() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return !supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')
}
