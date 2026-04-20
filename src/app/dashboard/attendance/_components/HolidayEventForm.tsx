"use client"

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2, Calendar, AlertCircle, FileText } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { toast } from "sonner"

import { HolidaySchema, HolidayFormValues } from '@/validation/HolidaySchema'
import { HolidayEventAction } from '@/action/AttendanceAction'
import EmployeeSearch from '@/custom-components/EmployeeSearch'

export default function HolidayEventForm() {
    const [isOpen, setIsOpen] = useState(false)

    const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<HolidayFormValues>({
        resolver: zodResolver(HolidaySchema),
        defaultValues: {
            title: "",
            date: "",
            type: "HOLIDAY",
            duration: "FULL_DAY",
            userId: "",
            description: ""
        }
    })

    const onsubmit = async (data: HolidayFormValues) => {
        try {
            const response = await HolidayEventAction(data) as any;
            console.log('data: ', data);
            console.log('response: ', response);
            if (response.success) {
                toast.success("Holiday added successfully");
                setIsOpen(false);
                reset();
            } else {
                toast.error(response.message || "Failed to process request");
            }
        } catch (error: any) {
            toast.error("An unexpected error occurred");
        }
    }

    const FieldWrapper = ({ label, error, children, required }: { label: string, error?: any, children: React.ReactNode, required?: boolean }) => (
        <div className="flex flex-col gap-1.5 w-full">
            <Label className={`text-[13px] font-bold ml-0.5 ${error ? "text-red-500" : "text-slate-700"}`}>
                {label} {required && <span className="text-red-500">*</span>}
            </Label>
            {children}
            {error && (
                <span className="text-[10px] font-bold text-red-500 flex items-center gap-1 mt-0.5">
                    <AlertCircle className="h-3 w-3" /> {error.message}
                </span>
            )}
        </div>
    );

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) reset();
        }}>
            <DialogTrigger asChild>
                <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md h-10 px-5 font-bold transition-all">
                    <Plus className="h-4 w-4" /> Add Holiday
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl">
                <DialogHeader className="px-6 py-5 border-b bg-white">
                    <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" /> New Calendar Entry
                    </DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
                    <form id="holiday-form" onSubmit={handleSubmit(onsubmit)} className="grid gap-6">

                        {/* ROW 1: Title & Date */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <FieldWrapper label="Holiday Title" required error={errors.title}>
                                <Input placeholder="e.g. Diwali Holiday" {...register("title")} className={errors.title ? "border-red-400" : "border-slate-200"} />
                            </FieldWrapper>

                            <FieldWrapper label="Event Date" required error={errors.date}>
                                <Input type="date" {...register("date")} className={errors.date ? "border-red-400" : "border-slate-200"} />
                            </FieldWrapper>
                        </div>

                        {/* ROW 2: Type & Duration */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <FieldWrapper label="Entry Type" required error={errors.type}>
                                <Controller
                                    control={control}
                                    name="type"
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className={errors.type ? "border-red-400" : "border-slate-200"}>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="HOLIDAY">Holiday</SelectItem>
                                                <SelectItem value="EVENT">Event</SelectItem>
                                                <SelectItem value="OTHER">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </FieldWrapper>

                            <FieldWrapper label="Duration" error={errors.duration}>
                                <Controller
                                    control={control}
                                    name="duration"
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className={errors.duration ? "border-red-400" : "border-slate-200"}>
                                                <SelectValue placeholder="Select duration" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="FULL_DAY">Full Day</SelectItem>
                                                <SelectItem value="HALF_DAY">Half Day</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </FieldWrapper>
                        </div>

                        {/* ROW 3: Employee Search (userId) */}
                        <FieldWrapper label="Select Employee" error={errors.userId}>
                            <Controller
                                control={control}
                                name="userId"
                                render={({ field }) => (
                                    <EmployeeSearch
                                        value={field.value || ''}
                                        onChange={(val: string) => field.onChange(val)}
                                        error={!!errors.userId}
                                    />
                                )}
                            />
                        </FieldWrapper>

                        {/* ROW 4: Description (Using Input instead of Textarea) */}
                        <FieldWrapper label="Description / Remarks" error={errors.description}>
                            <div className="relative">
                                <Input
                                    placeholder="Description for the Holiday or ..."
                                    {...register("description")}
                                    className={`pl-9 ${errors.description ? "border-red-400" : "border-slate-200"}`}
                                />
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            </div>
                        </FieldWrapper>

                        <div className="pt-4">
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-[0.98]"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="animate-spin h-5 w-5" />
                                        <span>Saving Entry...</span>
                                    </div>
                                ) : "Confirm Entry"}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}