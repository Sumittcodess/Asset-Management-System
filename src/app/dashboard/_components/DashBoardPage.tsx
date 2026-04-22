'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Briefcase,
  HardHat,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Loader2,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Calendar,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useDashboardQuery } from '@/action/Tanstack/TanQuery/DashboardQuery';

export default function DashboardPage() {
  const [showAllProjects, setShowAllProjects] = useState(false);

  const { data: ChartData, isLoading: loading, error } = useDashboardQuery();

  useEffect(() => {
    if (error) {
      toast.error('Failed to fetch dashboard data');
    }
  }, [error]);

  const displayedProjects = showAllProjects
    ? ChartData?.projects.recent
    : ChartData?.projects.recent.slice(0, 5);

  return (
    <div className="space-y-4 px-4 md:px-6 pb-4 font-sans">
      {/* 1. HEADER SECTION - Padding reduced */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Real-time site analytics, workforce distribution, and asset tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {loading && <Loader2 className="h-5 w-5 animate-spin text-blue-600" />}
          <div className="bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            {new Date().toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>

      {/* 2. TOP STATS CARDS - Gaps and padding tightened */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Projects */}
        <Card className="relative overflow-hidden border border-slate-200 shadow-sm bg-white group transition-all hover:shadow-md rounded-xl">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                  Active Projects
                </p>
                <h3 className="text-3xl font-bold text-slate-900 leading-none">
                  {ChartData?.projects.active ?? '0'}
                </h3>
              </div>
              <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center text-xs font-semibold text-slate-500">
              <ArrowUpRight className="h-3.5 w-3.5 mr-1 text-emerald-500" />
              <span>{ChartData?.projects.total ?? '0'} Total pipeline</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Employee Distribution */}
        <Card className="relative overflow-hidden border border-slate-200 shadow-sm bg-white group transition-all hover:shadow-md rounded-xl">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                  Staff Deployment
                </p>
                <h3 className="text-3xl font-bold text-slate-900 leading-none">
                  {ChartData?.employees.assignedToProjects ?? '0'}
                  <span className="text-lg font-medium text-slate-400 ml-1">
                    / {ChartData?.employees.total ?? '0'}
                  </span>
                </h3>
              </div>
              <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600 shadow-sm">
                <UserCheck className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 text-xs font-semibold text-slate-500">
              Total staff assigned to sites
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Attendance */}
        <Card className="relative overflow-hidden border border-slate-200 shadow-sm bg-white group transition-all hover:shadow-md rounded-xl">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                  Daily Attendance
                </p>
                <h3 className="text-3xl font-bold text-slate-900 leading-none">
                  {ChartData?.attendance.presentToday ?? '0'}
                </h3>
              </div>
              <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600 shadow-sm">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 text-xs font-bold text-orange-600">
              {ChartData?.attendance.absentToday ?? '0'} Absent Today
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Assets */}
        <Card className="relative overflow-hidden border border-slate-200 shadow-sm bg-white group transition-all hover:shadow-md rounded-xl">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">
                  Asset In-Use
                </p>
                <h3 className="text-3xl font-bold text-slate-900 leading-none">
                  {ChartData?.assets.inUse ?? '0'}
                  <span className="text-lg font-medium text-slate-400 ml-1">
                    / {ChartData?.assets.total ?? '0'}
                  </span>
                </h3>
              </div>
              <div className="p-2.5 bg-orange-50 border border-orange-100 rounded-lg text-orange-600 shadow-sm">
                <HardHat className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-slate-50 text-[10px] px-2 py-0.5 font-bold text-slate-500 border-slate-200"
              >
                {ChartData?.assets.available ?? 0} Avail.
              </Badge>
              <Badge
                variant="outline"
                className="bg-slate-50 text-[10px] px-2 py-0.5 font-bold text-slate-500 border-slate-200"
              >
                {ChartData?.assets.assigned ?? 0} Assig.
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. MIDDLE SECTION - Spacing tightened */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white flex flex-col">
          <CardHeader className="border-b border-slate-200 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg font-bold text-slate-900">Recent Projects</CardTitle>
            <Link href="/dashboard/projects">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs font-bold text-blue-600 border-blue-100 hover:bg-blue-50 transition-all"
              >
                Project Directory <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            <div
              className={`divide-y divide-slate-200 ${showAllProjects ? 'max-h-[400px] overflow-y-auto' : ''}`}
            >
              {displayedProjects?.map((project, idx) => (
                <div key={idx} className="p-6 hover:bg-slate-50/50 transition-colors">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="h-9 w-9 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                        <Briefcase className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-[15px]">
                          {project.projectName}
                        </h4>
                        <p className="flex items-center text-[12px] text-slate-500 font-medium">
                          <MapPin className="h-3 w-3 mr-1" /> {project.city.trim()},{' '}
                          {project.country.trim()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-none px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
                    >
                      Recent
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {(ChartData?.projects.recent.length ?? 0) > 5 && (
              <div className="p-2 border-t border-slate-100 bg-slate-50/30">
                <Button
                  variant="ghost"
                  onClick={() => setShowAllProjects(!showAllProjects)}
                  className="w-full h-8 text-xs font-bold text-slate-500 hover:text-blue-600"
                >
                  {showAllProjects ? (
                    <div className="flex items-center gap-1.5 uppercase tracking-widest">
                      Collapse Records <ChevronUp className="h-3.5 w-3.5" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 uppercase tracking-widest">
                      View {(ChartData?.projects.recent.length ?? 0) - 5} More{' '}
                      <ChevronDown className="h-3.5 w-3.5" />
                    </div>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* STAFF LIST */}
        <Card className="border border-slate-200 shadow-sm rounded-xl overflow-hidden bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-lg font-bold text-slate-900">Today's Presence</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-200 max-h-[460px] overflow-y-auto">
              {[
                ...(ChartData?.attendance.presentUsers ?? []),
                ...(ChartData?.attendance.absentUsers ?? []),
              ]
                .slice(0, 8)
                .map((user) => {
                  const isPresent = ChartData?.attendance.presentUsers.some(
                    (u) => u._id === user._id
                  );
                  return (
                    <div
                      key={user._id}
                      className="p-3 px-5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm ${isPresent ? 'bg-emerald-500' : 'bg-red-500'}`}
                        >
                          {user.firstName[0]}
                          {user.lastName[0]}
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-slate-900">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium">Field Personnel</p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`border-none font-bold text-[10px] px-2 py-0.5 rounded-full ${isPresent ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}
                      >
                        {isPresent ? 'Present' : 'Absent'}
                      </Badge>
                    </div>
                  );
                })}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50/30">
              <Link href="/dashboard/attendance" className="w-full">
                <Button
                  className="w-full h-9 text-xs font-bold bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                  variant="outline"
                >
                  Attendance Analytics
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
