"use client"

import React, { useState, useEffect } from 'react'
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save, Calendar, FileText, User } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { HolidayEventItem } from '@/types/AttendanceTypes'
import { UpdateHolidayEventAction } from '@/action/AttendanceAction'
import { HolidaySchema, HolidayFormValues } from '@/validation/HolidaySchema'
import EmployeeSearch from '@/custom-components/EmployeeSearch'

interface HolidayUpdateFormProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    activeEvent: HolidayEventItem | null;
    onSuccess?: () => void;
}

export default function HolidayEventUpdateForm({ isOpen, setIsOpen, activeEvent, onSuccess }: HolidayUpdateFormProps) {
    const [isActionLoading, setIsActionLoading] = useState(false);

    const { register, handleSubmit, control, reset, formState: { errors } } = useForm<HolidayFormValues>({
        resolver: zodResolver(HolidaySchema),
    });

    // Sync form values when activeEvent changes
    useEffect(() => {
        if (activeEvent) {
            reset({
                title: activeEvent.title || "",
                date: activeEvent.date ? activeEvent.date.split('T')[0] : "",
                type: activeEvent.type,
                duration: activeEvent.duration,
                userId: activeEvent.userId || "",
                description: activeEvent.description || ""
            });
        }
    }, [activeEvent, reset]);

    const onUpdateSubmit = async (data: HolidayFormValues) => {
        if (!activeEvent) return;
        setIsActionLoading(true);

        try {
            // Payload is already formatted via Zod and default values
            const response = await UpdateHolidayEventAction(data, activeEvent._id) as any;

            if (response.success) {
                toast.success("Calendar entry updated successfully");
                if (onSuccess) onSuccess();
                setIsOpen(false);
            } else {
                toast.error(response.message || "Failed to update entry");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsActionLoading(false);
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
                    <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" /> Update Calendar Entry
                    </DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-4 md:px-6 py-6 flex-1 bg-slate-50/20">
                    <form id="update-holiday-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-6">

                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                1. Primary Event Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                                <div className="flex flex-col gap-1.5 md:col-span-2">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Event Title</Label>
                                    <Input
                                        {...register("title")}
                                        placeholder="e.g. Annual Function"
                                        className={errors.title ? "border-red-400" : "border-slate-200"}
                                    />
                                    {errors.title && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.title.message}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Date <span className="text-red-500">*</span></Label>
                                    <Input type="date" {...register("date")} className="border-slate-200" />
                                    {errors.date && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.date.message}</span>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Category <span className="text-red-500">*</span></Label>
                                    <Controller control={control} name="type" render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="border-slate-200 font-medium">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="HOLIDAY">Holiday</SelectItem>
                                                <SelectItem value="EVENT">Event</SelectItem>
                                                <SelectItem value="LEAVE">Leave</SelectItem>
                                                <SelectItem value="OTHER">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                2. Assignment & Schedule
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5">Duration</Label>
                                    <Controller control={control} name="duration" render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="border-slate-200 font-medium">
                                                <SelectValue placeholder="Select duration" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="FULL_DAY">Full Day</SelectItem>
                                                <SelectItem value="HALF_DAY">Half Day</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="text-slate-700 font-semibold ml-0.5 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-slate-400" /> Employee Assignment
                                    </Label>
                                    <Controller control={control} name="userId" render={({ field }) => (
                                        <EmployeeSearch
                                            value={field.value || ""}
                                            onChange={field.onChange}
                                            error={!!errors.userId}
                                        />
                                    )} />
                                </div>

                                <div className="flex flex-col gap-1.5 md:col-span-2">
                                    <Label className="text-slate-700 font-semibold ml-0.5 flex items-center gap-1.5">
                                        <FileText className="h-3.5 w-3.5 text-slate-400" /> Description / Remarks
                                    </Label>
                                    <Input
                                        {...register("description")}
                                        placeholder="Additional details about the event..."
                                        className="border-slate-200"
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                <DialogFooter className="px-4 md:px-6 py-4 border-t bg-white flex flex-col-reverse md:flex-row gap-2">
                    <Button
                        form="update-holiday-form"
                        type="submit"
                        disabled={isActionLoading}
                        className="bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] w-full md:min-w-[180px]"
                    >
                        {isActionLoading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="animate-spin h-5 w-5" />
                                <span>Applying Changes...</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Save className="h-5 w-5" />
                                <span>Save Entry</span>
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}