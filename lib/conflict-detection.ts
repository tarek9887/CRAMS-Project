import { supabase } from './supabase'

export interface CourseWithSchedule {
  id: string
  code: string
  title: string
  credits: number
  schedules: {
    day_of_week: string
    start_time: string
    end_time: string
    room: string | null
    instructor: string | null
  }[]
}

export interface ConflictResult {
  hasConflicts: boolean
  conflicts: {
    course1: CourseWithSchedule
    course2: CourseWithSchedule
    conflictingSchedules: {
      day: string
      time: string
    }[]
  }[]
}

export async function detectScheduleConflicts(courseIds: string[]): Promise<ConflictResult> {
  if (courseIds.length < 2) {
    return { hasConflicts: false, conflicts: [] }
  }

  // Fetch courses with their schedules
  const { data: courses, error } = await supabase
    .from('courses')
    .select(`
      id,
      code,
      title,
      credits,
      course_schedules (
        day_of_week,
        start_time,
        end_time,
        room,
        instructor
      )
    `)
    .in('id', courseIds)

  if (error) {
    console.error('Error fetching courses for conflict detection:', error)
    return { hasConflicts: false, conflicts: [] }
  }

  const coursesWithSchedules: CourseWithSchedule[] = courses.map(course => ({
    id: course.id,
    code: course.code,
    title: course.title,
    credits: course.credits,
    schedules: course.course_schedules || []
  }))

  const conflicts: ConflictResult['conflicts'] = []

  // Check each pair of courses for conflicts
  for (let i = 0; i < coursesWithSchedules.length; i++) {
    for (let j = i + 1; j < coursesWithSchedules.length; j++) {
      const course1 = coursesWithSchedules[i]
      const course2 = coursesWithSchedules[j]
      
      const conflictingSchedules = findScheduleConflicts(course1.schedules, course2.schedules)
      
      if (conflictingSchedules.length > 0) {
        conflicts.push({
          course1,
          course2,
          conflictingSchedules
        })
      }
    }
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflicts
  }
}

function findScheduleConflicts(
  schedules1: CourseWithSchedule['schedules'],
  schedules2: CourseWithSchedule['schedules']
): { day: string; time: string }[] {
  const conflicts: { day: string; time: string }[] = []

  for (const schedule1 of schedules1) {
    for (const schedule2 of schedules2) {
      // Check if they're on the same day
      if (schedule1.day_of_week === schedule2.day_of_week) {
        // Check if times overlap
        const start1 = timeToMinutes(schedule1.start_time)
        const end1 = timeToMinutes(schedule1.end_time)
        const start2 = timeToMinutes(schedule2.start_time)
        const end2 = timeToMinutes(schedule2.end_time)

        // Check for overlap: start1 < end2 && start2 < end1
        if (start1 < end2 && start2 < end1) {
          conflicts.push({
            day: schedule1.day_of_week,
            time: `${schedule1.start_time} - ${schedule1.end_time} overlaps with ${schedule2.start_time} - ${schedule2.end_time}`
          })
        }
      }
    }
  }

  return conflicts
}

function timeToMinutes(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatConflictMessage(conflict: ConflictResult['conflicts'][0]): string {
  const scheduleConflicts = conflict.conflictingSchedules
    .map(sc => `${sc.day}: ${sc.time}`)
    .join(', ')
  
  return `${conflict.course1.code} conflicts with ${conflict.course2.code} on ${scheduleConflicts}`
}
