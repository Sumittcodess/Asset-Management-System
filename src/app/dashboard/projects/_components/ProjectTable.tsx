"use client"

import React, { useState } from "react"
import { Briefcase, Clock, Trash2, Eye, Loader2, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedProjectItem } from "@/types/ProjectType"
import { deleteProjectsAction, fetchProjectsAction } from "@/action/ProjectAction"
import { toast } from "sonner"

interface ProjectTableProps {
  isLoading: boolean;
  filteredProjects: FetchedProjectItem[];
  onView: (project: FetchedProjectItem) => void;
  formatDate: (dateString?: string) => string;
}

export default function ProjectTable({ isLoading, filteredProjects, onView, formatDate }: ProjectTableProps) { 
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<{ id: string, name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openDeleteModal = (id: string, name: string) => {
    setProjectToDelete({ id, name });
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    
    setIsDeleting(true);
    setIsDeleteDialogOpen(false)
    try {
      const response = await deleteProjectsAction(projectToDelete.id);
      if (response.success) {
        toast.success(`Project "${projectToDelete.name}" deleted successfully`);
        setIsDeleteDialogOpen(false);
        fetchProjectsAction(1, 10);  
      } else {
        toast.error(response.message || "Failed to delete project");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
      setProjectToDelete(null);
    }
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">Project Info</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Client</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Location</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Timeline</TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-slate-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      <span className="animate-pulse">Loading projects...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredProjects.length > 0 ? (
                filteredProjects.map((item: FetchedProjectItem) => (
                  <TableRow key={item._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">
                    
                    {/* Project Info */}
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600 shadow-sm">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900 text-[14px]">{item.projectName}</span>
                          <span className="text-[11px] text-slate-400 font-mono">ID: {item._id.slice(-6).toUpperCase()}</span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Client */}
                    <TableCell className="py-4">
                      <span className="text-[14px] text-slate-700 font-medium">{item.clientName}</span>
                    </TableCell>

                    {/* Location */}
                    <TableCell className="py-4">
                      <div className="flex flex-col text-slate-700">
                        <span className="text-[13px] font-medium">{item.address?.city || "-"}</span>
                        <span className="text-[12px] text-slate-500">{item.address?.country || "-"}</span>
                      </div>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="py-4">
                      <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-0.5 text-[12px] border-transparent whitespace-nowrap
                        ${item.projectStatus === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          item.projectStatus === 'in_progress' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                          item.projectStatus === 'planning' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                          'bg-red-50 text-red-700 border-red-100'}`}>
                        <span className="capitalize">{item.projectStatus?.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>

                    {/* Timeline */}
                    <TableCell className="py-4">
                      <div className="flex flex-col gap-0.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-700 text-[13px]">
                          {formatDate(item.startDate)}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="h-3 w-3" /> to {formatDate(item.endDate)}
                        </div>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="py-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(item)}
                          className="h-8 px-3 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all gap-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold">View</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDeleteModal(item._id, item.projectName)}
                          className="h-8 px-3 bg-white border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all gap-1.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold">Delete</span>
                        </Button>
                      </div>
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
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">Are you sure you want to delete this project?</DialogTitle>
             
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 min-w-[100px]"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting
                </>
              ) : (
                "Yes, Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}