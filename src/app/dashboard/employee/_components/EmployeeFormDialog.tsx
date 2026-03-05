"use client"

import React, { useState } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Eye, EyeOff, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

import { createEmployeeAction } from "@/action/EmployeeUserAction"
import { uploadFileSubmitAction, updateFileSubmitAction, deleteFileAction } from "@/action/UploadAction"
import { EmployeeSchema } from "@/validation/EmployeeFormSchema"
import { PermissionsData } from "@/types/EmployeeType"
import { ActionResponse } from "@/types/UniversalType"

type StaffFormValues = z.infer<typeof EmployeeSchema>

interface EmployeeFormDialogProps {
  onSuccess: () => void;
  permissionsMap: PermissionsData;
}

export default function EmployeeFormDialog({ onSuccess, permissionsMap }: EmployeeFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [uploading, setUploading] = useState<string | null>(null)
  
  const [documents, setDocuments] = useState<Record<string, string | null>>({
    pan_card: null,
    aadhar_card: null,
    passport: null,
    driving_licence: null,
    other_document: null,
  });

  const { register, handleSubmit, control, reset, setValue, formState: { errors, isSubmitting } } = useForm<StaffFormValues>({
    resolver: zodResolver(EmployeeSchema),
    defaultValues: {
      user: { firstName: "", lastName: "", email: "", phone: "", password: "", userType: "EMPLOYEE", permissions: [] },
      employee: {
        dateOfBirth: "", gender: "male", designation: "", dateOfJoining: "",
        bankDetails: { account_holder_name: "", account_number: "", ifsc: "", account_type: "Savings" },
        salary: { basic_salary: "", hra: "", da: "", special_allowance: "", ta: "", medical_allowance: "", epf: "", pt: "", tds: "" },
        document: { pan_card: "", aadhar_card: "", passport: "", driving_licence: "", other_document: "" }
      }
    }
  })

  // FILE HANDLERS
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof documents) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(fieldName as string);
    try {
      const response = await uploadFileSubmitAction(formData) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (resData?.success && resData?.data) {
        setDocuments((prev) => ({ ...prev, [fieldName]: resData.data }));
        setValue(`employee.document.${fieldName}` as any, resData.data, { shouldValidate: true });
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
    setUploading(null);
  };

  const handleReuploadFile = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof documents) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    if (documents[fieldName]) {
        formData.append("oldUrl", documents[fieldName]!);
    }

    setUploading(fieldName as string);
    try {
      const response = await updateFileSubmitAction(formData) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (resData?.success && resData?.data) {
        setDocuments((prev) => ({ ...prev, [fieldName]: resData.data }));
        setValue(`employee.document.${fieldName}` as any, resData.data, { shouldValidate: true });
        toast.success("File replaced successfully!");
      }
    } catch (err) {
      console.error("Reupload error:", err);
    } finally {
      setUploading(null);
      e.target.value = ""; 
    }
  };

  const handleDeleteFile = async (fieldName: keyof typeof documents) => {
    const fileUrl = documents[fieldName];
    if (!fileUrl) return;

    try {
      await deleteFileAction(fileUrl as any) as any;
      setDocuments((prev) => ({ ...prev, [fieldName]: null }));
      setValue(`employee.document.${fieldName}` as any, "", { shouldValidate: true });
      toast.success("File removed!");
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Failed to delete file.");
    }
  };

  const onSubmit: SubmitHandler<StaffFormValues> = async (data) => {
    try {
      data.employee.document = {
      ...data.employee.document,
      ...documents,
    };

    // console.log("Final Data:", data);
      const response = (await createEmployeeAction(data)) as ActionResponse;
      if (response?.success) {
        toast.success("Staff member added successfully!");
        setIsOpen(false);
        reset();
        onSuccess();
      } else {
        toast.error(response?.message || "Failed to add staff member.");
      }
    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred.");
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) { reset(); setShowPassword(false); }
    }}>
      <DialogTrigger asChild>
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
          <Plus className="h-4 w-4" /> Add Employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Add New Employee</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-4 flex-1">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
             {/* --- 0. PROFILE IMAGE --- */}
             <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">Profile Image</h3>
                  <div className="grid gap-2">
                    <Label>Upload Photo</Label>
                    <Input
                      type="file"
                      disabled
                      className="cursor-not-allowed bg-slate-50 text-slate-400"
                    />
                    <span className="text-xs text-slate-400 italic">Image upload logic will be added here once data structure is ready.</span>
                  </div>
                </div>

                {/* --- 1. USER DETAILS --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. User Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>First Name</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="First Name" {...register("user.firstName")} className={errors.user?.firstName ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.user?.firstName && <span className="text-[11px] font-medium text-red-500">{errors.user.firstName.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Last Name</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Last Name" {...register("user.lastName")} className={errors.user?.lastName ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.user?.lastName && <span className="text-[11px] font-medium text-red-500">{errors.user.lastName.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <div className="flex items-center gap-1">
                        <Label>Email</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Email Address" type="email" {...register("user.email")} className={errors.user?.email ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.user?.email && <span className="text-[11px] font-medium text-red-500">{errors.user.email.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Phone</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Phone Number" {...register("user.phone")} className={errors.user?.phone ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.user?.phone && <span className="text-[11px] font-medium text-red-500">{errors.user.phone.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Password</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <div className="relative">
                        <Input
                          placeholder="Create a Password"
                          type={showPassword ? "text" : "password"}
                          {...register("user.password")}
                          className={errors.user?.password ? "border-red-400 focus-visible:ring-red-400 pr-10" : "pr-10"}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.user?.password && <span className="text-[11px] font-medium text-red-500">{errors.user.password.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <Label>User Type</Label>
                      <Input
                        {...register("user.userType")}
                        readOnly
                        className="bg-slate-50 text-slate-500 font-medium cursor-not-allowed focus-visible:ring-0"
                      />
                    </div>
                  </div>
                </div>

                {/* --- 2. EMPLOYEE INFO --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Employment Info</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <div className="flex items-center gap-1">
                        <Label>Designation</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Designation / Role" {...register("employee.designation")} className={errors.employee?.designation ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.designation && <span className="text-[11px] font-medium text-red-500">{errors.employee.designation.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <div className="flex items-center gap-1">
                        <Label>Gender</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Controller
                        control={control}
                        name="employee.gender"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={errors.employee?.gender ? "border-red-400 focus-visible:ring-red-400" : ""}><SelectValue placeholder="Select Gender" /></SelectTrigger>
                            <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                          </Select>
                        )}
                      />
                      {errors.employee?.gender && <span className="text-[11px] font-medium text-red-500">{errors.employee.gender.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Date of Birth</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input type="date" {...register("employee.dateOfBirth")} className={errors.employee?.dateOfBirth ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.dateOfBirth && <span className="text-[11px] font-medium text-red-500">{errors.employee.dateOfBirth.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Date of Joining</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input type="date" {...register("employee.dateOfJoining")} className={errors.employee?.dateOfJoining ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.dateOfJoining && <span className="text-[11px] font-medium text-red-500">{errors.employee.dateOfJoining.message}</span>}
                    </div>
                  </div>
                </div>

                {/* --- 3. BANK DETAILS --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">3. Bank Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <div className="flex items-center gap-1">
                        <Label>Account Holder Name</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Account Holder Name" {...register("employee.bankDetails.account_holder_name")} className={errors.employee?.bankDetails?.account_holder_name ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.bankDetails?.account_holder_name && <span className="text-[11px] font-medium text-red-500">{errors.employee.bankDetails.account_holder_name.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <div className="flex items-center gap-1">
                        <Label>Account Number</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="Account Number" {...register("employee.bankDetails.account_number")} className={errors.employee?.bankDetails?.account_number ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.bankDetails?.account_number && <span className="text-[11px] font-medium text-red-500">{errors.employee.bankDetails.account_number.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>IFSC Code</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input placeholder="IFSC Code" {...register("employee.bankDetails.ifsc")} className={errors.employee?.bankDetails?.ifsc ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.bankDetails?.ifsc && <span className="text-[11px] font-medium text-red-500">{errors.employee.bankDetails.ifsc.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Account Type</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Controller
                        control={control}
                        name="employee.bankDetails.account_type"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={errors.employee?.bankDetails?.account_type ? "border-red-400 focus-visible:ring-red-400" : ""}><SelectValue placeholder="Select Type" /></SelectTrigger>
                            <SelectContent><SelectItem value="Savings">Savings</SelectItem><SelectItem value="Current">Current</SelectItem><SelectItem value="Salary">Salary</SelectItem></SelectContent>
                          </Select>
                        )}
                      />
                      {errors.employee?.bankDetails?.account_type && <span className="text-[11px] font-medium text-red-500">{errors.employee.bankDetails.account_type.message}</span>}
                    </div>
                  </div>
                </div>

                {/* --- 4. SALARY DETAILS --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">4. Salary Structure</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Basic Salary</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input type="number" placeholder="Basic Amount" {...register("employee.salary.basic_salary")} className={errors.employee?.salary?.basic_salary ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.salary?.basic_salary && <span className="text-[11px] font-medium text-red-500">{errors.employee.salary.basic_salary.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>House Rent Allowance</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input type="number" placeholder="HRA Amount" {...register("employee.salary.hra")} className={errors.employee?.salary?.hra ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.salary?.hra && <span className="text-[11px] font-medium text-red-500">{errors.employee.salary.hra.message}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Dear Allowance</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      <Input type="number" placeholder="DA Amount" {...register("employee.salary.da")} className={errors.employee?.salary?.da ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      {errors.employee?.salary?.da && <span className="text-[11px] font-medium text-red-500">{errors.employee.salary.da.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1"><Label>Special Allowance</Label><Input type="number" placeholder="Optional" {...register("employee.salary.special_allowance")} /></div>
                    <div className="flex flex-col gap-1"><Label>Travelling Allowance</Label><Input type="number" placeholder="Optional" {...register("employee.salary.ta")} /></div>
                    <div className="flex flex-col gap-1"><Label>Medical</Label><Input type="number" placeholder="Optional" {...register("employee.salary.medical_allowance")} /></div>
                    <div className="flex flex-col gap-1"><Label>Employee Provident Fund</Label><Input type="number" placeholder="Optional" {...register("employee.salary.epf")} /></div>
                    <div className="flex flex-col gap-1"><Label>Property Tax</Label><Input type="number" placeholder="Optional" {...register("employee.salary.pt")} /></div>
                    <div className="flex flex-col gap-1"><Label>Tax Deducted at Source</Label><Input type="text" placeholder="Optional" {...register("employee.salary.tds")} /></div>
                  </div>
                </div>

                {/* --- 5. DOCUMENTS --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">5. Documents</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>PAN Card</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      {!documents.pan_card && (
                        <Input type="file" onChange={(e) => handleFileUpload(e, "pan_card")} className={errors.employee?.document?.pan_card ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      )}
                      {uploading === "pan_card" && <p className="text-sm text-blue-500">Uploading...</p>}
                      {documents.pan_card && (
                        <div className="flex justify-between items-center bg-gray-100 p-2 rounded border border-green-500">
                          <a href={documents.pan_card} target="_blank" rel="noreferrer" className="text-blue-600 text-sm truncate">View File</a>
                          <label className="cursor-pointer text-blue-600 text-sm font-medium ml-2">Reupload<input type="file" className="hidden" onChange={(e) => handleReuploadFile(e, "pan_card")} /></label>
                          <button type="button" onClick={() => handleDeleteFile("pan_card")} className="text-red-500 font-bold ml-3 mr-1">✕</button>
                        </div>
                      )}
                      {errors.employee?.document?.pan_card && <span className="text-[11px] font-medium text-red-500">{errors.employee.document.pan_card.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <Label>Aadhar Card</Label>
                        <span className="text-red-500">*</span>
                      </div>
                      {!documents.aadhar_card && (
                        <Input type="file" onChange={(e) => handleFileUpload(e, "aadhar_card")} className={errors.employee?.document?.aadhar_card ? "border-red-400 focus-visible:ring-red-400" : ""} />
                      )}
                      {uploading === "aadhar_card" && <p className="text-sm text-blue-500">Uploading...</p>}
                      {documents.aadhar_card && (
                        <div className="flex justify-between items-center bg-gray-100 p-2 rounded border border-green-500">
                          <a href={documents.aadhar_card} target="_blank" rel="noreferrer" className="text-blue-600 text-sm truncate">View File</a>
                          <label className="cursor-pointer text-blue-600 text-sm font-medium ml-2">Reupload<input type="file" className="hidden" onChange={(e) => handleReuploadFile(e, "aadhar_card")} /></label>
                          <button type="button" onClick={() => handleDeleteFile("aadhar_card")} className="text-red-500 font-bold ml-3 mr-1">✕</button>
                        </div>
                      )}
                      {errors.employee?.document?.aadhar_card && <span className="text-[11px] font-medium text-red-500">{errors.employee.document.aadhar_card.message}</span>}
                    </div>

                    <div className="flex flex-col gap-1">
                      <Label>Passport</Label>
                      {!documents.passport && <Input type="file" onChange={(e) => handleFileUpload(e, "passport")} />}
                      {uploading === "passport" && <p className="text-sm text-blue-500">Uploading...</p>}
                      {documents.passport && (
                        <div className="flex justify-between items-center bg-gray-100 p-2 rounded">
                          <a href={documents.passport} target="_blank" rel="noreferrer" className="text-blue-600 text-sm truncate">View File</a>
                          <label className="cursor-pointer text-blue-600 text-sm font-medium ml-2">Reupload<input type="file" className="hidden" onChange={(e) => handleReuploadFile(e, "passport")} /></label>
                          <button type="button" onClick={() => handleDeleteFile("passport")} className="text-red-500 font-bold ml-3 mr-1">✕</button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <Label>Driving Licence</Label>
                      {!documents.driving_licence && <Input type="file" onChange={(e) => handleFileUpload(e, "driving_licence")} />}
                      {uploading === "driving_licence" && <p className="text-sm text-blue-500">Uploading...</p>}
                      {documents.driving_licence && (
                        <div className="flex justify-between items-center bg-gray-100 p-2 rounded">
                          <a href={documents.driving_licence} target="_blank" rel="noreferrer" className="text-blue-600 text-sm truncate">View File</a>
                          <label className="cursor-pointer text-blue-600 text-sm font-medium ml-2">Reupload<input type="file" className="hidden" onChange={(e) => handleReuploadFile(e, "driving_licence")} /></label>
                          <button type="button" onClick={() => handleDeleteFile("driving_licence")} className="text-red-500 font-bold ml-3 mr-1">✕</button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <Label>Other Document</Label>
                      {!documents.other_document && <Input type="file" onChange={(e) => handleFileUpload(e, "other_document")} />}
                      {uploading === "other_document" && <p className="text-sm text-blue-500">Uploading...</p>}
                      {documents.other_document && (
                        <div className="flex justify-between items-center bg-gray-100 p-2 rounded">
                          <a href={documents.other_document} target="_blank" rel="noreferrer" className="text-blue-600 text-sm truncate">View File</a>
                          <label className="cursor-pointer text-blue-600 text-sm font-medium ml-2">Reupload<input type="file" className="hidden" onChange={(e) => handleReuploadFile(e, "other_document")} /></label>
                          <button type="button" onClick={() => handleDeleteFile("other_document")} className="text-red-500 font-bold ml-3 mr-1">✕</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* --- 6. PERMISSIONS --- */}
                <div className="space-y-4 border-t pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md m-0">
                      6. System Permissions
                    </h3>
                    <span className="text-red-500 text-lg">*</span>
                    {errors.user?.permissions && <span className="text-red-500 text-xs normal-case ml-2 w-full md:w-auto">{errors.user.permissions.message || "(Select at least one)"}</span>}
                  </div>

                  <Controller
                    control={control}
                    name="user.permissions"
                    render={({ field }) => (
                      <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 rounded-md transition-colors ${errors.user?.permissions ? "border border-red-300 p-2 bg-red-50/20" : ""}`}>
                        {Object.entries(permissionsMap).map(([category, perms]) => (
                          <div key={category} className="space-y-3 border border-slate-200 rounded-lg p-4 bg-slate-50/30">
                            <h4 className="font-semibold text-slate-800 capitalize mb-1 border-b border-slate-200 pb-2">
                              {category} Management
                            </h4>
                            <div className="flex flex-col gap-2.5">
                              {perms.map(perm => {
                                const isChecked = field.value.includes(perm);
                                return (
                                  <label key={perm} className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer group">
                                    <input
                                      type="checkbox"
                                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
                                      checked={isChecked}
                                      onChange={(e) => {
                                        if (e.target.checked) field.onChange([...field.value, perm]);
                                        else field.onChange(field.value.filter((p: string) => p !== perm));
                                      }}
                                    />
                                    <span className="group-hover:text-slate-900 transition-colors">{perm}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  />
                </div>

            <Button type="submit" disabled={isSubmitting} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 h-12 text-md">
              {isSubmitting ? "Creating Profile..." : "Save Employee Profile"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}