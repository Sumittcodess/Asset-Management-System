"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Briefcase, Trash2, Eye, Loader2,
  AlertTriangle, Edit3, Save, MapPin, Target, History
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { FetchedProjectItem } from "@/types/ProjectType"
import { deleteProjectsAction, updateProjectAction } from "@/action/ProjectAction"
import { projectSchema } from "@/validation/ProjectFormSchema"
import TeamMemberSelect from "./TeamMemberSelect"

interface ProjectTableProps {
  isLoading: boolean;
  filteredProjects: FetchedProjectItem[];
  onView: (project: FetchedProjectItem) => void;
}

export default function ProjectTable({ isLoading, filteredProjects, onView }: ProjectTableProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<FetchedProjectItem | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    resolver: zodResolver(projectSchema),
  });

  const handleUpdateClick = (project: FetchedProjectItem) => {
    setActiveProject(project);

    const memberNamesString = Array.isArray(project.teamMembers)
      ? project.teamMembers.map((m: any) => typeof m === 'object' ? m.firstName : m).join(',')
      : "";

    reset({
      projectName: project.projectName,
      clientName: project.clientName,
      startDate: project.startDate ? project.startDate.split('T')[0] : "",
      endDate: project.endDate ? project.endDate.split('T')[0] : "",
      teamMembers: memberNamesString,
      projectStatus: project.projectStatus,
      address: {
        address_line_1: project.address?.address_line_1 || "",
        address_line_2: project.address?.address_line_2 || "",
        city: project.address?.city || "",
        state: project.address?.state || "",
        country: project.address?.country || "",
        pincode: project.address?.pincode || "",
        latitude: project.address?.latitude || 0,
        longitude: project.address?.longitude || 0,
        attendanceRadius: project.address?.attendanceRadius || 100
      }
    });
    setIsUpdateOpen(true);
  };

  const onUpdateSubmit = async (data: any) => {
    if (!activeProject) return;
    setIsActionLoading(true);

    try {
      const inputValues = typeof data.teamMembers === 'string'
        ? data.teamMembers.split(',').map((val: string) => val.trim()).filter(Boolean)
        : [];

      const teamIdsArray = inputValues.map((nameOrId: string) => {
        const match = activeProject.teamMembers.find((m: any) => m.firstName === nameOrId);
        return match ? match._id : nameOrId;
      });

      const cleanPayload = {
        projectName: data.projectName,
        clientName: data.clientName,
        startDate: data.startDate,
        endDate: data.endDate,
        teamMembers: teamIdsArray,
        projectStatus: data.projectStatus,
        address: {
          ...data.address,
          latitude: Number(data.address.latitude),
          longitude: Number(data.address.longitude),
          attendanceRadius: Number(data.address.attendanceRadius)
        }
      };

      const response = await updateProjectAction(activeProject._id, cleanPayload);

      if (response.success === false) {
        toast.error(response.message);
      } else {
        toast.success("Project updated successfully");
        setIsUpdateOpen(false);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsActionLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!activeProject) return;
    setIsActionLoading(true);
    try {
      const response = await deleteProjectsAction(activeProject._id);
      if (response.success) {
        toast.success(`Project deleted successfully`);
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.message || "Failed to delete project");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsActionLoading(false);
      setActiveProject(null);
    }
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col font-sans text-sm">
        <div className="overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">Project Info</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Client / Type</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Timeline</TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500"><Loader2 className="animate-spin inline mr-2 text-blue-600" /> Loading projects...</TableCell></TableRow>
              ) : filteredProjects.map((item) => (
                <TableRow key={item._id} className="hover:bg-slate-50/50 border-b transition-colors">
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm"><Briefcase className="h-5 w-5" /></div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{item.projectName}</span>
                        <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">PID-{item._id.slice(-6).toUpperCase()}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-[14px] text-slate-700 font-medium capitalize">{item.clientName}</span>
                      <span className="text-[12px] text-slate-400 capitalize">Internal Project</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                        ${item.projectStatus === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                        item.projectStatus === 'in_progress' ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                      {item.projectStatus?.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-600">
                     <div className="flex flex-col">
                        <span className="text-[13px] font-medium">{new Date(item.startDate).toLocaleDateString()}</span>
                        <span className="text-[11px] text-slate-400">to {new Date(item.endDate).toLocaleDateString()}</span>
                     </div>
                  </TableCell>
                  <TableCell className="py-4 pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => onView(item)} className="h-8 px-3 transition-all"><Eye className="h-3.5 w-3.5" />View</Button>
                      <Button variant="outline" size="sm" onClick={() => handleUpdateClick(item)} className="h-8 px-3 text-green-600 border-green-200 hover:bg-green-50 transition-all"><Edit3 className="h-3.5 w-3.5" />Update</Button>
                      <Button variant="outline" size="sm" onClick={() => { setActiveProject(item); setIsDeleteDialogOpen(true); }} className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 transition-all"><Trash2 className="h-3.5 w-3.5" />Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* --- UPDATE PROJECT DIALOG (MATCHES CREATE FORM STRUCTURE) --- */}
      <Dialog open={isUpdateOpen} onOpenChange={setIsUpdateOpen}>
        <DialogContent 
          className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="px-6 py-5 border-b bg-white">
            <DialogTitle className="text-xl font-bold text-slate-900">Update Project Details</DialogTitle>
          </DialogHeader>

          <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
            <form id="update-project-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-8 pb-4">
              
              {/* 1. Core Details */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                  1. Core Project Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label className="text-slate-700 font-semibold ml-0.5">Project Name <span className="text-red-500">*</span></Label>
                    <Input {...register("projectName")} className={errors.projectName ? "border-red-400 focus-visible:ring-red-400" : "border-slate-200"} />
                    {errors.projectName && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.projectName.message}</span>}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Client Name <span className="text-red-500">*</span></Label>
                    <Input {...register("clientName")} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Project Status <span className="text-red-500">*</span></Label>
                    <Controller control={control} name="projectStatus" render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="planning">Planning Phase</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="on_hold">On Hold</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    )} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Start Date <span className="text-red-500">*</span></Label>
                    <Input type="date" {...register("startDate")} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">End Date <span className="text-red-500">*</span></Label>
                    <Input type="date" {...register("endDate")} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label className="text-slate-700 font-semibold ml-0.5">Team Members <span className="text-red-500">*</span></Label>
                    <Controller control={control} name="teamMembers" render={({ field }) => (
                      <TeamMemberSelect value={field.value} onChange={field.onChange} error={!!errors.teamMembers} />
                    )} />
                  </div>
                </div>
              </div>

              {/* 2. Site Address */}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                  2. Site Location Address
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Address Line 1 <span className="text-red-500">*</span></Label>
                    <Input {...register("address.address_line_1")} className="border-slate-200" />
                  </div>
                  <div className="md:col-span-2 flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Address Line 2 (Optional)</Label>
                    <Input {...register("address.address_line_2")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">City</Label>
                    <Input {...register("address.city")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Pincode</Label>
                    <Input {...register("address.pincode")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">State</Label>
                    <Input {...register("address.state")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Country</Label>
                    <Input {...register("address.country")} className="border-slate-200" />
                  </div>
                </div>
              </div>

              {/* 3. Attendance Settings */}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                  3. Geofencing Settings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 ml-0.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Latitude</Label></div>
                    <Input type="number" step="any" {...register("address.latitude")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 ml-0.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Longitude</Label></div>
                    <Input type="number" step="any" {...register("address.longitude")} className="border-slate-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 ml-0.5"><Target className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Radius (M)</Label></div>
                    <Input type="number" {...register("address.attendanceRadius")} className="border-slate-200" />
                  </div>
                </div>
              </div>
            </form>
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-white">
            <Button variant="ghost" onClick={() => setIsUpdateOpen(false)} className="font-semibold text-slate-500">Cancel</Button>
            <Button 
              form="update-project-form" 
              type="submit" 
              disabled={isActionLoading} 
              className="bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] min-w-[160px]"
            >
              {isActionLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin h-5 w-5" />
                  <span>Updating...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Save className="h-5 w-5" />
                  <span>Save Project Changes</span>
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        setIsDeleteDialogOpen(open);
        if (!open) setActiveProject(null);
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4 text-red-600"><AlertTriangle /></div>
            <DialogTitle className="text-center font-bold">Delete Project</DialogTitle>
            <DialogDescription className="text-center">Are you sure you want to delete <strong>{activeProject?.projectName}</strong>?</DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isActionLoading}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isActionLoading} className="bg-red-600">Yes, Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}