"use client"

import React, { useState } from "react"
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Users, 
  Search, 
  Edit, 
  Save, 
  X,
  Briefcase,
  Lock
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch" // Assuming you have shadcn switch, or standard input checkbox

// IMPORT SHARED DATA
import { globalEmployees, Employee } from "@/Data/employee-details/employees"

export default function RolesPage() {
  const [employees, setEmployees] = useState<Employee[]>(globalEmployees)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)

  // Edit Form State
  const [formData, setFormData] = useState({
    role: "",
    level: "",
    dept: ""
  })

  // --- HANDLERS ---

  const openEditDialog = (emp: Employee) => {
    setSelectedEmp(emp)
    setFormData({
        role: emp.role,
        level: emp.level,
        dept: emp.dept
    })
    setIsDialogOpen(true)
  }

  const handleSaveChanges = () => {
    if (!selectedEmp) return

    // 1. Find index in global array
    const index = globalEmployees.findIndex(e => e.id === selectedEmp.id)
    
    if (index !== -1) {
        // 2. Update Global Data
        globalEmployees[index].role = formData.role
        globalEmployees[index].level = formData.level
        globalEmployees[index].dept = formData.dept
    }

    // 3. Update Local State to reflect changes immediately
    setEmployees([...globalEmployees])
    setIsDialogOpen(false)
  }

  // --- HELPERS ---

  const filteredEmployees = employees.filter((emp) => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Determine Authority Icon based on Level
  const getAuthorityBadge = (level: string) => {
    switch (level) {
      case "Manager":
      case "Lead":
        return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-none gap-1"><ShieldCheck className="h-3 w-3" /> Admin / Lead</Badge>
      case "Senior":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none gap-1"><Shield className="h-3 w-3" /> Supervisor</Badge>
      default:
        return <Badge variant="outline" className="text-slate-500 gap-1"><Users className="h-3 w-3" /> Staff</Badge>
    }
  }

  const stats = [
    { label: "Total Staff", value: employees.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Managers & Leads", value: employees.filter(e => ["Manager", "Lead"].includes(e.level)).length, icon: ShieldCheck, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Site Supervisors", value: employees.filter(e => e.level === "Senior").length, icon: Shield, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "General Staff", value: employees.filter(e => ["Junior", "Intern", "Mid-Level"].includes(e.level)).length, icon: Users, color: "text-slate-600", bg: "bg-slate-50" },
  ]

  return (
    <div className="space-y-6 px-5 mb-5">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-slate-900">Role & Authority</h1>
            <p className="text-slate-500 text-sm">Assign roles, promote staff, and manage system access.</p>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="shadow-none border border-slate-200 rounded-xl">
            <CardContent className="p-5 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start">
                <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold text-slate-900">{stat.value}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SEARCH */}
      <div className="flex items-center gap-4 bg-slate-50/50 p-1 rounded-xl">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search by name, role or ID..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="pl-10 bg-slate-100 border-none focus:bg-white focus:ring-1 focus:ring-slate-200 transition-all shadow-sm" 
          />
        </div>
      </div>

      {/* ROLES TABLE */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Employee</th>
                <th className="px-6 py-4 font-medium">Current Role</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Authority Level</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center text-white text-xs font-bold ${emp.color}`}>
                            {emp.initials}
                        </div>
                        <div>
                            <p className="font-medium text-slate-900">{emp.name}</p>
                            <p className="text-xs text-slate-400 font-mono">{emp.id}</p>
                        </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700 font-medium">
                    {emp.role}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {emp.dept}
                  </td>
                  <td className="px-6 py-4">
                    {getAuthorityBadge(emp.level)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2 text-slate-600 hover:text-blue-600 hover:border-blue-200"
                        onClick={() => openEditDialog(emp)}
                    >
                        <Edit className="h-3.5 w-3.5" /> Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT AUTHORITY DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
                <DialogTitle>Manage Role & Authority</DialogTitle>
                <DialogDescription>
                    Update permissions and job details for <strong>{selectedEmp?.name}</strong>.
                </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-6 py-4">
                {/* ID Card Style Preview */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${selectedEmp?.color}`}>
                        {selectedEmp?.initials}
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-900">{selectedEmp?.name}</h4>
                        <p className="text-sm text-slate-500">{selectedEmp?.id}</p>
                    </div>
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="role">Job Title (Role)</Label>
                    <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input 
                            id="role" 
                            className="pl-9"
                            value={formData.role} 
                            onChange={(e) => setFormData({...formData, role: e.target.value})} 
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label>Department</Label>
                        <Select 
                            value={formData.dept} 
                            onValueChange={(val) => setFormData({...formData, dept: val})}
                        >
                            <SelectTrigger><SelectValue placeholder="Dept" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Civil">Civil</SelectItem>
                                <SelectItem value="Site Operations">Site Operations</SelectItem>
                                <SelectItem value="Design & Planning">Design & Planning</SelectItem>
                                <SelectItem value="Safety">Safety</SelectItem>
                                <SelectItem value="Management">Management</SelectItem>
                                <SelectItem value="Logistics">Logistics</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label>Authority Level</Label>
                        <Select 
                            value={formData.level} 
                            onValueChange={(val) => setFormData({...formData, level: val})}
                        >
                            <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Manager">Manager (High)</SelectItem>
                                <SelectItem value="Lead">Lead (High)</SelectItem>
                                <SelectItem value="Senior">Senior (Medium)</SelectItem>
                                <SelectItem value="Mid-Level">Mid-Level (Standard)</SelectItem>
                                <SelectItem value="Junior">Junior (Restricted)</SelectItem>
                                <SelectItem value="Intern">Intern (Restricted)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Permissions Preview (Visual Only) */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                    <Label className="text-xs text-slate-400 uppercase tracking-wider">Effective Permissions</Label>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-slate-700">
                            <ShieldCheck className={`h-4 w-4 ${["Manager", "Lead", "Senior"].includes(formData.level) ? "text-green-500" : "text-slate-300"}`} />
                            Approve Timesheets
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                            <ShieldCheck className={`h-4 w-4 ${["Manager", "Lead"].includes(formData.level) ? "text-green-500" : "text-slate-300"}`} />
                            Edit Asset Inventory
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                            <ShieldCheck className={`h-4 w-4 ${["Manager"].includes(formData.level) ? "text-green-500" : "text-slate-300"}`} />
                            Delete Records
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                            View Dashboard
                        </div>
                    </div>
                </div>
            </div>

            <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveChanges} className="bg-slate-900 text-white gap-2">
                    <Save className="h-4 w-4" /> Save Changes
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}