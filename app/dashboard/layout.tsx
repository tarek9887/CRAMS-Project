'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { useAuth } from '@/lib/auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export default function DashboardLayoutPage({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading, error } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user && !error) {
      router.push('/login')
    }
  }, [user, loading, error, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Show demo mode if Supabase is not configured
  if (error && error.includes('Supabase is not configured')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">CRAMS Demo Mode</CardTitle>
            <CardDescription>
              Course Registration and Advising Management System
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-medium mb-2">Demo Mode Active</p>
                <p className="text-sm">
                  You're viewing a demonstration of the CRAMS interface. 
                  To access full functionality, please configure Supabase integration.
                </p>
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Student View</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Browse courses, create plans, and track approvals
                  </p>
                  <Button 
                    className="w-full" 
                    onClick={() => {
                      // Set demo user profile
                      localStorage.setItem('demo-role', 'student')
                      window.location.reload()
                    }}
                  >
                    View as Student
                  </Button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Advisor View</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Review student plans and provide feedback
                  </p>
                  <Button 
                    className="w-full" 
                    onClick={() => {
                      localStorage.setItem('demo-role', 'advisor')
                      window.location.reload()
                    }}
                  >
                    View as Advisor
                  </Button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Admin View</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Manage courses, users, and system settings
                  </p>
                  <Button 
                    className="w-full" 
                    onClick={() => {
                      localStorage.setItem('demo-role', 'admin')
                      window.location.reload()
                    }}
                  >
                    View as Admin
                  </Button>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center pt-4">
              <Button variant="outline" onClick={() => router.push('/login')}>
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user && !error) {
    return null // Will redirect
  }

  return <DashboardLayout>{children}</DashboardLayout>
}
