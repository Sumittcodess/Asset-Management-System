/* eslint-disable react/no-unescaped-entities */
"use client"

import React from "react"
import Link from "next/link"
import { 
  Users, 
  Briefcase, 
  HardHat, 
  Box, 
  ArrowUpRight, 
  ArrowRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  TrendingUp,
  MapPin
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
// import { Progress } from "@/components/ui/progress" // Assuming you have this, otherwise use the custom div logic used in projects
// import { SidebarTrigger } from "@/components/ui/sidebar"

// IMPORT DATA
import { globalEmployees } from "@/Data/employee-details/employees"
import { globalProjects } from "@/Data/Project-Detail/Projects"
import { globalAssets } from "@/Data/Asset/assets"

export default function DashboardOverview() {
  
  // --- REAL-TIME CALCULATIONS ---

  // 1. Employee Stats
  const totalEmployees = globalEmployees.length
  const presentEmployees = globalEmployees.filter(e => e.status === "present").length
  const attendanceRate = Math.round((presentEmployees / totalEmployees) * 100)
  const onLeave = globalEmployees.filter(e => e.status === "on-leave").length

  // 2. Project Stats
  const totalProjects = globalProjects.length
  const activeProjects = globalProjects.filter(p => p.status === "In Progress").length
  const delayedProjects = globalProjects.filter(p => p.status === "On Hold").length

  // 3. Asset Stats
  const totalAssets = globalAssets.length
  const assetsInUse = globalAssets.filter(a => a.status === "In Use").length
  const assetsMaintenance = globalAssets.filter(a => a.status === "Maintenance").length
  const assetUtilization = Math.round((assetsInUse / totalAssets) * 100)

  // Top 3 Projects for Display
  const recentProjects = globalProjects
    .filter(p => p.status === "In Progress" || p.status === "Planning")
    .slice(0, 3)

  // Staff Alerts (Late or Absent)
  const staffAlerts = globalEmployees
    .filter(e => e.status === "absent" || e.status === "late")
    .slice(0, 4)

  // --- HELPER FOR COLORS ---
  const getProgressColor = (value: number) => {
    if (value >= 75) return "bg-green-600"
    if (value >= 40) return "bg-blue-600"
    return "bg-orange-500"
  }

  return (
    <div className="space-y-6 px-5 mb-5">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
            <p className="text-slate-500 text-sm">Welcome back, Admin. Here's what's happening on site today.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* --- TOP STATS CARDS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Projects */}
        <Card className="shadow-sm border-slate-200">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Active Projects</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeProjects}</h3>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className="text-green-600 font-medium flex items-center mr-2">
                <ArrowUpRight className="h-3 w-3 mr-1" /> {totalProjects} Total
              </span>
              <span>Across all sectors</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Workforce */}
        <Card className="shadow-sm border-slate-200">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Workforce Present</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{presentEmployees} <span className="text-sm font-normal text-slate-400">/ {totalEmployees}</span></h3>
              </div>
              <div className="p-2 bg-green-50 rounded-lg text-green-600">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className={`${attendanceRate > 80 ? 'text-green-600' : 'text-orange-500'} font-medium flex items-center mr-2`}>
                {attendanceRate}% Attendance
              </span>
              <span>Today</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Assets */}
        <Card className="shadow-sm border-slate-200">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Equipment In Use</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{assetsInUse} <span className="text-sm font-normal text-slate-400">/ {totalAssets}</span></h3>
              </div>
              <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                <HardHat className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className="text-slate-600 font-medium mr-2">
                {assetsMaintenance} in Maintenance
              </span>
              <span>{assetUtilization}% Utilized</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4: Issues/Alerts */}
        <Card className="shadow-sm border-slate-200">
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Pending Issues</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{delayedProjects + staffAlerts.length}</h3>
              </div>
              <div className="p-2 bg-red-50 rounded-lg text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
              <span className="text-red-600 font-medium mr-2">
                Action Required
              </span>
              <span> Delays & Absences</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- MIDDLE SECTION: PROJECTS & ALERTS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Active Projects (Occupies 2 columns) */}
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-800">Priority Projects</CardTitle>
              <Button variant="ghost" size="sm" className="text-blue-600 text-xs gap-1 hover:text-blue-700">
                View All <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {recentProjects.map((project) => (
                <div key={project.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-md text-slate-500 mt-1">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{project.name}</h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {project.location}</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" /> Lead: {project.lead}</span>
                        </div>
                      </div>
                    </div>
                    <Badge className={project.status === "In Progress" ? "bg-blue-50 text-blue-700 hover:bg-blue-100 shadow-none" : "bg-slate-100 text-slate-700 shadow-none"}>
                      {project.status}
                    </Badge>
                  </div>
                  
                  {/* Progress Bar (Custom Implementation to avoid component errors) */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-500">Completion</span>
                      <span className="text-slate-900">{project.progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(project.progress)}`} 
                        style={{ width: `${project.progress}%` }} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right: Staff Alerts (Occupies 1 column) */}
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-lg font-semibold text-slate-800">Staff Attention</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {staffAlerts.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {staffAlerts.map((emp) => (
                  <div key={emp.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${emp.color}`}>
                        {emp.initials}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{emp.name}</p>
                        <p className="text-xs text-slate-500">{emp.role}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={`
                      ${emp.status === 'absent' ? 'text-red-600 bg-red-50 border-red-100' : 'text-orange-600 bg-orange-50 border-orange-100'}
                    `}>
                      {emp.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 text-sm italic">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p>All staff accounted for.</p>
              </div>
            )}
            <div className="p-4 bg-slate-50 border-t border-slate-100">
                <Link href="/DashBoard/attendance" className="w-full">
                    <Button variant="outline" className="w-full text-xs h-8 bg-white border-slate-200">
                        View Attendance Report
                    </Button>
                </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- BOTTOM SECTION: QUICK ASSET SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <Card className="bg-slate-900 text-white border-none shadow-md">
            <CardContent className="p-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                        <Box className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <p className="text-white/60 text-xs font-medium uppercase tracking-wider">Inventory Value</p>
                        <h3 className="text-2xl font-bold mt-1 text-white">$1.2M</h3>
                    </div>
                </div>
            </CardContent>
         </Card>
         
         <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-xl">
                        <TrendingUp className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Budget Utilized</p>
                        <h3 className="text-2xl font-bold mt-1 text-slate-900">64%</h3>
                    </div>
                </div>
            </CardContent>
         </Card>

         <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-50 rounded-xl">
                        <Clock className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Avg. Project Time</p>
                        <h3 className="text-2xl font-bold mt-1 text-slate-900">8.5 Mo</h3>
                    </div>
                </div>
            </CardContent>
         </Card>
      </div>

    </div>
  )
}