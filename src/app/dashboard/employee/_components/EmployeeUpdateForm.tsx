"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
    Loader2, Save, Check,
    Eye,  RefreshCw, AlertCircle
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

import { uploadFileSubmitAction, updateFileSubmitAction } from "@/action/UploadAction"
import { EmployeeSchema } from "@/validation/EmployeeFormSchema"
import { FetchedEmployeeItem, gender, PermissionsData } from "@/types/EmployeeType"
import { updateEmployeesAction } from "@/action/EmployeeUserAction"

const UpdateEmployeeSchema = EmployeeSchema.extend({
    user: EmployeeSchema.shape.user.extend({
        password: z.string().optional().or(z.literal("")),
    })
})

type UpdateStaffValues = z.infer<typeof UpdateEmployeeSchema>

interface EmployeeUpdateFormProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    activeEmployee: FetchedEmployeeItem | null;
    permissionsMap: PermissionsData;
}

export default function EmployeeUpdateForm({ isOpen, setIsOpen, activeEmployee, permissionsMap }: EmployeeUpdateFormProps) {
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [uploading, setUploading] = useState<string | null>(null)

    const [documents, setDocuments] = useState<Record<string, string | null>>({
        pan_card: null, aadhar_card: null, passport: null, driving_licence: null, other_document: null,
    });

    const { register, handleSubmit, control, reset, setValue, formState: { errors } } = useForm<UpdateStaffValues>({
        resolver: zodResolver(UpdateEmployeeSchema),
        mode: "onBlur"
    })
    console.log('errors: ', errors);

    useEffect(() => {
        if (activeEmployee && isOpen) {
            reset({
                user: {
                    firstName: activeEmployee.user.firstName || "",
                    lastName: activeEmployee.user.lastName || "",
                    email: activeEmployee.user.email || "",
                    phone: activeEmployee.user.phone || "",
                    password: "",
                    userType: activeEmployee.user.userType as "EMPLOYEE",
                    permissions: activeEmployee.user.permissions || [],
                },
                employee: {
                    // image: activeEmployee.employee?.image || "jjhjjkh",
                    dateOfBirth: activeEmployee.employee?.dateOfBirth?.split('T')[0] || "",
                    gender: (activeEmployee.employee?.gender as gender) || "male",
                    designation: activeEmployee.employee?.designation || "",
                    dateOfJoining: activeEmployee.employee?.dateOfJoining?.split('T')[0] || "",
                    bankDetails: {
                        account_holder_name: activeEmployee.employee?.bankDetails?.account_holder_name || "",
                        account_number: activeEmployee.employee?.bankDetails?.account_number || "",
                        ifsc: activeEmployee.employee?.bankDetails?.ifsc || "",
                        account_type: activeEmployee.employee?.bankDetails?.account_type || "Savings"
                    },
                    salary: {
                        basic_salary: activeEmployee.employee?.salary?.basic_salary || "",
                        hra: activeEmployee.employee?.salary?.hra || "",
                        da: activeEmployee.employee?.salary?.da || "",
                        special_allowance: activeEmployee.employee?.salary?.special_allowance || "",
                        ta: activeEmployee.employee?.salary?.ta || "",
                        medical_allowance: activeEmployee.employee?.salary?.medical_allowance || "",
                        epf: activeEmployee.employee?.salary?.epf || "",
                        pt: activeEmployee.employee?.salary?.pt || "",
                        tds: activeEmployee.employee?.salary?.tds || ""
                    },
                    document: {
                        pan_card: activeEmployee.employee?.document?.pan_card || "",
                        aadhar_card: activeEmployee.employee?.document?.aadhar_card || "",
                        passport: activeEmployee.employee?.document?.passport || "",
                        driving_licence: activeEmployee.employee?.document?.driving_licence || "",
                        other_document: activeEmployee.employee?.document?.other_document || "",
                    }
                }
            });

            setDocuments({
                pan_card: activeEmployee.employee?.document?.pan_card || "",
                aadhar_card: activeEmployee.employee?.document?.aadhar_card || "",
                passport: activeEmployee.employee?.document?.passport || "",
                driving_licence: activeEmployee.employee?.document?.driving_licence || "",
                other_document: activeEmployee.employee?.document?.other_document || "",
            });
        }
    }, [activeEmployee, isOpen, reset]);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("file", file);
        setUploading(fieldName);
        try {
            const response = await uploadFileSubmitAction(formData) as any;
            if (response?.success) {
                setDocuments(prev => ({ ...prev, [fieldName]: response.data }));
                setValue(`employee.document.${fieldName}` as any, response.data, { shouldValidate: true });
                toast.success("Document uploaded");
            }
        } catch (err) { toast.error("Upload failed"); }
        setUploading(null);
    };

    const handleReupload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append("file", file);
        if (documents[fieldName]) formData.append("oldUrl", documents[fieldName]!);
        setUploading(fieldName);
        try {
            const response = await updateFileSubmitAction(formData) as any;
            if (response?.success) {
                setDocuments(prev => ({ ...prev, [fieldName]: response.data }));
                setValue(`employee.document.${fieldName}` as any, response.data, { shouldValidate: true });
                toast.success("File replaced");
            }
        } catch (err) { toast.error("Update failed"); }
        setUploading(null);
    };

    const onUpdateSubmit: SubmitHandler<UpdateStaffValues> = async (data) => {
        if (!activeEmployee) return;
        setIsActionLoading(true);
        try {
            const submission = { ...data };
            if (!submission.user.password) delete (submission.user as any).password;
            const response = await updateEmployeesAction(activeEmployee.user._id, submission) as any;
            console.log('response: ', response);
            if (response?.success) {
                toast.success("Employee profile updated successfully");
                setIsOpen(false);
            } else {
                toast.error(response?.message || "Check required fields");
            }
        } catch (error) {
            console.log('error: ', error);
            toast.error("An unexpected error occurred");
        }
        finally { setIsActionLoading(false); }
    }

    // Standard Field Wrapper for Red borders and clean error messaging
    const FieldWrapper = ({ label, error, children, required }: { label: string, error?: any, children: React.ReactNode, required?: boolean }) => (
        <div className="flex flex-col gap-1.5 w-full">
            <Label className={`text-[13px] font-bold ml-0.5 ${error ? "text-red-500" : "text-slate-700"}`}>
                {label} {required && <span className="text-red-500">*</span>}
            </Label>
            {children}
            {error && (
                <span className="text-[10px] font-bold text-red-500 flex items-center gap-1 mt-0.5 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {error.message || error}
                </span>
            )}
        </div>
    );

    if (!activeEmployee) return null;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl">
                <DialogHeader className="px-6 py-5 border-b bg-white">
                    <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">Update Employee Details</DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-4 md:px-6 py-6 flex-1 bg-slate-50/20">
                    <form id="update-employee-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-6 md:gap-8 pb-4">

                        {/* SECTION 1: Account */}
                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                1. User Account Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 px-1">
                                <FieldWrapper label="First Name" required error={errors.user?.firstName}>
                                    <Input {...register("user.firstName")} className={errors.user?.firstName ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="Last Name" required error={errors.user?.lastName}>
                                    <Input {...register("user.lastName")} className={errors.user?.lastName ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="Email" required error={errors.user?.email}>
                                    <Input {...register("user.email")} className={errors.user?.email ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="Phone" required error={errors.user?.phone}>
                                    <Input {...register("user.phone")} className={errors.user?.phone ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                            </div>
                        </div>

                        {/* SECTION 2: Employment */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                2. Employment Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 px-1">
                                <div className="md:col-span-2">
                                    <FieldWrapper label="Designation" required error={errors.employee?.designation}>
                                        <Input {...register("employee.designation")} className={errors.employee?.designation ? "border-red-500" : "border-slate-200"} />
                                    </FieldWrapper>
                                </div>
                                <FieldWrapper label="Joining Date" required error={errors.employee?.dateOfJoining}>
                                    <Input type="date" {...register("employee.dateOfJoining")} className={errors.employee?.dateOfJoining ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="Role Type" required error={errors.user?.userType}>
                                    <Controller control={control} name="user.userType" render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className={errors.user?.userType ? "border-red-500" : "border-slate-200"}><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="EMPLOYEE">Employee</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )} />
                                </FieldWrapper>
                            </div>
                        </div>

                        {/* SECTION 3: Bank */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                3. Bank Account Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 px-1">
                                <div className="md:col-span-2">
                                    <FieldWrapper label="Account Holder" error={errors.employee?.bankDetails?.account_holder_name}>
                                        <Input {...register("employee.bankDetails.account_holder_name")} className={errors.employee?.bankDetails?.account_holder_name ? "border-red-500" : "border-slate-200"} />
                                    </FieldWrapper>
                                </div>
                                <FieldWrapper label="Account Number" error={errors.employee?.bankDetails?.account_number}>
                                    <Input {...register("employee.bankDetails.account_number")} className={errors.employee?.bankDetails?.account_number ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="IFSC Code" error={errors.employee?.bankDetails?.ifsc}>
                                    <Input {...register("employee.bankDetails.ifsc")} className={errors.employee?.bankDetails?.ifsc ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                            </div>
                        </div>

                        {/* SECTION 4: Salary */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                4. Salary Structure
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-1">
                                <FieldWrapper label="Basic" error={errors.employee?.salary?.basic_salary}>
                                    <Input {...register("employee.salary.basic_salary")} className={errors.employee?.salary?.basic_salary ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="HRA" error={errors.employee?.salary?.hra}>
                                    <Input {...register("employee.salary.hra")} className={errors.employee?.salary?.hra ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                                <FieldWrapper label="DA" error={errors.employee?.salary?.da}>
                                    <Input {...register("employee.salary.da")} className={errors.employee?.salary?.da ? "border-red-500" : "border-slate-200"} />
                                </FieldWrapper>
                            </div>
                        </div>

                        {/* SECTION 5: Documents */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                                5. KYC Documents
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 px-1">
                                {Object.keys(documents).map((docKey) => {
                                    const currentUrl = documents[docKey];
                                    const hasError = (errors.employee?.document as any)?.[docKey];
                                    return (
                                        <div key={docKey} className={`flex flex-col gap-1.5 p-4 rounded-xl border bg-white shadow-sm transition-all ${hasError ? "border-red-500" : "border-slate-200 hover:border-blue-300"}`}>
                                            <Label className={`text-[11px] font-black uppercase tracking-tighter italic ${hasError ? "text-red-500" : "text-slate-400"}`}>
                                                {docKey.replace('_', ' ')}
                                            </Label>
                                            {currentUrl ? (
                                                <div className="flex flex-col gap-3 mt-1">
                                                    <div className="flex justify-between items-center bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                                                        <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-2"><Check className="h-3 w-3" /> Ready</span>
                                                        <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-black uppercase text-blue-600 hover:underline"><Eye className="h-3 w-3" /> View</a>
                                                    </div>
                                                    <label className="flex items-center justify-center gap-2 cursor-pointer border border-blue-100 bg-blue-50/30 hover:bg-blue-50 py-2 rounded-lg text-blue-600 text-[10px] font-black uppercase transition-all">
                                                        <RefreshCw className={`h-3 w-3 ${uploading === docKey ? 'animate-spin' : ''}`} />
                                                        {uploading === docKey ? 'Updating...' : 'Replace File'}
                                                        <input type="file" className="hidden" disabled={!!uploading} onChange={(e) => handleReupload(e, docKey)} />
                                                    </label>
                                                </div>
                                            ) : (
                                                <Input type="file" onChange={(e) => handleFileUpload(e, docKey)} className={`h-11 text-xs border-dashed ${hasError ? "border-red-500" : "border-slate-300"}`} />
                                            )}
                                            {hasError && <span className="text-[10px] font-bold text-red-500 mt-1">{hasError.message}</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* SECTION 6: Permissions */}
                        <div className="space-y-4 border-t pt-6">
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                                6. System Permissions
                            </h3>
                            <Controller
                                control={control}
                                name="user.permissions"
                                render={({ field }) => (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-1">
                                        {permissionsMap && typeof permissionsMap === 'object' && !Array.isArray(permissionsMap) ? (
                                            Object.entries(permissionsMap).map(([category, perms]) => (
                                                <div key={category} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-blue-200 transition-all">
                                                    <h4 className="font-bold text-[10px] uppercase tracking-widest text-slate-400 border-b pb-2 mb-3">{category}</h4>
                                                    <div className="flex flex-col gap-2">
                                                        {Array.isArray(perms) && perms.map(perm => (
                                                            <label key={perm} className="flex items-center gap-3 text-sm font-medium text-slate-600 cursor-pointer hover:text-blue-600 transition-colors">
                                                                <input
                                                                    type="checkbox"
                                                                    className="h-4 w-4 rounded accent-blue-600 shadow-sm"
                                                                    checked={field.value?.includes(perm)}
                                                                    onChange={(e) => {
                                                                        const current = Array.isArray(field.value) ? field.value : [];
                                                                        if (e.target.checked) field.onChange([...current, perm]);
                                                                        else field.onChange(current.filter((p: string) => p !== perm));
                                                                    }}
                                                                />
                                                                {perm}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-slate-400 text-xs italic p-4 text-center w-full">Configuring system permissions...</div>
                                        )}
                                    </div>
                                )}
                            />
                            {errors.user?.permissions && <span className="text-[10px] font-bold text-red-500 mt-2 block">{errors.user.permissions.message}</span>}
                        </div>
                    </form>
                </div>

                <DialogFooter className="px-6 py-4 border-t bg-white flex flex-col-reverse md:flex-row gap-2">
                    <Button
                        form="update-employee-form"
                        type="submit"
                        disabled={isActionLoading || !!uploading}
                        className="w-full md:min-w-[180px] bg-blue-600 hover:bg-blue-700 h-12 text-sm font-black uppercase tracking-widest rounded-xl shadow-lg transition-all active:scale-[0.98]"
                    >
                        {isActionLoading ? (
                            <div className="flex items-center gap-2"><Loader2 className="animate-spin h-5 w-5" /> <span>Saving...</span></div>
                        ) : (
                            <div className="flex items-center gap-2"><Save className="h-5 w-5" /> <span>Update Profile</span></div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}