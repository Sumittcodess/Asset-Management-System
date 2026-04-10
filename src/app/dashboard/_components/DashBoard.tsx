"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import {
  Users, Briefcase, HardHat, ArrowUpRight, ArrowRight,
  MapPin, Loader2
} from "lucide-react"
import { Area, AreaChart, ResponsiveContainer } from "recharts"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

import { globalEmployees } from "@/Data/employee-details/employees"
import { globalProjects } from "@/Data/Project-Detail/Projects"
import { fetchDashboardAction } from "@/action/DashBoardAction"

// Mock data for the sparklines inside cards
const sparkData = [{ pv: 40 }, { pv: 30 }, { pv: 60 }, { pv: 50 }, { pv: 90 }, { pv: 70 }, { pv: 80 }];

interface DashboardStats {
  employees: { total: number; assignedToProjects: number };
  projects: { total: number; active: number };
  assets: { total: number; available: number; inUse: number; assigned: number };
  attendance: { presentToday: number; absentToday: number };
}

export default function Dashboard() {
  const [ChartData, setChartData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result: any = await fetchDashboardAction();
        if (result.success) setChartData(result.data);
        else toast.error(result.message || 'Failed to fetch dashboard data');
      } catch (error) { console.error('Error:', error); } 
      finally { setLoading(false); }
    }
    fetchData();
  }, []);

  const getProgressColor = (v: number) => v >= 75 ? "bg-emerald-500" : v >= 40 ? "bg-blue-500" : "bg-orange-500";
  const recentProjects = globalProjects.filter(p => p.status === "In Progress" || p.status === "Planning").slice(0, 3);
  const staffAlerts = globalEmployees.filter(e => e.status === "absent" || e.status === "late").slice(0, 4);

  return (
    <div className="space-y-8 px-6 py-8 mb-5 font-sans bg-slate-50/30">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Real-time site analytics and workforce distribution.</p>
        </div>
        <div className="flex items-center gap-3">
          {loading && <Loader2 className="h-5 w-5 animate-spin text-blue-600" />}
          <div className="bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl text-sm font-semibold text-slate-700">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* --- UPGRADED BIGGER STATS CARDS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Card 1: Projects (Enhanced) */}
        <Card className="relative overflow-hidden border-none shadow-md bg-white group transition-all hover:shadow-xl">
          <CardContent className="p-0">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Active Projects</p>
                  <h3 className="text-4xl font-black text-slate-900 leading-none">
                    {ChartData?.projects.active ?? "0"}
                  </h3>
                </div>
                <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Briefcase className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-6 flex items-center text-sm font-bold text-slate-500">
                <ArrowUpRight className="h-4 w-4 mr-1 text-emerald-500" />
                <span>{ChartData?.projects.total ?? "0"} Total in pipeline</span>
              </div>
            </div>
            {/* Sparkline Visual */}
            <div className="h-16 w-full absolute bottom-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                  <defs>
                    <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="pv" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorPv)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Attendance (Enhanced) */}
        <Card className="relative overflow-hidden border-none shadow-md bg-white group transition-all hover:shadow-xl">
          <CardContent className="p-0">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Daily Attendance</p>
                  <h3 className="text-4xl font-black text-slate-900 leading-none">
                    {ChartData?.attendance.presentToday ?? "0"}
                    <span className="text-xl font-medium text-slate-400"> / {ChartData?.employees.total ?? "0"}</span>
                  </h3>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Users className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-6 flex items-center text-sm font-bold text-orange-500">
                 {ChartData?.attendance.absentToday ?? "0"} Staff members absent today
              </div>
            </div>
            <div className="h-16 w-full absolute bottom-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                   <Area type="monotone" dataKey="pv" stroke="#10b981" strokeWidth={2} fill="rgba(16, 185, 129, 0.05)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Asset Utilization (Enhanced) */}
        <Card className="relative overflow-hidden border-none shadow-md bg-white group transition-all hover:shadow-xl sm:col-span-2 lg:col-span-1">
          <CardContent className="p-0">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">Heavy Equipment</p>
                  <h3 className="text-4xl font-black text-slate-900 leading-none">
                    {ChartData?.assets.inUse ?? "0"}
                    <span className="text-xl font-medium text-slate-400"> / {ChartData?.assets.total ?? "0"}</span>
                  </h3>
                </div>
                <div className="p-3 bg-orange-50 rounded-2xl text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                  <HardHat className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-6 flex items-center text-sm font-bold text-slate-500">
                 <div className="flex gap-2">
                    <Badge variant="secondary" className="bg-slate-100">{ChartData?.assets.available ?? 0} Ready</Badge>
                    <Badge variant="secondary" className="bg-slate-100">{ChartData?.assets.assigned ?? 0} Assigned</Badge>
                 </div>
              </div>
            </div>
            <div className="h-16 w-full absolute bottom-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                   <Area type="monotone" dataKey="pv" stroke="#f59e0b" strokeWidth={2} fill="rgba(245, 158, 11, 0.05)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- MIDDLE SECTION: PROJECTS & ALERTS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Priority Projects */}
        <Card className="lg:col-span-2 shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white">
          <CardHeader className="p-6 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold text-slate-800">Priority Projects</CardTitle>
            <Link href="/DashBoard/Project">
              <Button variant="outline" size="sm" className="rounded-full px-4 hover:bg-blue-600 hover:text-white transition-all">
                View All Projects <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 divide-y divide-slate-100">
              {recentProjects.map((project) => (
                <div key={project.id} className="p-6 hover:bg-slate-50/50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                        <Briefcase className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900">{project.name}</h4>
                        <p className="flex items-center text-sm text-slate-500 font-medium">
                          <MapPin className="h-3 w-3 mr-1" /> {project.location}
                        </p>
                      </div>
                    </div>
                    <Badge className={`${project.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"} border-none px-3 py-1 rounded-full`}>
                      {project.status}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                      <span className="text-slate-400">Project Completion</span>
                      <span className="text-slate-900">{project.progress}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${getProgressColor(project.progress)}`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Staff Attention */}
        <Card className="shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white">
          <CardHeader className="p-6 border-b border-slate-100">
            <CardTitle className="text-xl font-bold text-slate-800 tracking-tight">Staff Status</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {staffAlerts.map((emp) => (
                <div key={emp.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-black text-white shadow-sm ${emp.color}`}>
                      {emp.initials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{emp.name}</p>
                      <p className="text-xs text-slate-500 font-medium">{emp.role}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`border-none font-bold ${emp.status === 'absent' ? 'text-red-600 bg-red-50' : 'text-orange-600 bg-orange-50'}`}>
                    {emp.status}
                  </Badge>
                </div>
              ))}
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <Link href="/DashBoard/attendance">
                <Button className="w-full font-bold bg-white border-slate-200 text-slate-700 hover:bg-slate-100" variant="outline">
                  Full Workforce Report
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}