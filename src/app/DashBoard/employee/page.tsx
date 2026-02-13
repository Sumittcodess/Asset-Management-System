"use client"

import React, { useState } from "react"
import { 
  Users, UserCheck, HardHat, Calendar, Search, Plus, Mail, Phone, 
  Briefcase, Box, Clock, X, CheckCircle2 
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

// Import Data
import { globalEmployees, Employee } from "@/Data/employee-details/employees"
import { globalAssets, Asset } from "@/Data/Asset/assets"

export default function EmployeePage() {
  const [employees, setEmployees] = useState<Employee[]>(globalEmployees)
  const [assets, setAssets] = useState<Asset[]>(globalAssets) // Local state to trigger re-renders
  
  const [filterStatus, setFilterStatus] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDept, setSelectedDept] = useState("all")
  
  // Dialog States
  const [isDialogOpen, setIsDialogOpen] = useState(false) // Add Employee
  const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false) // Assign Asset
  const [selectedEmployeeForAsset, setSelectedEmployeeForAsset] = useState<string | null>(null)
  const [assetToAssign, setAssetToAssign] = useState<string>("")

  // Form Data for New Employee
  const [formData, setFormData] = useState({
    name: "", role: "", dept: "", email: "", phone: "", level: ""
  })

  // --- ACTIONS ---

  // 1. Add New Employee
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const names = formData.name.split(' ')
    const initials = names.length > 1 ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase() : formData.name.substring(0, 2).toUpperCase()
    
    // Max ID Logic
    const maxIdNumber = employees.reduce((max, emp) => {
        const num = parseInt(emp.id.replace(/\D/g, ""), 10) || 0
        return num > max ? num : max
    }, 0)
    const newId = `CON${String(maxIdNumber + 1).padStart(3, '0')}`

    const newEmployee: Employee = {
        id: newId, ...formData, initials, status: "present", color: "bg-orange-600"
    }

    globalEmployees.push(newEmployee)
    setEmployees([...employees, newEmployee])
    setIsDialogOpen(false)
    setFormData({ name: "", role: "", dept: "", email: "", phone: "", level: "" })
  }

  // 2. Assign Asset TO Employee (From Employee Card)
  const handleAssignAsset = () => {
    if (!selectedEmployeeForAsset || !assetToAssign) return

    const assetIndex = globalAssets.findIndex(a => a.id === assetToAssign)
    if (assetIndex !== -1) {
        globalAssets[assetIndex].assignedTo = selectedEmployeeForAsset
        globalAssets[assetIndex].assignedDate = new Date().toISOString().split('T')[0]
        globalAssets[assetIndex].status = "In Use"
    }
    
    // Force re-render
    setAssets([...globalAssets])
    setIsAssetDialogOpen(false)
    setAssetToAssign("")
  }

  // 3. Unassign Asset (Return to Stock)
  const handleUnassignAsset = (assetId: string) => {
    const assetIndex = globalAssets.findIndex(a => a.id === assetId)
    if (assetIndex !== -1) {
        globalAssets[assetIndex].assignedTo = null
        globalAssets[assetIndex].assignedDate = null
        globalAssets[assetIndex].status = "Available"
    }
    setAssets([...globalAssets])
  }

  // --- FILTERS ---
  const filteredEmployees = employees.filter((emp) => {
    const matchesStatus = filterStatus === "all" || emp.status === filterStatus
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || emp.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = selectedDept === "all" || emp.dept === selectedDept
    return matchesStatus && matchesSearch && matchesDept
  })

  const availableAssets = assets.filter(a => a.status === "Available")

  const stats = [
    { label: "Total Workforce", value: employees.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "On Site (Present)", value: employees.filter(e => e.status === "present").length, icon: UserCheck, color: "text-green-600", bg: "bg-green-50" },
    { label: "Departments", value: new Set(employees.map(e => e.dept)).size, icon: HardHat, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "On Leave", value: employees.filter(e => e.status === "on-leave").length, icon: Calendar, color: "text-red-500", bg: "bg-red-50" },
  ]

  const departments = ["Civil", "Site Operations", "Design & Planning", "Safety", "Labor Management", "MEP", "Management", "Logistics", "Procurement"]

  return (
    <div className="space-y-6 px-5">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-slate-900">Workforce Management</h1>
            <p className="text-slate-500 text-sm">Manage staff and allocate tools directly</p>
          </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-slate-950 text-white hover:bg-slate-800 shadow-sm"><Plus className="h-4 w-4" /> Add Staff</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader><DialogTitle>Add New Staff Member</DialogTitle></DialogHeader>
                {/* (Form content same as before, simplified for brevity) */}
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>Full Name</Label><Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>Role</Label><Input required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>Email</Label><Input required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>Phone</Label><Input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>Department</Label><Select onValueChange={(val) => setFormData({...formData, dept: val})}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
                        <div className="grid gap-2"><Label>Level</Label><Select onValueChange={(val) => setFormData({...formData, level: val})}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="Junior">Junior</SelectItem><SelectItem value="Senior">Senior</SelectItem></SelectContent></Select></div>
                    </div>
                    <Button type="submit" className="mt-4">Save Staff Member</Button>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      {/* ASSET ASSIGNMENT DIALOG */}
      <Dialog open={isAssetDialogOpen} onOpenChange={setIsAssetDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                  <DialogTitle>Assign Tool / Asset</DialogTitle>
                  <DialogDescription>Assign equipment to <strong>{selectedEmployeeForAsset}</strong></DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                      <Label>Select Available Asset</Label>
                      <Select onValueChange={setAssetToAssign}>
                          <SelectTrigger><SelectValue placeholder="Choose tool..." /></SelectTrigger>
                          <SelectContent>
                              {availableAssets.length > 0 ? (
                                  availableAssets.map((asset) => (
                                      <SelectItem key={asset.id} value={asset.id}>
                                          {asset.name} <span className="text-xs text-muted-foreground">({asset.id})</span>
                                      </SelectItem>
                                  ))
                              ) : (
                                  <div className="p-2 text-sm text-center text-muted-foreground">No available assets</div>
                              )}
                          </SelectContent>
                      </Select>
                  </div>
                  <Button onClick={handleAssignAsset} disabled={!assetToAssign} className="w-full bg-slate-900 text-white">Confirm Assignment</Button>
              </div>
          </DialogContent>
      </Dialog>

      {/* STATS & FILTER BAR (Same as previous) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="shadow-none border border-slate-200 rounded-xl"><CardContent className="p-5 flex flex-col justify-between h-full"><div className="flex justify-between items-start"><span className="text-sm font-medium text-slate-500">{stat.label}</span><div className={`p-2 rounded-lg ${stat.bg}`}><stat.icon className={`h-4 w-4 ${stat.color}`} /></div></div><div className="mt-4"><span className="text-3xl font-bold text-slate-900">{stat.value}</span></div></CardContent></Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 p-1 rounded-xl">
        <div className="relative w-full md:w-96"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" /><Input placeholder="Search staff..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-slate-100 border-none" /></div>
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto p-1"><Select onValueChange={setSelectedDept} defaultValue="all"><SelectTrigger className="w-[180px] bg-white border-none shadow-sm"><SelectValue placeholder="All Departments" /></SelectTrigger><SelectContent><SelectItem value="all">All Departments</SelectItem>{departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>{["all", "present", "on-leave"].map((status) => (<Button key={status} size="sm" variant={filterStatus === status ? "default" : "outline"} className="capitalize border-none shadow-sm" onClick={() => setFilterStatus(status)}>{status.replace("-", " ")}</Button>))}</div>
      </div>

      {/* EMPLOYEE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-5">
        {filteredEmployees.map((emp) => {
          // Find assets for this employee from globalAssets (which is kept in sync via state 'assets')
          const assignedAssets = assets.filter(asset => asset.assignedTo === emp.name)

          return (
            <Card key={emp.id} className="shadow-none border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all">
                <CardContent className="p-6 space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                            <div className={`h-12 w-12 rounded-full flex items-center justify-center text-white font-semibold text-lg ${emp.color}`}>{emp.initials}</div>
                            <div><h3 className="font-semibold text-slate-900">{emp.name}</h3><p className="text-xs text-slate-400 font-mono">{emp.id}</p></div>
                        </div>
                        <Badge variant="secondary" className="capitalize shadow-none">{emp.status.replace("-", " ")}</Badge>
                    </div>

                    {/* Info */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-700 font-medium"><Briefcase className="h-4 w-4 text-slate-400" />{emp.role}</div>
                        <Badge variant="outline" className="text-xs font-normal text-slate-500 bg-slate-50 border-slate-200 ml-6">{emp.level}</Badge>
                    </div>

                    {/* Contact */}
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-sm text-slate-600"><HardHat className="h-4 w-4 text-slate-400" /><span>{emp.dept}</span></div>
                        <div className="flex items-center gap-3 text-sm text-slate-600"><Phone className="h-4 w-4 text-slate-400" /><span>{emp.phone}</span></div>
                    </div>

                    {/* ASSET SECTION */}
                    <div className="pt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Allocated Assets</span>
                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">{assignedAssets.length}</span>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 w-6 p-0 hover:bg-slate-100" 
                                onClick={() => { setSelectedEmployeeForAsset(emp.name); setIsAssetDialogOpen(true); }}
                            >
                                <Plus className="h-4 w-4 text-blue-600" />
                            </Button>
                        </div>
                        
                        {assignedAssets.length > 0 ? (
                            <div className="space-y-2">
                                {assignedAssets.map(asset => (
                                    <div key={asset.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100 group">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="p-1.5 bg-white rounded-md border border-slate-200 text-slate-500 flex-shrink-0"><Box className="h-3.5 w-3.5" /></div>
                                            <div className="flex flex-col overflow-hidden">
                                                <span className="text-sm font-medium text-slate-700 truncate">{asset.name}</span>
                                                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                    <Clock className="h-2.5 w-2.5" /> {asset.assignedDate}
                                                </div>
                                            </div>
                                        </div>
                                        {/* Unassign Button */}
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => handleUnassignAsset(asset.id)}
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-3 text-xs text-slate-400 italic bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                                No assets assigned. Click + to add.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}