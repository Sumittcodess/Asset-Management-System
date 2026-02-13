"use client"

import React from "react"
import Link from "next/link" 
import { usePathname } from "next/navigation"
import { 
  LayoutGrid,        
  UserCog,     
  Folder, 
  Package, 
  CalendarCheck,
  Users, // <--- 1. Import the Users icon
  X 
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

// Note: URLs must match your folder names exactly
const items = [
  {
    title: "Dashboard", // Home
    url: "/DashBoard", 
    icon: LayoutGrid,
  },
  {
    title: "Projects",
    url: "/DashBoard/projects",
    icon: Folder,
  },
  {
    title: "Role Allotted",
    url: "/DashBoard/role", 
    icon: UserCog,
  },
  {
    title: "Assets",
    url: "/DashBoard/assets-tracking",
    icon: Package,
  },
  {
    title: "Employee",
    url: "/DashBoard/employee", 
    icon: Users, // <--- 2. Added the missing icon here
  },
  {
    title: "Attendance",
    url: "/DashBoard/attendance", 
    icon: CalendarCheck,
  },
]

export default function SideToggler() {
  const { isMobile, setOpenMobile } = useSidebar()
  const pathname = usePathname()

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between px-4 py-4">
          <span className="text-xl font-bold text-slate-900 truncate">Assest Management</span>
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
             // Highlight logic: 
             const isActive = pathname === item.url

             return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive}
                  tooltip={item.title}
                  className="data-[active=true]:bg-blue-50 data-[active=true]:text-blue-600 data-[active=true]:font-medium py-5"
                >
                  <Link href={item.url}>
                    {/* Now this won't crash because every item has an icon */}
                    <item.icon className="!h-5 !w-5" /> 
                    <span className="text-base">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
                <span className="font-semibold text-sm">SK</span>
            </div>
            <div className="flex flex-col overflow-hidden transition-all group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold text-slate-900">Sumit Soni</span>
                <span className="text-xs text-slate-500">Administrator</span>
            </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}