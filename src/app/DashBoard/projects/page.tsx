"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast, Toaster } from "sonner"

import { 
  Briefcase, MapPin, Calendar, User, Plus, Search,
  CheckCircle2, Clock, AlertCircle, ChevronLeft, ChevronRight, Users, Building
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// Import Server Actions (Adjust path as needed)
import { fetchProjectsAction } from "@/action/project/fetchProject.action";
import { createProjectAction } from "@/action/project/project.action"

// ==========================================
// TYPES & SCHEMAS
// ==========================================

// Matches your new JSON payload exactly
type FetchedProjectItem = {
  _id: string; 
  projectName: string;
  clientName: string;
  startDate: string;
  endDate: string;
  teamMembers: string[];
  projectStatus: string;
  address: {
    address_line_1: string;
    address_line_2?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
}

type MetaData = {
  page?: number;
  limit?: number;
  totalCount?: number;
  total_count?: number; 
  total?: number;
  totalPages?: number;
  total_pages?: number; 
}

interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}

// Zod Schema
const projectSchema = z.object({
  projectName: z.string().min(1, "Required"),
  clientName: z.string().min(1, "Required"),
  startDate: z.string().min(1, "Required"),
  endDate: z.string().min(1, "Required"),
  teamMembers: z.string().min(1, "Required"), // We will split this comma-separated string into an array on submit
  projectStatus: z.string().min(1, "Required"),
  address: z.object({
    address_line_1: z.string().min(1, "Required"),
    address_line_2: z.string().optional(),
    city: z.string().min(1, "Required"),
    state: z.string().min(1, "Required"),
    country: z.string().min(1, "Required"),
    pincode: z.string().min(1, "Required"),
  })
})

type ProjectFormValues = z.infer<typeof projectSchema>

export default function ProjectsPage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [projects, setProjects] = useState<FetchedProjectItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<FetchedProjectItem | null>(null)

  // ==========================================
  // FORM SETUP (With Mock Default Values based on your JSON)
  // ==========================================
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      projectName: "ERP System",
      clientName: "Infosys",
      startDate: "2026-01-01",
      endDate: "2026-06-01",
      teamMembers: "64f12c9a1c9d440000a1b2c3, 64f12c9a1c9d440000a1b2c4", // Comma separated for easy UI entry
      projectStatus: "in_progress",
      address: {
        address_line_1: "123 Main Street",
        address_line_2: "Apt 4B",
        city: "New York",
        state: "Michigan",
        country: "USA",
        pincode: "400083"
      }
    }
  })

  // ==========================================
  // FETCH DATA
  // ==========================================
  const fetchProjects = async (currentPage: number) => {
    try {
      setIsLoading(true);
      const response = (await fetchProjectsAction(currentPage, limit)) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (resData?.success && resData?.data?.items) {
        setProjects(resData.data.items);
        setMeta(resData.data.meta);
      } else if (resData?.items) {
        setProjects(resData.items);
        setMeta(resData.meta);
      } else {
        toast.error(resData?.message || "Failed to load projects.");
      }
    } catch (error: unknown) {
      console.error("Failed to fetch projects:", error);
      toast.error("Could not load project data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit])

  // ==========================================
  // FORM SUBMISSION
  // ==========================================
  const onSubmit: SubmitHandler<ProjectFormValues> = async (data) => {
    try {
      // Transform teamMembers string back into an array before sending to API
      const payload = {
        ...data,
        teamMembers: data.teamMembers.split(',').map((id: string) => id.trim()).filter((id: string) => id !== "")
      }

      const response = (await createProjectAction(payload)) as ActionResponse;
      
      if (response?.success) {
        toast.success("Project created successfully!");
        setIsAddDialogOpen(false);
        reset();
        
        if (page === 1) fetchProjects(1);
        else setPage(1);
      } else {
        toast.error(response?.message || "Failed to create project.");
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error(errMessage);
    }
  }

  // ==========================================
  // UTILS & FILTERS
  // ==========================================
  const totalPages = meta?.totalPages || meta?.total_pages || 1;
  const totalCount = meta?.totalCount || meta?.total_count || meta?.total || 0;

  const handleNextPage = () => { if (page < totalPages) setPage(prev => prev + 1); }
  const handlePrevPage = () => { if (page > 1) setPage(prev => prev - 1); }

  const handleViewProject = (project: FetchedProjectItem) => {
    setSelectedProject(project);
    setIsViewDialogOpen(true);
  }

  const filteredProjects = projects.filter((p) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = p.projectName?.toLowerCase().includes(query) || 
                          p.clientName?.toLowerCase().includes(query) ||
                          p.address?.city?.toLowerCase().includes(query) ||
                          p._id?.toLowerCase().includes(query); // FIXED: Added search by _id
    const matchesStatus = filterStatus === "all" || p.projectStatus === filterStatus;
    return matchesSearch && matchesStatus;
  })

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  const DetailRow = ({ label, value }: { label: string, value?: string | number | React.ReactNode }) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-slate-500 font-medium">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
    </div>
  )

  return (
    <div className="space-y-6 px-5 pb-10">
      <Toaster position="top-center" richColors />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Project Management</h1>
          <p className="text-slate-500 text-sm mt-1">Track projects, timelines, and client details.</p>
        </div>
        
        {/* ADD PROJECT DIALOG */}
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) reset(); // Reset form when closed
        }}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
                    <Plus className="h-4 w-4" /> Create Project
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader className="px-6 py-4 border-b">
                  <DialogTitle>Create New Project</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-6 py-4 flex-1">
                  <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="grid gap-8 pb-4">
                    
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. Core Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>Project Name</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="Ex: ERP System" {...register("projectName")} className={errors.projectName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>Client Name</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="Ex: Infosys" {...register("clientName")} className={errors.clientName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>Start Date</Label><span className="text-red-500">*</span></div>
                                <Input type="date" {...register("startDate")} className={errors.startDate ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>End Date</Label><span className="text-red-500">*</span></div>
                                <Input type="date" {...register("endDate")} className={errors.endDate ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2 col-span-2">
                                <div className="flex items-center gap-1"><Label>Team Members (Comma separated IDs)</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="id1, id2, id3" {...register("teamMembers")} className={errors.teamMembers ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2 col-span-2">
                                <div className="flex items-center gap-1"><Label>Project Status</Label><span className="text-red-500">*</span></div>
                                <Controller
                                    control={control}
                                    name="projectStatus"
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className={errors.projectStatus ? "border-red-500" : ""}><SelectValue placeholder="Status" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="planning">Planning</SelectItem>
                                                <SelectItem value="in_progress">In Progress</SelectItem>
                                                <SelectItem value="on_hold">On Hold</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Address Details */}
                    <div className="space-y-4 border-t pt-4">
                        <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Site Address</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2 col-span-2">
                                <div className="flex items-center gap-1"><Label>Address Line 1</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="123 Main Street" {...register("address.address_line_1")} className={errors.address?.address_line_1 ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2 col-span-2">
                                <Label>Address Line 2</Label>
                                <Input placeholder="Apt 4B (Optional)" {...register("address.address_line_2")} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>City</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="New York" {...register("address.city")} className={errors.address?.city ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>State</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="Michigan" {...register("address.state")} className={errors.address?.state ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>Country</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="USA" {...register("address.country")} className={errors.address?.country ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center gap-1"><Label>Pincode / Zip</Label><span className="text-red-500">*</span></div>
                                <Input placeholder="400083" {...register("address.pincode")} className={errors.address?.pincode ? "border-red-500 focus-visible:ring-red-500" : ""} />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={isSubmitting} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 h-12 text-md">
                      {isSubmitting ? "Creating Project..." : "Save Project"}
                    </Button>
                  </form>
                </div>
            </DialogContent>
        </Dialog>
      </div>

      {/* VIEW PROJECT DIALOG (READ ONLY) */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white">
          {selectedProject && (
            <>
              <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
                <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
                  <Briefcase className="h-6 w-6" />
                </div>

                <div className="flex flex-col">
                  <DialogTitle className="text-xl text-slate-900">
                    {selectedProject.projectName}
                  </DialogTitle>
                  <span className="text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                    <Building className="h-3 w-3" /> Client: {selectedProject.clientName}
                  </span>
                </div>
                <div className="ml-auto pr-6">
                  <Badge variant="outline" className={`px-3 py-1 capitalize ${
                    selectedProject.projectStatus === 'completed' ? 'bg-emerald-100 text-emerald-800' : 
                    selectedProject.projectStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                    selectedProject.projectStatus === 'planning' ? 'bg-purple-100 text-purple-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {selectedProject.projectStatus.replace('_', ' ')}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="overflow-y-auto px-6 py-6 flex-1 space-y-8">
                
                {/* Timeline */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <Calendar className="h-4 w-4 text-blue-600" /> Project Timeline
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <DetailRow label="Project ID" value={<span className="font-mono text-indigo-600">{selectedProject._id}</span>} /> {/* FIXED: Showing _id here */}
                    <DetailRow label="Status" value={<span className="capitalize">{selectedProject.projectStatus.replace('_', ' ')}</span>} />
                    <DetailRow label="Start Date" value={formatDate(selectedProject.startDate)} />
                    <DetailRow label="End Date" value={formatDate(selectedProject.endDate)} />
                  </div>
                </div>

                {/* Details */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <Users className="h-4 w-4 text-blue-600" /> Team Members
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 ? (
                      selectedProject.teamMembers.map((member, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-slate-100 text-slate-600 font-medium font-mono text-xs">
                          {member}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-slate-400 italic">No team members assigned.</span>
                    )}
                  </div>
                </div>

                {/* Address Details */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <MapPin className="h-4 w-4 text-blue-600" /> Site Address
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                    <div className="col-span-2">
                        <DetailRow label="Street Address" value={`${selectedProject.address?.address_line_1 || ''} ${selectedProject.address?.address_line_2 || ''}`.trim() || "-"} />
                    </div>
                    <DetailRow label="City" value={selectedProject.address?.city} />
                    <DetailRow label="State" value={selectedProject.address?.state} />
                    <DetailRow label="Country" value={selectedProject.address?.country} />
                    <DetailRow label="Pincode / Zip" value={selectedProject.address?.pincode} />
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row xl:flex-row justify-between items-start xl:items-center gap-5 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">

        <div className="relative flex-grow md:flex-grow-0 md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search projects by ID, name, client, city..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 shadow-sm rounded-md" 
          />
        </div>
      </div>

      {/* PROJECTS TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Project Info</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Client</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Location</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Timeline</TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading projects...</TableCell>
                </TableRow>
              ) : filteredProjects.length > 0 ? (
                filteredProjects.map((item) => (
                  <TableRow key={item._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">

                    {/* Project Info */}
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900 text-[14px]">{item.projectName}</span>
                          <span className="text-[13px] text-slate-500 mt-0.5 font-mono">ID: {item._id}</span> {/* FIXED: Showing _id here */}
                        </div>
                      </div>
                    </TableCell>

                    {/* Client */}
                    <TableCell className="py-4 align-top pt-5">
                       <span className="text-[14px] text-slate-700 font-medium">{item.clientName}</span>
                    </TableCell>

                    {/* Location */}
                    <TableCell className="py-4 align-top pt-5">
                      <div className="flex flex-col text-slate-700">
                        <span className="text-[13px] font-medium">{item.address?.city || "-"}</span>
                        <span className="text-[12px] text-slate-500">{item.address?.country || "-"}</span>
                      </div>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="py-4 align-top pt-5">
                      <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent 
                        ${item.projectStatus === 'completed' ? 'bg-emerald-50 text-emerald-700' : 
                          item.projectStatus === 'in_progress' ? 'bg-blue-50 text-blue-700' : 
                          item.projectStatus === 'planning' ? 'bg-purple-50 text-purple-700' : 
                          'bg-red-50 text-red-700'}`}>
                        <span className="capitalize">{item.projectStatus?.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>

                    {/* Timeline */}
                    <TableCell className="py-4 align-top pt-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-slate-700 text-[13px]">
                          {formatDate(item.startDate)}
                        </span>
                        <div className="flex items-center gap-1 text-[12px] text-slate-500">
                            <Clock className="h-3 w-3" /> to {formatDate(item.endDate)}
                        </div>
                      </div>
                    </TableCell>

                    {/* Action */}
                    <TableCell className="py-4 text-right align-top pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewProject(item)}
                        className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                      >
                        View
                      </Button>
                    </TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-slate-500">No projects found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* PAGINATION CONTROLS */}
        {
          !isLoading && meta && totalPages > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
              <span className="text-sm text-slate-500">
                Showing <span className="font-medium text-slate-900">{(page - 1) * limit + 1}</span> to{' '}
                <span className="font-medium text-slate-900">
                  {Math.min(page * limit, totalCount)}
                </span>{' '}
                of <span className="font-medium text-slate-900">{totalCount}</span> results
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevPage}
                  disabled={page === 1 || isLoading}
                  className="h-8 px-3 text-slate-600"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                </Button>

                <div className="text-sm font-medium text-slate-700 px-2">
                  Page {page} of {totalPages}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={page >= totalPages || isLoading}
                  className="h-8 px-3 text-slate-600"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )
        }
      </div>
    </div>
  )
}