'use client'

import { CourseBrowser } from '@/components/courses/course-browser'

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Course Catalog</h1>
        <p className="text-muted-foreground">
          Browse available courses for the current semester
        </p>
      </div>
      
      <CourseBrowser />
    </div>
  )
}
