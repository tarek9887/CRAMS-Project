'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/textarea'
import { CourseBrowser } from './course-browser'
import { detectScheduleConflicts, formatConflictMessage, type ConflictResult } from '@/lib/conflict-detection'
import { Calendar, CheckCircle, Clock, AlertTriangle, Trash2, Send, BookOpen, User } from 'lucide-react'

interface CoursePlan {
  id: string
  semester: string
  year: number
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested'
  advisor_feedback: string | null
  submitted_at: string
  reviewed_at: string | null
  course_plan_items: {
    id: string
    course_id: string
    courses: {
      id: string
      code: string
      title: string
      credits: number
    }
  }[]
}

export function CoursePlanManager() {
  const { profile } = useAuth()
  const [currentPlan, setCurrentPlan] = useState<CoursePlan | null>(null)
  const [selectedCourses, setSelectedCourses] = useState<string[]>([])
  const [conflicts, setConflicts] = useState<ConflictResult>({ hasConflicts: false, conflicts: [] })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showCourseBrowser, setShowCourseBrowser] = useState(false)

  useEffect(() => {
    if (profile?.id) {
      fetchCurrentPlan()
    }
  }, [profile?.id])

  useEffect(() => {
    if (selectedCourses.length > 1) {
      checkConflicts()
    } else {
      setConflicts({ hasConflicts: false, conflicts: [] })
    }
  }, [selectedCourses])

  const fetchCurrentPlan = async () => {
    try {
      const currentSemester = 'Spring'
      const currentYear = 2024

      const { data, error } = await supabase
        .from('course_plans')
        .select(`
          *,
          course_plan_items (
            id,
            course_id,
            courses (
              id,
              code,
              title,
              credits
            )
          )
        `)
        .eq('student_id', profile?.id)
        .eq('semester', currentSemester)
        .eq('year', currentYear)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (data) {
        setCurrentPlan(data)
        setSelectedCourses(data.course_plan_items.map(item => item.course_id))
      }
    } catch (error) {
      console.error('Error fetching course plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkConflicts = async () => {
    const conflictResult = await detectScheduleConflicts(selectedCourses)
    setConflicts(conflictResult)
  }

  const handleCourseSelect = (courseId: string) => {
    setSelectedCourses(prev => [...prev, courseId])
  }

  const handleCourseDeselect = (courseId: string) => {
    setSelectedCourses(prev => prev.filter(id => id !== courseId))
  }

  const handleRemoveCourse = (courseId: string) => {
    setSelectedCourses(prev => prev.filter(id => id !== courseId))
  }

  const handleSubmitPlan = async () => {
    if (selectedCourses.length === 0) return

    setSubmitting(true)
    try {
      const currentSemester = 'Spring'
      const currentYear = 2024

      // Create or update course plan
      let planId = currentPlan?.id

      if (!planId) {
        const { data: newPlan, error: planError } = await supabase
          .from('course_plans')
          .insert({
            student_id: profile?.id!,
            semester: currentSemester,
            year: currentYear,
            status: 'pending'
          })
          .select()
          .single()

        if (planError) throw planError
        planId = newPlan.id
      } else {
        // Update existing plan status to pending
        const { error: updateError } = await supabase
          .from('course_plans')
          .update({ 
            status: 'pending',
            submitted_at: new Date().toISOString()
          })
          .eq('id', planId)

        if (updateError) throw updateError

        // Delete existing course plan items
        const { error: deleteError } = await supabase
          .from('course_plan_items')
          .delete()
          .eq('plan_id', planId)

        if (deleteError) throw deleteError
      }

      // Insert new course plan items
      const planItems = selectedCourses.map(courseId => ({
        plan_id: planId!,
        course_id: courseId
      }))

      const { error: itemsError } = await supabase
        .from('course_plan_items')
        .insert(planItems)

      if (itemsError) throw itemsError

      // Refresh the plan
      await fetchCurrentPlan()
      setShowCourseBrowser(false)
    } catch (error) {
      console.error('Error submitting course plan:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusColor = (status: CoursePlan['status']) => {
    switch (status) {
      case 'approved':
        return 'default'
      case 'rejected':
        return 'destructive'
      case 'revision_requested':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const getStatusIcon = (status: CoursePlan['status']) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4" />
      case 'rejected':
        return <AlertTriangle className="h-4 w-4" />
      case 'revision_requested':
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const canEditPlan = !currentPlan || currentPlan.status === 'pending' || currentPlan.status === 'revision_requested'

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Course Plan</h1>
          <p className="text-muted-foreground">
            Plan your courses for Spring 2024
          </p>
        </div>
        {canEditPlan && (
          <Button 
            onClick={() => setShowCourseBrowser(!showCourseBrowser)}
            variant={showCourseBrowser ? "secondary" : "default"}
          >
            {showCourseBrowser ? 'Hide Course Browser' : 'Add Courses'}
          </Button>
        )}
      </div>

      {/* Current Plan Status */}
      {currentPlan && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(currentPlan.status)}
                Plan Status
              </CardTitle>
              <Badge variant={getStatusColor(currentPlan.status)}>
                {currentPlan.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                <strong>Submitted:</strong> {new Date(currentPlan.submitted_at).toLocaleDateString()}
              </p>
              {currentPlan.reviewed_at && (
                <p className="text-sm">
                  <strong>Reviewed:</strong> {new Date(currentPlan.reviewed_at).toLocaleDateString()}
                </p>
              )}
              {currentPlan.advisor_feedback && (
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-1">Advisor Feedback:</p>
                  <p className="text-sm">{currentPlan.advisor_feedback}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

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

      {/* Selected Courses */}
      <Card>
        <CardHeader>
          <CardTitle>Selected Courses</CardTitle>
          <CardDescription>
            {selectedCourses.length} courses selected • {' '}
            {currentPlan?.course_plan_items.reduce((total, item) => total + item.courses.credits, 0) || 0} total credits
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedCourses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No courses selected yet.</p>
              <p className="text-sm">Click "Add Courses" to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentPlan?.course_plan_items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">
                      {item.courses.code} - {item.courses.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.courses.credits} credits
                    </p>
                  </div>
                  {canEditPlan && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveCourse(item.course_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit Button */}
      {canEditPlan && selectedCourses.length > 0 && (
        <div className="flex justify-end">
          <Button 
            onClick={handleSubmitPlan} 
            disabled={submitting || conflicts.hasConflicts}
            className="flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Plan for Review'}
          </Button>
        </div>
      )}

      {/* Course Browser */}
      {showCourseBrowser && canEditPlan && (
        <Card>
          <CardHeader>
            <CardTitle>Add Courses</CardTitle>
            <CardDescription>
              Browse and select courses to add to your plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CourseBrowser
              selectedCourses={selectedCourses}
              onCourseSelect={handleCourseSelect}
              onCourseDeselect={handleCourseDeselect}
              showSelection={true}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
