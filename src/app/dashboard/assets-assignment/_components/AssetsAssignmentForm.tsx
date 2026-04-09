"use client"
 
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

// UI Components
import { Button } from "@/components/ui/button" 
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Actions & Logic
import { assignAssetAction } from "@/action/AssestAction"
import { assignmentSchema } from "@/validation/AssignAssetSchema"
import EmployeeSearch from "./EmployeeSearch"
import ProjectSearch from "./ProjectSearch"
import AssetSearch from "./AssetSearch"

// Extract the type directly from the schema to ensure 100% synchronization
export type AssignmentFormType = z.infer<typeof assignmentSchema>;

export interface ActionResponse {
    success: boolean;
    message: string;
    data?: any;
}

export default function AssetsAssignmentForm() {

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<AssignmentFormType>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: { 
            employeeId: "",
            projectId: "",
            assetId: "", 
            assignmentType: "shared",
        }
    })
    console.log('errors: ', errors);
    
    const onSubmit: SubmitHandler<AssignmentFormType> = async (data) => {
        console.log('data: ', data);
        try {

            const response = await assignAssetAction(data) as ActionResponse; 
            console.log('response: ', response);

            if (response.success) {
                toast.success("Asset assigned successfully!");
                reset(); 
            } else { 
                toast.error(response?.message || "Failed to assign asset.");
                console.log('response message: ', response?.message);
            }
        } catch (error: any) {
            toast.error(error.message || "An unexpected error occurred.");
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="grid gap-4">

                {/* 1. Employee Selection */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Employee Name <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="employeeId"
                        render={({ field }) => (
                            <EmployeeSearch
                                value={field.value}
                                onChange={field.onChange}
                                error={!!errors.employeeId}
                            />
                        )}
                    />
                    {errors.employeeId && (
                        <span className="text-[11px] font-medium text-red-500">{errors.employeeId.message}</span>
                    )}
                </div>

                {/* 2. Project Selection */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Project Name <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="projectId"
                        render={({ field }) => (
                            <ProjectSearch
                                value={field.value}
                                onChange={field.onChange}
                                error={!!errors.projectId}
                            />
                        )}
                    />
                    {errors.projectId && (
                        <span className="text-[11px] font-medium text-red-500">{errors.projectId.message}</span>
                    )}
                </div>

                {/* 3. Asset Selection */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Asset Name  <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="assetId"
                        render={({ field }) => (
                            <AssetSearch
                                value={field.value}
                                onChange={field.onChange}
                                error={!!errors.assetId}
                            />
                        )}
                    />
                    {errors.assetId && (
                        <span className="text-[11px] font-medium text-red-500">{errors.assetId.message}</span>
                    )}
                </div>

                {/* 4. Assignment Type Select */}
                <div className="flex flex-col gap-2">
                    <Label className="font-semibold text-slate-700">Assignment Type <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="assignmentType"
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger className={errors.assignmentType ? "border-red-500" : "focus-visible:ring-blue-500"}>
                                    <SelectValue placeholder="Select allocation type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="dedicated">Dedicated (Exclusive)</SelectItem>
                                    <SelectItem value="shared">Shared (Multiple Users)</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.assignmentType && (
                        <p className="text-[12px] text-red-500 font-medium">{errors.assignmentType.message}</p>
                    )}
                </div>
            </div>

            {/* Action Footer */}
            <div className="flex justify-end gap-3 pt-6 border-t mt-4">
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white min-w-[140px] shadow-md transition-all active:scale-95"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Processing
                        </>
                    ) : (
                        "Confirm Assignment"
                    )}
                </Button>
            </div>
        </form>
    )
}