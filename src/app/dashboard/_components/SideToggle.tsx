"use client"

import React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutGrid,
  UserCog,
  Folder,
  Package,
  CalendarCheck,
  Users,
  X,
  LogOut
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { deleteAccessCookie } from "@/utils/login-cookies"
// import { userInfo } from "@/api/api"

const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutGrid,
  },
  {
    title: "Projects",
    url: "/dashboard/projects",
    icon: Folder,
  },
  // {
  //   title: "Role Allotted",
  //   url: "/dashboard/role",
  //   icon: UserCog,
  // },
  {
    title: "Assets",
    url: "/dashboard/assets-tracking",
    icon: Package,
  },
  {
    title: "Employee",
    url: "/dashboard/employee",
    icon: Users,
  },
  {
    title: "Attendance",
    url: "/dashboard/attendance",
    icon: CalendarCheck,
  },
]

// const userData = userInfo()

export default function SideToggler() {
  const { isMobile, setOpenMobile } = useSidebar()
  const pathname = usePathname()
  const router = useRouter() // <--- 2. Added router for redirection

  // 3. Added Logout Handler
  const handleLogout = () => {
    deleteAccessCookie().then(() => {
      router.push('/signin');
    }).catch((error) => {
      console.error('Error during logout:', error);
      router.push('/signin');
    });
  }

  return (
    <Sidebar variant="sidebar" collapsible="icon" >
      <SidebarHeader>
        <div className="flex items-center justify-between px-4 py-4">
          <span className="text-xl font-bold text-slate-900 truncate group-data-[collapsible=icon]:hidden">
            Asset Management
          </span>
          {isMobile && (
            <button onClick={() => setOpenMobile(false)}>
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu className="px-2">
          {items.map((item) => {
            const isActive = pathname === item.url

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.title}
                  className="data-[active=true]:bg-blue-50 data-[active=true]:text-blue-600 data-[active=true]:font-medium py-5"
                >
                  <Link href={item.url} 
                  onClick={() => {
                      if (isMobile) {
                        setOpenMobile(false);
                      }
                    }}>
                    <item.icon className="!h-5 !w-5" />
                    <span className="text-base">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
  <div className="flex items-center gap-3 p-2">
    
    {/* 1. Avatar */}
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
      <span className="font-semibold text-sm">SK</span>
    </div>
    {/* 2. User Details (flex-1 pushes the button to the right) */}
    <div className="flex flex-1 flex-col overflow-hidden transition-all group-data-[collapsible=icon]:hidden">
      <span className="text-sm font-semibold text-slate-900 truncate">Sumit Soni</span>
      <span className="text-xs text-slate-500 truncate">Administrator</span>
    </div>
    {/* 3. Logout Button */}
    <SidebarMenuButton
      onClick={handleLogout}
      tooltip="Logout"
      className="flex h-9 w-9 shrink-0 items-center justify-center p-0 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors group-data-[collapsible=icon]:hidden"
    >
      <LogOut className="h-5 w-5" />
    </SidebarMenuButton>

  </div>
</SidebarFooter>
    </Sidebar>
  )
}