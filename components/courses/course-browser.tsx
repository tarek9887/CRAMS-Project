'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Search, Clock, Users, BookOpen, Plus, AlertTriangle } from 'lucide-react'
import { detectScheduleConflicts, formatConflictMessage, type ConflictResult } from '@/lib/conflict-detection'
import { useAuth } from '@/lib/auth'
import { isDemoMode, demoCourses } from '@/lib/demo-data'

interface Course {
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
  course_schedules: {
    day_of_week: string
    start_time: string
    end_time: string
    room: string | null
    instructor: string | null
  }[]
}

interface CourseBrowserProps {
  selectedCourses?: string[]
  onCourseSelect?: (courseId: string) => void
  onCourseDeselect?: (courseId: string) => void
  showSelection?: boolean
}

export function CourseBrowser({ 
  selectedCourses = [], 
  onCourseSelect, 
  onCourseDeselect,
  showSelection = false 
}: CourseBrowserProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [conflicts, setConflicts] = useState<ConflictResult>({ hasConflicts: false, conflicts: [] })
  const { profile } = useAuth()

  useEffect(() => {
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourses.length > 1) {
      checkConflicts()
    } else {
      setConflicts({ hasConflicts: false, conflicts: [] })
    }
  }, [selectedCourses])

  const fetchCourses = async () => {
    try {
      if (isDemoMode()) {
        // Use demo data
        setCourses(demoCourses as Course[])
      } else {
        const { data, error } = await supabase
          .from('courses')
          .select(`
            *,
            course_schedules (
              day_of_week,
              start_time,
              end_time,
              room,
              instructor
            )
          `)
          .order('code')

        if (error) throw error
        setCourses(data || [])
      }
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkConflicts = async () => {
    if (isDemoMode()) {
      // Simple demo conflict detection
      const demoConflicts: ConflictResult = {
        hasConflicts: false,
        conflicts: []
      }
      
      // Check if CS201 and MATH201 are both selected (they have overlapping times in demo)
      if (selectedCourses.includes('2') && selectedCourses.includes('3')) {
        const course1 = demoCourses.find(c => c.id === '2')!
        const course2 = demoCourses.find(c => c.id === '3')!
        
        demoConflicts.hasConflicts = true
        demoConflicts.conflicts = [{
          course1: course1 as any,
          course2: course2 as any,
          conflictingSchedules: [{
            day: 'tuesday',
            time: '10:30-11:45 overlaps with 09:00-10:15'
          }]
        }]
      }
      
      setConflicts(demoConflicts)
    } else {
      const conflictResult = await detectScheduleConflicts(selectedCourses)
      setConflicts(conflictResult)
    }
  }

  const filteredCourses = courses.filter(course =>
    course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCourseToggle = (courseId: string) => {
    if (selectedCourses.includes(courseId)) {
      onCourseDeselect?.(courseId)
    } else {
      onCourseSelect?.(courseId)
    }
  }

  const formatSchedule = (schedules: Course['course_schedules']) => {
    return schedules.map(schedule => 
      `${schedule.day_of_week.charAt(0).toUpperCase()}${schedule.day_of_week.slice(1)} ${schedule.start_time}-${schedule.end_time}`
    ).join(', ')
  }

  const getAvailabilityColor = (enrolled: number, max: number) => {
    const ratio = enrolled / max
    if (ratio >= 1) return 'destructive'
    if (ratio >= 0.8) return 'secondary'
    return 'default'
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Search className="h-4 w-4" />
          <Skeleton className="h-10 flex-1" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {isDemoMode() && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Demo Mode:</strong> This is sample course data. In a real implementation, 
            this would connect to your university's course catalog.
          </AlertDescription>
        </Alert>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses by code or title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Conflict Warnings */}
      {conflicts.hasConflicts && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <p className="font-medium">Schedule Conflicts Detected:</p>
              {conflicts.conflicts.map((conflict, index) => (
                <p key={index} className="text-sm">
                  {formatConflictMessage(conflict)}
                </p>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Course List */}
      <div className="grid gap-4">
        {filteredCourses.map((course) => {
          const isSelected = selectedCourses.includes(course.id)
          const isFull = course.enrolled_count >= course.max_seats
          const availabilityColor = getAvailabilityColor(course.enrolled_count, course.max_seats)

          return (
            <Card key={course.id} className={isSelected ? 'ring-2 ring-primary' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">
                      {course.code} - {course.title}
                    </CardTitle>
                    <CardDescription>
                      {course.description || 'No description available'}
                    </CardDescription>
                  </div>
                  {showSelection && onCourseSelect && onCourseDeselect && (
                    <Button
                      variant={isSelected ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => handleCourseToggle(course.id)}
                      disabled={!isSelected && isFull}
                    >
                      {isSelected ? (
                        <>Selected</>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>{course.credits} Credits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <Badge variant={availabilityColor}>
                      {course.enrolled_count}/{course.max_seats} enrolled
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs">
                      {course.course_schedules.length > 0 
                        ? formatSchedule(course.course_schedules)
                        : 'Schedule TBA'
                      }
                    </span>
                  </div>
                </div>
                
                {course.prerequisites.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm text-muted-foreground">
                      <strong>Prerequisites:</strong> {course.prerequisites.join(', ')}
                    </p>
                  </div>
                )}

                {course.course_schedules.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-sm text-muted-foreground">
                      <strong>Schedule Details:</strong>
                    </p>
                    <div className="mt-1 space-y-1">
                      {course.course_schedules.map((schedule, index) => (
                        <div key={index} className="text-xs text-muted-foreground">
                          {schedule.day_of_week.charAt(0).toUpperCase()}{schedule.day_of_week.slice(1)}: {' '}
                          {schedule.start_time} - {schedule.end_time}
                          {schedule.room && ` • Room: ${schedule.room}`}
                          {schedule.instructor && ` • ${schedule.instructor}`}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No courses found matching your search.</p>
        </div>
      )}
    </div>
  )
}
