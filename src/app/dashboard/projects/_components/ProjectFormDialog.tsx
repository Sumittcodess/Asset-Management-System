"use client"

import React, { useState } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

import { createProjectAction } from "@/action/project.action"
import { ActionResponse } from "@/types/types"

const projectSchema = z.object({
  projectName: z.string().min(1, "Required"),
  clientName: z.string().min(1, "Required"),
  startDate: z.string().min(1, "Required"),
  endDate: z.string().min(1, "Required"),
  teamMembers: z.string().min(1, "Required"), 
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

export default function ProjectFormDialog({ onSuccess }: { onSuccess: () => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      projectName: "ERP System",
      clientName: "Infosys",
      startDate: "2026-01-01",
      endDate: "2026-06-01",
      teamMembers: "64f12c9a1c9d440000a1b2c3, 64f12c9a1c9d440000a1b2c4", 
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
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Create New Project</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-4 flex-1">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
            
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. Core Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <div className="grid gap-2 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Team Members (Comma separated IDs)</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="id1, id2, id3" {...register("teamMembers")} className={errors.teamMembers ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Project Status</Label><span className="text-red-500">*</span></div>
                  <Controller control={control} name="projectStatus" render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.projectStatus ? "border-red-500" : ""}><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planning">Planning</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="on_hold">On Hold</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
                </div>
              </div>
            </div>

            {/* Address Details */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Site Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Address Line 1</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="123 Main Street" {...register("address.address_line_1")} className={errors.address?.address_line_1 ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2 md:col-span-2">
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
  )
}