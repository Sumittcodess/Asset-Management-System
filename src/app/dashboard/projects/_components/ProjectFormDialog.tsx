"use client"

import React, { useState } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Plus, MapPin, Target } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

import { createProjectAction } from "@/action/ProjectAction"
import { ActionResponse } from "@/types/UniversalType"
import { projectSchema } from "@/validation/ProjectFormSchema"

import TeamMemberSelect from "./TeamMemberSelect" 

type ProjectFormValues = z.infer<typeof projectSchema>

interface ProjectFormDialogProps {
  onSuccess: () => void;
}

export default function ProjectFormDialog({ onSuccess }: ProjectFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false)

  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      projectName: "",
      clientName: "",
      startDate: "",
      endDate: "",
      teamMembers: "",  
      projectStatus: "planning",
      address: {
        address_line_1: "",
        address_line_2: "",
        city: "",
        state: "",
        country: "",
        pincode: "",
        latitude: 0,
        longitude: 0,
        attendanceRadius: 100
      }
    }
  })

  const onSubmit: SubmitHandler<ProjectFormValues> = async (data) => {
    try {
      const payload = {
        ...data,
        teamMembers: data.teamMembers.split(',').map((id: string) => id.trim()).filter((id: string) => id !== "")
      }

      const response = (await createProjectAction(payload)) as ActionResponse;
      if (response?.success) {
        toast.success("Project created successfully!");
        setIsOpen(false);
        reset();
        onSuccess();
      } else {
        toast.error(response?.message || "Failed to create project.");
      }
    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred.");
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) reset();
    }}>
      <DialogTrigger asChild>
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
          <Plus className="h-4 w-4" /> Create Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Create New Project</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-4 flex-1">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
            
            {/* 1. Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md flex items-center gap-2">
                1. Core Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1"><Label>Project Name</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="Ex: ERP System" {...register("projectName")} className={errors.projectName ? "border-red-400" : ""} />
                  {errors.projectName && <span className="text-[11px] font-medium text-red-500">{errors.projectName.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1"><Label>Client Name</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="Ex: Infosys" {...register("clientName")} className={errors.clientName ? "border-red-400" : ""} />
                  {errors.clientName && <span className="text-[11px] font-medium text-red-500">{errors.clientName.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1"><Label>Start Date</Label><span className="text-red-500">*</span></div>
                  <Input type="date" {...register("startDate")} className={errors.startDate ? "border-red-400" : ""} />
                  {errors.startDate && <span className="text-[11px] font-medium text-red-500">{errors.startDate.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1"><Label>End Date</Label><span className="text-red-500">*</span></div>
                  <Input type="date" {...register("endDate")} className={errors.endDate ? "border-red-400" : ""} />
                  {errors.endDate && <span className="text-[11px] font-medium text-red-500">{errors.endDate.message}</span>}
                </div>

                <div className="flex flex-col gap-1 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Team Members</Label><span className="text-red-500">*</span></div>
                  <Controller 
                    control={control} 
                    name="teamMembers" 
                    render={({ field }) => (
                      <TeamMemberSelect 
                        value={field.value} 
                        onChange={field.onChange} 
                        error={!!errors.teamMembers} 
                      />
                    )} 
                  />
                  {errors.teamMembers && <span className="text-[11px] font-medium text-red-500">{errors.teamMembers.message}</span>}
                </div>

                <div className="flex flex-col gap-1 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Project Status</Label><span className="text-red-500">*</span></div>
                  <Controller control={control} name="projectStatus" render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.projectStatus ? "border-red-400" : ""}><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planning">Planning</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="on_hold">On Hold</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
                  {errors.projectStatus && <span className="text-[11px] font-medium text-red-500">{errors.projectStatus.message}</span>}
                </div>
              </div>
            </div>

            {/* 2. Address Details */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Site Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Address Line 1</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="123 Main Street" {...register("address.address_line_1")} className={errors.address?.address_line_1 ? "border-red-400" : ""} />
                </div>
                <div className="flex flex-col gap-1 md:col-span-2">
                  <Label>Address Line 2 (Optional)</Label>
                  <Input placeholder="Apt 4B" {...register("address.address_line_2")} />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>City</Label>
                  <Input placeholder="New York" {...register("address.city")} />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>State</Label>
                  <Input placeholder="Michigan" {...register("address.state")} />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Country</Label>
                  <Input placeholder="USA" {...register("address.country")} />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Pincode</Label>
                  <Input placeholder="400083" {...register("address.pincode")} />
                </div>
              </div>
            </div>

            {/* 3. Geofencing & Coordinates */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md flex items-center gap-2">
                3. Attendance Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-slate-500" />
                    <Label>Latitude</Label>
                  </div>
                  <Input 
                    type="number" 
                    step="any" 
                    placeholder="40.7128" 
                    {...register("address.latitude", { valueAsNumber: true })} 
                    className={errors.address?.latitude ? "border-red-400" : ""}
                  />
                  {errors.address?.latitude && <span className="text-[11px] font-medium text-red-500">{errors.address.latitude.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-slate-500" />
                    <Label>Longitude</Label>
                  </div>
                  <Input 
                    type="number" 
                    step="any" 
                    placeholder="-74.0060" 
                    {...register("address.longitude", { valueAsNumber: true })} 
                    className={errors.address?.longitude ? "border-red-400" : ""}
                  />
                  {errors.address?.longitude && <span className="text-[11px] font-medium text-red-500">{errors.address.longitude.message}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3 text-slate-500" />
                    <Label>Radius (Meters)</Label>
                  </div>
                  <Input 
                    type="number" 
                    placeholder="100" 
                    {...register("address.attendanceRadius", { valueAsNumber: true })} 
                    className={errors.address?.attendanceRadius ? "border-red-400" : ""}
                  />
                  {errors.address?.attendanceRadius && <span className="text-[11px] font-medium text-red-500">{errors.address.attendanceRadius.message}</span>}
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
  )
}