'use client'

import { useAuth } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { BookOpen, Calendar, Users, Settings, LogOut, GraduationCap, ClipboardList, UserCheck, Database } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { isDemoMode, getDemoProfile } from '@/lib/demo-data'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth()
  const router = useRouter()

  // Use demo profile if in demo mode
  const currentProfile = isDemoMode() ? getDemoProfile() : profile

  const handleSignOut = async () => {
    if (isDemoMode()) {
      localStorage.removeItem('demo-role')
      router.push('/login')
    } else {
      await signOut()
      router.push('/login')
    }
  }

  const getMenuItems = () => {
    const baseItems = [
      {
        title: 'Dashboard',
        url: '/dashboard',
        icon: BookOpen,
      },
    ]

    switch (currentProfile?.role) {
      case 'student':
        return [
          ...baseItems,
          {
            title: 'Browse Courses',
            url: '/dashboard/courses',
            icon: BookOpen,
          },
          {
            title: 'My Course Plan',
            url: '/dashboard/plan',
            icon: Calendar,
          },
          {
            title: 'Enrollment Status',
            url: '/dashboard/enrollment',
            icon: ClipboardList,
          },
        ]
      case 'advisor':
        return [
          ...baseItems,
          {
            title: 'Student Plans',
            url: '/dashboard/student-plans',
            icon: ClipboardList,
          },
          {
            title: 'My Students',
            url: '/dashboard/students',
            icon: Users,
          },
          {
            title: 'Course Catalog',
            url: '/dashboard/courses',
            icon: BookOpen,
          },
        ]
      case 'admin':
        return [
          ...baseItems,
          {
            title: 'Manage Courses',
            url: '/dashboard/manage-courses',
            icon: Database,
          },
          {
            title: 'Manage Users',
            url: '/dashboard/manage-users',
            icon: Users,
          },
          {
            title: 'All Plans',
            url: '/dashboard/all-plans',
            icon: ClipboardList,
          },
          {
            title: 'System Settings',
            url: '/dashboard/settings',
            icon: Settings,
          },
        ]
      default:
        return baseItems
    }
  }

  const menuItems = getMenuItems()

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 px-4 py-2">
            <GraduationCap className="h-6 w-6" />
            <span className="font-bold text-lg">CRAMS</span>
            {isDemoMode() && (
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                DEMO
              </span>
            )}
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <a href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton>
                    <Avatar className="h-6 w-6">
                      <AvatarImage src="/placeholder-user.jpg" alt="@user" />
                      <AvatarFallback>
                        {currentProfile?.full_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{currentProfile?.full_name}</span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" className="w-[--radix-popper-anchor-width]">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{currentProfile?.full_name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {currentProfile?.role}
                        {isDemoMode() && ' (Demo)'}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {isDemoMode() ? 'Exit Demo' : 'Sign out'}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Welcome back, {currentProfile?.full_name}</span>
            <span className="capitalize bg-primary/10 text-primary px-2 py-1 rounded-full text-xs">
              {currentProfile?.role}
              {isDemoMode() && ' Demo'}
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
