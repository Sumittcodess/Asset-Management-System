"use client"

import React, { useState } from "react"
import { 
  Briefcase, 
  MapPin, 
  Calendar, 
  User, 
  MoreHorizontal, 
  Plus, 
  Search,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  BarChart3
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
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

// IMPORT DATA
import { globalProjects, Project } from "@/Data/Project-Detail/Projects"
import { globalEmployees } from "@/Data/employee-details/employees"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(globalProjects)
  const [filterStatus, setFilterStatus] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    lead: "",
    status: "Planning",
    budget: "",
    dueDate: ""
  })

  // --- HANDLERS ---

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Generate ID
    const maxId = projects.reduce((max, p) => {
        const num = parseInt(p.id.replace(/\D/g, ""), 10) || 0
        return num > max ? num : max
    }, 0)
    const newId = `PRJ-${String(maxId + 1).padStart(3, '0')}`

    const newProject: Project = {
        id: newId,
        name: formData.name,
        location: formData.location,
        lead: formData.lead,
        status: formData.status as any,
        progress: 0, // Start at 0
        startDate: new Date().toISOString().split('T')[0], // Today
        dueDate: formData.dueDate,
        budget: formData.budget
    }

    globalProjects.push(newProject)
    setProjects([...projects, newProject])
    setIsDialogOpen(false)
    setFormData({ name: "", location: "", lead: "", status: "Planning", budget: "", dueDate: "" })
  }

  // --- FILTERS ---
  const filteredProjects = projects.filter((p) => {
    const matchesStatus = filterStatus === "all" || p.status === filterStatus
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.lead.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  // Stats Logic
  const stats = [
    { label: "Total Projects", value: projects.length, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "In Progress", value: projects.filter(p => p.status === "In Progress").length, icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Completed", value: projects.filter(p => p.status === "Completed").length, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
    { label: "Delayed / On Hold", value: projects.filter(p => p.status === "On Hold").length, icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
  ]

  // Helpers
  const getStatusColor = (status: string) => {
    switch(status) {
        case "Completed": return "bg-green-100 text-green-700 hover:bg-green-200 border-none"
        case "In Progress": return "bg-blue-100 text-blue-700 hover:bg-blue-200 border-none"
        case "On Hold": return "bg-red-100 text-red-700 hover:bg-red-200 border-none"
        default: return "bg-slate-100 text-slate-700 hover:bg-slate-200 border-none"
    }
  }

  const getProgressColor = (progress: number) => {
      if (progress === 100) return "bg-green-600"
      if (progress > 75) return "bg-blue-600"
      if (progress > 40) return "bg-orange-500"
      return "bg-slate-500"
  }

  return (
    <div className="space-y-6 px-5">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-slate-900">Project Management</h1>
            <p className="text-slate-500 text-sm">Track construction sites, progress, and budgets</p>
          </div>
        </div>
        
        {/* ADD PROJECT DIALOG */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-slate-950 text-white hover:bg-slate-800 shadow-sm">
                    <Plus className="h-4 w-4" /> Create Project
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                    <DialogDescription>Initialize a new construction site project.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddProject} className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Project Name</Label>
                            <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: Skyline Towers" />
                        </div>
                        <div className="grid gap-2">
                            <Label>Location</Label>
                            <Input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="Ex: Sector 4" />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Project Lead</Label>
                            <Select onValueChange={(val) => setFormData({...formData, lead: val})}>
                                <SelectTrigger><SelectValue placeholder="Select Manager" /></SelectTrigger>
                                <SelectContent>
                                    {/* Populate from Employees */}
                                    {globalEmployees.map(emp => (
                                        <SelectItem key={emp.id} value={emp.name}>{emp.name} ({emp.role})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Initial Status</Label>
                            <Select onValueChange={(val) => setFormData({...formData, status: val})} defaultValue="Planning">
                                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Planning">Planning</SelectItem>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="On Hold">On Hold</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Budget</Label>
                            <Input required value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} placeholder="Ex: $5M" />
                        </div>
                        <div className="grid gap-2">
                            <Label>Target Due Date</Label>
                            <Input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
                        </div>
                    </div>

                    <DialogFooter className="mt-4">
                        <Button type="submit" className="bg-slate-900 text-white w-full">Create Project</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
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

      {/* FILTERS */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 p-1 rounded-xl">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search projects by name, location..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-100 border-none focus:bg-white focus:ring-1 focus:ring-slate-200 transition-all shadow-sm" 
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto p-1">
            {["all", "In Progress", "Planning", "Completed", "On Hold"].map((status) => (
                <Button 
                    key={status}
                    size="sm" 
                    variant={filterStatus === status ? "default" : "outline"}
                    className={`capitalize border-none shadow-sm ${filterStatus === status 
                        ? "bg-slate-900 text-white hover:bg-slate-800" 
                        : "bg-white text-slate-600 hover:bg-slate-100"}`}
                    onClick={() => setFilterStatus(status)}
                >
                    {status}
                </Button>
            ))}
        </div>
      </div>

      {/* PROJECT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-5">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="shadow-none border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all">
            <CardContent className="p-0">
                {/* Top Section */}
                <div className="p-6 border-b border-slate-100 bg-white">
                    <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className={`font-medium ${getStatusColor(project.status)}`}>
                            {project.status}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-900 leading-tight mb-1">{project.name}</h3>
                        <div className="flex items-center gap-1 text-slate-500 text-sm">
                            <MapPin className="h-3.5 w-3.5" />
                            {project.location}
                        </div>
                    </div>
                </div>

                {/* Progress Section (CUSTOM IMPLEMENTATION TO FIX ERROR) */}
                <div className="p-6 bg-white space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500 font-medium">Progress</span>
                            <span className="text-slate-900 font-bold">{project.progress}%</span>
                        </div>
                        
                        {/* Custom Tailwind Progress Bar */}
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-500 rounded-full ${getProgressColor(project.progress)}`} 
                                style={{ width: `${project.progress}%` }} 
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Assigned Lead</span>
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                    {project.lead ? project.lead.substring(0,2).toUpperCase() : "??"}
                                </div>
                                <span className="text-sm font-medium text-slate-700 truncate">{project.lead}</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1 items-end">
                            <span className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Deadline</span>
                            <div className="flex items-center gap-1 text-sm font-medium text-slate-700">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                {project.dueDate}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                    <span className="font-mono">{project.id}</span>
                    <span className="flex items-center gap-1">
                        <BarChart3 className="h-3 w-3" /> Budget: <span className="font-semibold text-slate-700">{project.budget}</span>
                    </span>
                </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}