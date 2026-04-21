"use client"

import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { useState } from "react"

// UI Components
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Logic & Types
import { assignmentSchema } from "@/validation/AssignAssetSchema"
import AssignmentProjectSearch from "./AssignmentProjectSearch"
import AssignmentAssetSearch from "./AssignmentAssetSearch"
import AssignmentEmployeeSearch from "./AssignmentEmployeeSearch"
import { ProjectTeamMember, SearchProjectResult } from "@/types/ProjectType"

// --- ADDED TANSTACK HOOK ---
import { useCreateAssetAssignmentQuery } from "@/action/Tanstack/TanQuery/AssetAssignmentQuery"

export type AssignmentFormType = z.infer<typeof assignmentSchema>;

export default function AssetsAssignmentForm() {
    const [projectMembers, setProjectMembers] = useState<ProjectTeamMember[]>([]);

    // --- INITIALIZE TANSTACK MUTATION ---
    const { mutateAsync: assignAsset, isPending } = useCreateAssetAssignmentQuery();

    const { handleSubmit, control, reset, setValue, formState: { errors } } = useForm<AssignmentFormType>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: {
            employeeId: "",
            projectId: "",
            assetId: "",
            assignmentType: "shared",
        }
    })

    const onSubmit: SubmitHandler<AssignmentFormType> = async (data) => {
        try { 
            const { assetId, ...payload } = data;
            const response = await assignAsset({
                assetId: assetId,
                data: payload
            }) as any;

            if (response.success || response) {
                toast.success("Asset assigned successfully!");
                setProjectMembers([]);
                reset();
            } else {
                toast.error(response?.message || "Failed to assign asset.");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || error.message || "An unexpected error occurred.");
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="grid gap-4">

                {/* PROJECT SEARCH */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Project Name <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="projectId"
                        render={({ field }) => (
                            <AssignmentProjectSearch
                                value={field.value}
                                onChange={(val: string, projectData?: SearchProjectResult) => {
                                    field.onChange(val);
                                    setProjectMembers(projectData?.teamMembers || []);
                                    setValue("employeeId", "");
                                }}
                                error={!!errors.projectId}
                            />
                        )}
                    />
                </div>

                {/* EMPLOYEE SEARCH */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Employee Name <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="employeeId"
                        render={({ field }) => (
                            <AssignmentEmployeeSearch
                                value={field.value}
                                onChange={(val: string) => field.onChange(val)}
                                members={projectMembers}
                                error={!!errors.employeeId}
                            />
                        )}
                    />
                </div>

                {/* ASSET SEARCH */}
                <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="font-semibold text-slate-700">Asset Name <span className="text-red-500">*</span></Label>
                    <Controller
                        control={control}
                        name="assetId"
                        render={({ field }) => (
                            <AssignmentAssetSearch
                                value={field.value}
                                onChange={field.onChange}
                                error={!!errors.assetId}
                            />
                        )}
                    />
                    {errors.assetId && <span className="text-[11px] font-medium text-red-500">{errors.assetId.message}</span>}
                </div>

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
                                    <SelectItem value="Exclusive">Dedicated</SelectItem>
                                    <SelectItem value="shared">Shared</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t mt-4">
                <Button
                    type="submit"
                    // --- USED isPending FROM MUTATION ---
                    disabled={isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white min-w-[140px] shadow-md transition-all active:scale-95"
                >
                    {isPending ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing</> : "Confirm Assignment"}
                </Button>
            </div>
        </form>
    )
}