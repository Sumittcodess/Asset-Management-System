"use client"

import React, { useEffect } from 'react'
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save, MapPin, Target, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { FetchedProjectItem } from "@/types/ProjectType"
import { projectSchema } from "@/validation/ProjectFormSchema"
import TeamMemberSelect from "./TeamMemberSelect"
import { useUpdateProjectQuery } from '@/action/Tanstack/TanQuery/ProjectQuery'

interface ProjectUpdateFormProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    activeProject: FetchedProjectItem | null;
}

export default function ProjectUpdateForm({ isOpen, setIsOpen, activeProject }: ProjectUpdateFormProps) {
    const { mutateAsync, isPending } = useUpdateProjectQuery();

    const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
        resolver: zodResolver(projectSchema),
    });

    useEffect(() => {
        if (activeProject) {
            const memberNamesString = Array.isArray(activeProject.teamMembers)
                ? activeProject.teamMembers.map((m: any) => typeof m === 'object' ? m.firstName : m).join(',')
                : "";

            reset({
                projectName: activeProject.projectName,
                clientName: activeProject.clientName,
                startDate: activeProject.startDate ? activeProject.startDate.split('T')[0] : "",
                endDate: activeProject.endDate ? activeProject.endDate.split('T')[0] : "",
                teamMembers: memberNamesString,
                projectStatus: activeProject.projectStatus,
                address: {
                    address_line_1: activeProject.address?.address_line_1 || "",
                    address_line_2: activeProject.address?.address_line_2 || "",
                    city: activeProject.address?.city || "",
                    state: activeProject.address?.state || "",
                    country: activeProject.address?.country || "",
                    pincode: activeProject.address?.pincode || "",
                    latitude: activeProject.address?.latitude || 0,
                    longitude: activeProject.address?.longitude || 0,
                    attendanceRadius: activeProject.address?.attendanceRadius || 0
                }
            });
        }
    }, [activeProject, reset]);

    const onUpdateSubmit = async (data: any) => {
        if (!activeProject) return;
        try {
            const inputValues = typeof data.teamMembers === 'string'
                ? data.teamMembers.split(',').map((val: string) => val.trim()).filter(Boolean)
                : [];

            const teamIdsArray = inputValues.map((nameOrId: string) => {
                const match = activeProject.teamMembers.find((m: any) => m.firstName === nameOrId);
                return match ? match._id : nameOrId;
            });

            const cleanPayload = {
                ...data,
                teamMembers: teamIdsArray,
                address: {
                    ...data.address,
                    latitude: parseFloat(data.address.latitude),
                    longitude: parseFloat(data.address.longitude),
                    attendanceRadius: Number(data.address.attendanceRadius)
                }
            };

            const response: any = await mutateAsync({ id: activeProject._id, data: cleanPayload });
            if (response.success) {
                toast.success("Project updated successfully");
                setIsOpen(false);
            } else {
                toast.error(response.message || "Failed to update project");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent
                className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
                onPointerDownOutside={(e) => e.preventDefault()}
                onInteractOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="px-6 py-5 border-b bg-white">
                    <DialogTitle className="text-xl font-bold text-slate-900">Update Project Details</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-4 md:px-6 py-6 flex-1 bg-slate-50/20">
                    <form id="update-project-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-6 md:gap-8 pb-4">

                        {/* 1. Core Details */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                1. Core Project Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                                <div className="flex flex-col gap-1.5 md:col-span-2">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Project Name <span className="text-red-500">*</span></Label>
                                    <Input {...register("projectName")} className={errors.projectName ? "border-red-400 focus-visible:ring-red-400" : "border-slate-200"} />
                                    {errors.projectName && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.projectName.message as string}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Client Name <span className="text-red-500">*</span></Label>
                                    <Input {...register("clientName")} className={errors.clientName ? "border-red-400" : "border-slate-200"} />
                                    {errors.clientName && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.clientName.message as string}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Project Status <span className="text-red-500">*</span></Label>
                                    <Controller control={control} name="projectStatus" render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className={`w-full ${errors.projectStatus ? "border-red-400" : "border-slate-200"}`}>
                                                <SelectValue placeholder="Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="not_started">Not Started</SelectItem>
                                                <SelectItem value="in_progress">In Progress</SelectItem>
                                                <SelectItem value="blocked">Blocked</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                    {errors.projectStatus && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.projectStatus.message as string}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Start Date <span className="text-red-500">*</span></Label>
                                    <Input type="date" {...register("startDate")} className={errors.startDate ? "border-red-400" : "border-slate-200"} />
                                    {errors.startDate && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.startDate.message as string}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">End Date</Label>
                                    <Input type="date" {...register("endDate")} className="border-slate-200" />
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-2">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Team Members</Label>
                                    <Controller control={control} name="teamMembers" render={({ field }) => (
                                        <TeamMemberSelect value={field.value || ""} onChange={field.onChange} error={!!errors.teamMembers} />
                                    )} />
                                    {errors.teamMembers && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.teamMembers.message as string}</span>}
                                </div>
                            </div>
                        </div>

                        {/* 2. Address Details */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                2. Site Location Address
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                                <div className="md:col-span-2 flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Address Line 1 <span className="text-red-500">*</span></Label>
                                    <Input {...register("address.address_line_1")} className={errors.address?.address_line_1 ? "border-red-400" : "border-slate-200"} />
                                </div>
                                <div className="md:col-span-2 flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Address Line 2 (Optional)</Label>
                                    <Input {...register("address.address_line_2")} className="border-slate-200" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">City <span className="text-red-500">*</span></Label>
                                    <Input {...register("address.city")} className={errors.address?.city ? "border-red-400" : "border-slate-200"} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Pincode <span className="text-red-500">*</span></Label>
                                    <Input {...register("address.pincode")} className={errors.address?.pincode ? "border-red-400" : "border-slate-200"} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">State <span className="text-red-500">*</span></Label>
                                    <Input {...register("address.state")} className={errors.address?.state ? "border-red-400" : "border-slate-200"} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Country <span className="text-red-500">*</span></Label>
                                    <Input {...register("address.country")} className={errors.address?.country ? "border-red-400" : "border-slate-200"} />
                                </div>
                            </div>
                        </div>

                        {/* 3. Geofencing */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                3. Geofencing Settings
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-1.5 ml-0.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Latitude</Label></div>
                                    <Input {...register("address.latitude")} className={errors.address?.latitude ? "border-red-400" : "border-slate-200"} />
                                    {errors.address?.latitude && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.address.latitude.message}</span>}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-1.5 ml-0.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Longitude</Label></div>
                                    <Input {...register("address.longitude")} className={errors.address?.longitude ? "border-red-400" : "border-slate-200"} />
                                    {errors.address?.longitude && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.address.longitude.message}</span>}
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center gap-1.5 ml-0.5"><Target className="h-3.5 w-3.5 text-slate-400" /><Label className="text-slate-700 font-semibold">Radius (M)</Label></div>
                                    <Input
                                        type="number"
                                        min="0"
                                        onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                                        {...register("address.attendanceRadius", { valueAsNumber: true })}
                                        className={errors.address?.attendanceRadius ? "border-red-400" : "border-slate-200"}
                                    />
                                    {errors.address?.attendanceRadius && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.address.attendanceRadius.message}</span>}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <DialogFooter className="px-4 md:px-6 py-4 border-t bg-white flex flex-col-reverse md:flex-row gap-2">
                    <Button
                        form="update-project-form"
                        type="submit"
                        disabled={isPending}
                        className="bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] w-full md:min-w-[160px]"
                    >
                        {isPending ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="animate-spin h-5 w-5" />
                                <span>Updating...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save className="h-5 w-5" />
                                <span>Save Changes</span>
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
