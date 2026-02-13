"use client"

import React, { useState } from "react"
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  AlertCircle, 
  Calendar as CalendarIcon, 
  Download, 
  Search 
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Card, CardContent } from "@/components/ui/card"
import { SidebarTrigger } from "@/components/ui/sidebar"

import { globalEmployees } from "@/Data/employee-details/employees"

export default function AttendancePage() {
  const [employees] = useState(globalEmployees)
  
  const [filterStatus, setFilterStatus] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])

  const totalCount = employees.length
  const presentCount = employees.filter(e => e.status === "present").length
  const absentCount = employees.filter(e => e.status === "absent").length
  const lateCount = employees.filter(e => e.status === "late").length
  const leaveCount = employees.filter(e => e.status === "on-leave").length
  const presentPercentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0

  const filteredEmployees = employees.filter((emp) => {
    const matchesStatus = filterStatus === "all" || emp.status === filterStatus
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      emp.id.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesStatus && matchesSearch
  })

  const stats = [
    { id: "all", label: "Total Site Staff", value: totalCount, sub: null, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { id: "present", label: "On Site", value: presentCount, sub: `${presentPercentage}% attendance`, icon: UserCheck, color: "text-green-600", bg: "bg-green-50" },
    { id: "absent", label: "Absent", value: absentCount, sub: "Staff absent", icon: UserX, color: "text-red-600", bg: "bg-red-50" },
    { id: "late", label: "Late Arrivals", value: lateCount, sub: "Arrived late", icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
    { id: "on-leave", label: "On Leave", value: leaveCount, sub: "Scheduled Leave", icon: AlertCircle, color: "text-blue-500", bg: "bg-blue-50" },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present": return "bg-green-100 text-green-700 hover:bg-green-200 border-none"
      case "absent": return "bg-red-100 text-red-700 hover:bg-red-200 border-none"
      case "late": return "bg-orange-100 text-orange-700 hover:bg-orange-200 border-none"
      case "on-leave": return "bg-blue-100 text-blue-700 hover:bg-blue-200 border-none"
      default: return "bg-slate-100 text-slate-700"
    }
  }

  return (
    <div className="space-y-6 px-5 mb-5">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
            <div className="flex flex-col">
                <h1 className="text-2xl font-bold text-slate-900">Site Attendance</h1>
                <p className="text-slate-500 text-sm">Track attendance of engineers, supervisors, and laborers</p>
            </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full"
            />
            <Button variant="outline" className="gap-2 bg-white border-slate-300 text-slate-700 font-medium">
                <CalendarIcon className="h-4 w-4" />
                {date ? new Date(date).toDateString() : "Select Date"}
            </Button>
          </div>
          
          <Button className="gap-2 bg-slate-950 text-white hover:bg-slate-800 shadow-sm">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const isActive = filterStatus === stat.id
          return (
            <Card 
              key={stat.id} 
              onClick={() => setFilterStatus(stat.id)}
              className={`shadow-none border rounded-xl cursor-pointer transition-all hover:shadow-md ${
                isActive ? "border-slate-900 ring-1 ring-slate-900 bg-slate-50/50" : "border-slate-200"
              }`}
            >
              <CardContent className="p-5 flex flex-col justify-between h-full min-h-[140px]">
                <div className="flex justify-between items-start">
                  <span className={`text-sm font-medium ${isActive ? "text-slate-900" : "text-slate-500"}`}>
                    {stat.label}
                  </span>
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </div>
                <div>
                  <span className="text-3xl font-bold text-slate-900 block mb-1">{stat.value}</span>
                  {stat.sub && (
                    <p className="text-xs text-slate-400 font-medium">{stat.sub}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* FILTERS */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 p-1 rounded-xl">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search by name or ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-100 border-none focus:bg-white focus:ring-1 focus:ring-slate-200 transition-all shadow-sm" 
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto p-1">
          {["all", "present", "absent", "late", "on-leave"].map((status) => (
            <Button 
                key={status}
                size="sm" 
                variant={filterStatus === status ? "default" : "outline"}
                className={`capitalize border-none shadow-sm ${filterStatus === status 
                    ? "bg-slate-900 text-white hover:bg-slate-800" 
                    : "bg-white text-slate-600 hover:bg-slate-100"}`}
                onClick={() => setFilterStatus(status)}
            >
                {status.replace("-", " ")}
            </Button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100">
           <h3 className="font-semibold text-slate-800">
             Site Logs - {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
           </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white text-slate-500 font-medium border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Worker ID</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Role / Department</th>
                <th className="px-6 py-4 font-medium">Check In</th>
                <th className="px-6 py-4 font-medium">Check Out</th>
                <th className="px-6 py-4 font-medium">Hours</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-slate-900">{emp.id}</td>
                      <td className="px-6 py-4 text-slate-700 font-medium">{emp.name}</td>
                      <td className="px-6 py-4 text-slate-500">
                          <div className="flex flex-col">
                              <span className="text-slate-900 font-medium">{emp.role}</span>
                              <span className="text-xs text-slate-400">{emp.dept}</span>
                          </div>
                      </td>
                      <td className="px-6 py-4 text-slate-700">08:00 AM</td>
                      <td className="px-6 py-4 text-slate-700">05:00 PM</td>
                      <td className="px-6 py-4 text-slate-500">9h</td>
                      <td className="px-6 py-4">
                        <Badge className={`px-3 py-1 rounded-md font-medium capitalize shadow-none ${getStatusColor(emp.status)}`}>
                            {emp.status.replace("-", " ")}
                        </Badge>
                      </td>
                    </tr>
                  ))
              ) : (
                  <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center gap-2">
                             <Users className="h-8 w-8 text-slate-300" />
                             <p>No staff found matching your filters.</p>
                          </div>
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}