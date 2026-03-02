"use client"

import React, { useState, useEffect } from "react"
import { toast, Toaster } from "sonner"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

// Import Server Actions 
import { fetchProjectsAction } from "@/action/ProjectAction"

// Import Components
import ProjectFormDialog from "./_components/ProjectFormDialog"
import ProjectTable from "./_components/ProjectTable"
import ProjectPagination from "./_components/ProjectPagination"
import ProjectViewDialog from "./_components/ProjectViewDialog"
import { MetaData } from "@/types/UniversalType"
import { FetchedProjectItem } from "@/types/ProjectType"

export default function ProjectsPage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [projects, setProjects] = useState<FetchedProjectItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<FetchedProjectItem | null>(null)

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

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  const filteredProjects = projects.filter((p) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = p.projectName?.toLowerCase().includes(query) || 
                          p.clientName?.toLowerCase().includes(query) ||
                          p.address?.city?.toLowerCase().includes(query) ||
                          p._id?.toLowerCase().includes(query); 
    const matchesStatus = filterStatus === "all" || p.projectStatus === filterStatus;
    return matchesSearch && matchesStatus;
  })

  return (
    <div className="space-y-4 px-4 md:px-5 pb-10">
      <Toaster position="top-center" richColors />

      {/* HEADER & FORM DIALOG */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Project Management</h1>
          <p className="text-slate-500 text-sm mt-1">Track projects, timelines, and client details.</p>
        </div>
        <ProjectFormDialog onSuccess={() => fetchProjects(page)} />
      </div>

      {/* VIEW DETAILS DIALOG */}
      <ProjectViewDialog 
        selectedProject={selectedProject} 
        isOpen={isViewDialogOpen} 
        setIsOpen={setIsViewDialogOpen} 
        formatDate={formatDate}
      />

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 border border-slate-200 rounded-xl shadow-sm"> 

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search projects by name, client, city..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 shadow-sm rounded-md w-full" 
          />
        </div>
      </div>

      {/* TABLE & PAGINATION CONTAINER */}
      <div>
        <ProjectTable 
          isLoading={isLoading} 
          filteredProjects={filteredProjects} 
          onView={(project: any) => { setSelectedProject(project); setIsViewDialogOpen(true); }} 
          formatDate={formatDate}
        />
        <ProjectPagination 
          isLoading={isLoading} 
          meta={meta} 
          page={page} 
          limit={limit} 
          onPrev={() => setPage(p => p - 1)} 
          onNext={() => setPage(p => p + 1)} 
        />
      </div>

    </div>
  )
}