'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  UserCog,
  Folder,
  Package,
  CalendarCheck,
  Users,
  X,
  LogOut,
  ClipboardList,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

import { deleteAccessCookie } from '@/utils/login-cookies';
import UserInfoAction from '@/action/UserInfoAction';

const items = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutGrid,
  },
  {
    title: 'Projects',
    url: '/dashboard/projects',
    icon: Folder,
  },
  // {
  //   title: "Role Allotted",
  //   url: "/dashboard/role",
  //   icon: UserCog,
  // },
  {
    title: 'Assets',
    url: '/dashboard/assets-tracking',
    icon: Package,
  },
  {
    title: 'Employee',
    url: '/dashboard/employee',
    icon: Users,
  },
  {
    title: 'Attendance',
    url: '/dashboard/attendance',
    icon: CalendarCheck,
  },
  {
    title: 'Assets Assignment',
    url: '/dashboard/assets-assignment',
    icon: ClipboardList,
  },
];

export interface UserProfile {
  firstName: string;
  lastName: string;
  designation: string;
}

export default function SideToggler() {
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await UserInfoAction();
        if ('firstName' in response && response.firstName) {
          // console.log("User Profile Data:", response._id);
          setUserProfile({
            firstName: response.firstName,
            lastName: response.lastName,
            designation: response.userType,
          });
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = () => {
    deleteAccessCookie()
      .then(() => {
        router.push('/signin');
      })
      .catch((error) => {
        console.error('Error during logout:', error);
        router.push('/signin');
      });
  };

  const initials = userProfile
    ? `${userProfile.firstName.charAt(0)}${userProfile.lastName.charAt(0)}`.toUpperCase()
    : 'U';

  return (
    <Sidebar variant="sidebar" collapsible="icon">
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
            const isActive = pathname === item.url;

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.title}
                  className="data-[active=true]:bg-blue-50 data-[active=true]:text-blue-600 data-[active=true]:font-medium py-5"
                >
                  <Link
                    href={item.url}
                    onClick={() => {
                      if (isMobile) {
                        setOpenMobile(false);
                      }
                    }}
                  >
                    <item.icon className="!h-5 !w-5" />
                    <span className="text-base">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <div className="flex items-center gap-3 p-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-600 text-white">
            <Link
              href="/dashboard/company"
              className="flex items-center justify-center h-full w-full rounded-full"
            >
              <span className="font-semibold text-sm">{initials}</span>
            </Link>
          </div>

          <div className="flex flex-1 flex-col overflow-hidden transition-all group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold text-slate-900 truncate">
              {userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : 'Loading...'}
            </span>
            <span className="text-xs text-slate-500 truncate capitalize">
              {userProfile ? userProfile.designation.toLowerCase() : '...'}
            </span>
          </div>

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
  );
}
