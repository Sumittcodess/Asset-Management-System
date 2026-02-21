"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast, Toaster } from "sonner"

import {
  Search, Plus, Phone,
  Briefcase, Calendar as CalendarIcon, Filter, Eye, EyeOff, ChevronLeft, ChevronRight, User, CreditCard, FileText, Banknote, ShieldCheck
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getAccessCookie } from "@/utils/login-cookies";

// Import all actions from the file created above
import { fetchPermissionsAction } from "@/action/fetchPermission.action";
import { fetchEmployeesAction } from "@/action/fetchEmployee.action";
import { createEmployeeAction } from "@/action/employee.action"
import { uploadFileSubmitAction } from "@/action/uploadDocument.action"

// ==========================================
// TYPES & SCHEMAS
// ==========================================

type FetchedEmployeeItem = {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    userType: string;
    permissions: string[];
    createdAt: string;
  };
  employee: {
    _id: string;
    designation: string;
    dateOfJoining: string;
    dateOfBirth: string;
    gender: string;
    image?: string;
    bankDetails?: {
      account_holder_name: string;
      account_number: string;
      ifsc: string;
      account_type: string;
    };
    salary?: {
      basic_salary: string;
      hra: string;
      da: string;
      special_allowance: string;
      ta: string;
      medical_allowance: string;
      epf: string;
      pt: string;
      tds: string;
    };
    document?: {
      pan_card: string;
      aadhar_card: string;
      passport: string;
      driving_licence: string;
      other_document: string;
    };
  };
}

type MetaData = {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

type PermissionsData = Record<string, string[]>;

interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}

const staffSchema = z.object({
  user: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().min(10, "Phone number is too short"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    userType: z.string().default("EMPLOYEE"),
    permissions: z.array(z.string()).min(1, "At least one permission is required"), // Mandatory
  }),
  employee: z.object({
    image: z.string().optional(),
    dateOfBirth: z.string().min(1, "Required"), // Mandatory
    gender: z.string().min(1, "Required"),      // Mandatory
    designation: z.string().min(1, "Required"), // Mandatory
    dateOfJoining: z.string().min(1, "Required"),
    bankDetails: z.object({
      account_holder_name: z.string().min(1, "Required"), // Mandatory
      account_number: z.string().min(1, "Required"),      // Mandatory
      ifsc: z.string().min(1, "Required").max(11, "IFSC code must be 11 characters"),                // Mandatory
      account_type: z.string().min(1, "Required")         // Mandatory
    }),
    salary: z.object({
      basic_salary: z.string().min(1, "Required"), // Mandatory
      hra: z.string().min(1, "Required"),          // Mandatory
      da: z.string().min(1, "Required"),           // Mandatory
      special_allowance: z.string().optional(),
      ta: z.string().optional(),
      medical_allowance: z.string().optional(),
      epf: z.string().optional(),
      pt: z.string().optional(),
      tds: z.string().optional()
    }),
    document: z.object({
      pan_card: z.string().min(1, "Required"),    // Mandatory
      aadhar_card: z.string().min(1, "Required"), // Mandatory
      passport: z.string().optional(),
      driving_licence: z.string().optional(),
      other_document: z.string().optional()
    }),
  }),
})

type StaffFormValues = z.infer<typeof staffSchema>

export default function EmployeePage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [employeeList, setEmployeeList] = useState<FetchedEmployeeItem[]>([])
  const [permissionsMap, setPermissionsMap] = useState<PermissionsData>({})
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [filterType, setFilterType] = useState<string>("all")

  const [isAddDialogOpen, setIsAddDialogOpen] = useState<boolean>(false)
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const [isViewDialogOpen, setIsViewDialogOpen] = useState<boolean>(false)
  const [selectedEmployee, setSelectedEmployee] = useState<FetchedEmployeeItem | null>(null)

  // ==========================================
  // FETCH DATA
  // ==========================================
  const fetchEmployees = async (currentPage: number) => {
    try {
      setIsLoading(true);
      const response = (await fetchEmployeesAction(currentPage, limit))

      if (response?.success && response?.data?.items) {
        setEmployeeList(response.data.items);
        setMeta(response.data.meta);
      } else {
        toast.error(response?.message || "Failed to load records.");
      }
    } catch (error: unknown) {
      console.error("Failed to fetch employees:", error);
      toast.error("Could not load employee data.");
    } finally {
      setIsLoading(false);
    }

    useEffect(() => {
        fetchEmployees(page);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, limit])

    // ==========================================
    // FORM SETUP
    // ==========================================
    const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<StaffFormValues>({
        resolver: zodResolver(staffSchema),
        defaultValues: {
            user: { firstName: "", lastName: "", email: "", phone: "", password: "", userType: "EMPLOYEE", permissions: ["all"] },
            employee: {
                image: "", // <-- Added image default value
                dateOfBirth: "", gender: "male", designation: "", dateOfJoining: "",
                bankDetails: { account_holder_name: "", account_number: "", ifsc: "", account_type: "Savings" },
                salary: { basic_salary: "", hra: "", da: "", special_allowance: "", ta: "", medical_allowance: "", epf: "", pt: "", tds: "" },
                document: {  aadhar_card: "", passport: "", driving_licence: "", other_document: "" }
            }
        }
    })

    const [documents, setDocuments] = useState<Record<string, string | null>>({
      pan_card: null,
      aadhar_card: null,
      passport: null,
      driving_licence: null,
      other_document: null,
    });

    const [uploading, setUploading] = useState<string | null>(null);

    const handleFileUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
        fieldName: string
      ) => {
        console.log("File change triggered");

        const file = e.target.files?.[0];
        console.log("Selected file:", file);

        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        setUploading(fieldName);

        try {
          const response = await uploadFileSubmitAction(formData);

          console.log("Upload response:", response);

          if (response?.success) {
            setDocuments((prev) => ({
              ...prev,
              [fieldName]: response.data,
            }));

            setValue(`employee.document.${fieldName}`, response.data);
          }
        } catch (err) {
          console.error("Upload error:", err);
        }

        setUploading(null);
      };
    const handleDeleteFile = async (fieldName: keyof typeof documents) => {
    try {
      await fetch("https://res.cloudinary.com/dmtckm2ar/image/upload/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: documents[fieldName] }),
      });

      setDocuments((prev) => ({
        ...prev,
        [fieldName]: null,
      }));

      setValue(`employee.document.${fieldName}`, "");
    } catch (err) {
      console.error(err);
    }
  };

    const onSubmit: SubmitHandler<StaffFormValues> = async (data) => {
        try {
            const response = (await createEmployeeAction(data)) as ActionResponse;
            if (response?.success) {
                toast.success("Staff member added successfully!");
                setIsAddDialogOpen(false);
                reset();
                if (page === 1) {
                    fetchEmployees(1);
                } else {
                    setPage(1);
                }
            } else {
                toast.error(response?.message || "Failed to add staff member.");
            }
        } catch (error: unknown) {
            const errMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
            toast.error(errMessage);
        }
  }

  const fetchPermissions = async () => {
    try {
      const response = (await fetchPermissionsAction());
      if (response?.success && response?.data) {
        setPermissionsMap(response.data);
      }
    } catch (error: unknown) {
      console.error("Failed to fetch permissions:", error);
    }
  }

  useEffect(() => {
    fetchEmployees(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit])

  useEffect(() => {
    fetchPermissions();
  }, [])

  // ==========================================
  // FORM SETUP
  // ==========================================
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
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

  const onSubmit: SubmitHandler<StaffFormValues> = async (data) => {
    try {
      const response = (await createEmployeeAction(data)) as ActionResponse;
      if (response?.success) {
        toast.success("Staff member added successfully!");
        setIsAddDialogOpen(false);
        reset();
        if (page === 1) {
          fetchEmployees(1);
        } else {
          setPage(1);
        }
      } else {
        toast.error(response?.message || "Failed to add staff member.");
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error(errMessage);
    }
  }

  // ==========================================
  // UTILS & FILTERS
  // ==========================================
  const handleViewEmployee = (employee: FetchedEmployeeItem) => {
    setSelectedEmployee(employee);
    setIsViewDialogOpen(true);
  }

  const handleNextPage = () => {
    if (meta && page < meta.totalPages) setPage(prev => prev + 1);
  }

  const handlePrevPage = () => {
    if (page > 1) setPage(prev => prev - 1);
  }

  const filteredEmployees = employeeList.filter((item) => {
    const fullName = `${item.user.firstName} ${item.user.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || item.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || item.user.userType === filterType;
    return matchesSearch && matchesType;
  })

  const getInitials = (first?: string, last?: string) => `${first?.charAt(0) || ""}${last?.charAt(0) || ""}`.toUpperCase();
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  const DetailRow = ({ label, value }: { label: string, value?: string }) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-slate-500 font-medium">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
    </div>
  )

  return (
    <div className="space-y-6 px-5 pb-10">
      <Toaster position="top-center" richColors />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage employee records and administrative access.</p>
        </div>

        {/* ADD STAFF DIALOG */}
        {/* NOTE: Updated onOpenChange to clear errors when the dialog is closed */}
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            reset(); // Clears form inputs and ALL validation errors when closed
            setShowPassword(false);
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
              <Plus className="h-4 w-4" /> Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col p-0">
            <DialogHeader className="px-6 py-4 border-b">
              <DialogTitle>Add New Employee</DialogTitle>
            </DialogHeader>

            <div className="overflow-y-auto px-6 py-4 flex-1">
              <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="grid gap-8 pb-4">

                {/* --- 0. PROFILE IMAGE --- */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">Profile Image</h3>
                  <div className="grid gap-2">
                    <Label>Upload Photo</Label>
                    <Input type="file" className="cursor-not-allowed bg-slate-50 text-slate-400" />
                    <span className="text-xs text-slate-400 italic">Image upload logic will be added here once data structure is ready.</span>
                  </div>
                </div>

                {/* --- 1. USER DETAILS --- */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. User Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>First Name</Label>
                      <Input placeholder="First Name" {...register("user.firstName")} className={errors.user?.firstName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>
                    <div className="grid gap-2">
                      <div className="flex items-center gap-1">
                        <Label>Last Name</Label>
                        <span className="text-red-500">*</span>
                      </div>
                    <Input placeholder="Last Name" {...register("user.lastName")} className={errors.user?.lastName ? "border-red-500 focus-visible:ring-red-500" : ""} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Email *</Label>
                    <Input placeholder="Email Address" type="email" {...register("user.email")} className={errors.user?.email ? "border-red-500 focus-visible:ring-red-500" : ""} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone *</Label>
                    <Input placeholder="Phone Number" {...register("user.phone")} className={errors.user?.phone ? "border-red-500 focus-visible:ring-red-500" : ""} />
                  </div>

                  {/* TOGGLEABLE PASSWORD FIELD */}
                  <div className="grid gap-2">
                    <Label>Password *</Label>
                    <div className="relative">
                      <Input
                        placeholder="Create a Password"
                        type={showPassword ? "text" : "password"}
                        {...register("user.password")}
                        className={errors.user?.password ? "border-red-500 focus-visible:ring-red-500 pr-10" : "pr-10"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* LOCKED USER TYPE FIELD */}
                  <div className="grid gap-2">
                    <Label>User Type</Label>
                    <Input
                      {...register("user.userType")}
                      readOnly
                      className="bg-slate-50 text-slate-500 font-medium cursor-not-allowed focus-visible:ring-0"
                    />
                  </div>
                </div>
            </div>

                {/* ADD STAFF DIALOG */}
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
                            <Plus className="h-4 w-4" /> Add Employee
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col p-0"  onPointerDownOutside={(e) => e.preventDefault()}
                        onInteractOutside={(e) => e.preventDefault()}
                        onEscapeKeyDown={(e) => e.preventDefault()}>
                        <DialogHeader className="px-6 py-4 border-b">
                            <DialogTitle>Add New Employee</DialogTitle>
                        </DialogHeader>

                        <div className="overflow-y-auto px-6 py-4 flex-1">
                            <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="grid gap-8 pb-4">
                                
                                {/* --- 0. PROFILE IMAGE (TODO) --- */}
                                {/* TODO: Image data coming soon, leaving blank/disabled for now as requested */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">Profile Image</h3>
                                    <div className="grid gap-2">
                                        <Label>Upload Photo</Label>
                                        <Input 
                                            type="file" 
                                            className="cursor-not-allowed bg-slate-50 text-slate-400" 
                                        />
                                        <span className="text-xs text-slate-400 italic">Image upload logic will be added here once data structure is ready.</span>
                                    </div>
                                </div>

                                {/* --- 1. USER DETAILS --- */}
                                <div className="space-y-4 border-t pt-4">
                                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. User Details</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                          <div className="flex items-center gap-1"><Label>First Name</Label>
                                          <span className="text-red-500">*</span>
                                          </div>
                                          <Input placeholder="First Name" {...register("user.firstName")} className={errors.user?.firstName ? "border-red-500" : ""} /></div>
                                        <div className="grid gap-2"><Label>Last Name *</Label><Input placeholder="Last Name" {...register("user.lastName")} className={errors.user?.lastName ? "border-red-500" : ""} /></div>
                                        <div className="grid gap-2"><Label>Email *</Label><Input placeholder="Email Address" type="email" {...register("user.email")} className={errors.user?.email ? "border-red-500" : ""} /></div>
                                        <div className="grid gap-2"><Label>Phone *</Label><Input placeholder="Phone Number" {...register("user.phone")} className={errors.user?.phone ? "border-red-500" : ""} /></div>
                                        
                                        {/* TOGGLEABLE PASSWORD FIELD */}
                                        <div className="grid gap-2">
                                            <Label>Password *</Label>
                                            <div className="relative">
                                                <Input
                                                    placeholder="Create a Password"
                                                    type={showPassword ? "text" : "password"}
                                                    {...register("user.password")}
                                                    className={errors.user?.password ? "border-red-500 pr-10" : "pr-10"}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                                >
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* LOCKED USER TYPE FIELD - Keeping it EMPLOYEE only as requested */}
                                        <div className="grid gap-2">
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
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2"><Label>Designation *</Label><Input placeholder="Designation / Role" {...register("employee.designation")} className={errors.employee?.designation ? "border-red-500" : ""} /></div>
                                        <div className="grid gap-2">
                                            <Label>Gender *</Label>
                                            <Controller
                                                control={control}
                                                name="employee.gender"
                                                render={({ field }) => (
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <SelectTrigger className={errors.employee?.gender ? "border-red-500" : ""}><SelectValue placeholder="Select Gender" /></SelectTrigger>
                                                        <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                                                    </Select>
                                                )}
                                            />
                                        </div>
                                        <div className="grid gap-2"><Label>Date of Birth *</Label><Input type="date" {...register("employee.dateOfBirth")} className={errors.employee?.dateOfBirth ? "border-red-500" : ""} /></div>
                                        <div className="grid gap-2"><Label>Date of Joining *</Label><Input type="date" {...register("employee.dateOfJoining")} className={errors.employee?.dateOfJoining ? "border-red-500" : ""} /></div>
                                    </div>
                                </div>

                                {/* --- 3. BANK DETAILS --- */}
                                <div className="space-y-4 border-t pt-4">
                                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">3. Bank Details</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2"><Label>Account Holder Name</Label><Input placeholder="Account Holder Name" {...register("employee.bankDetails.account_holder_name")} /></div>
                                        <div className="grid gap-2"><Label>Account Number</Label><Input placeholder="Account Number" {...register("employee.bankDetails.account_number")} /></div>
                                        <div className="grid gap-2"><Label>IFSC Code</Label><Input placeholder="IFSC Code" {...register("employee.bankDetails.ifsc")} /></div>
                                        <div className="grid gap-2">
                                            <Label>Account Type</Label>
                                            <Controller
                                                control={control}
                                                name="employee.bankDetails.account_type"
                                                render={({ field }) => (
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                                                        <SelectContent><SelectItem value="Savings">Savings</SelectItem><SelectItem value="Current">Current</SelectItem><SelectItem value="Salary">Salary</SelectItem></SelectContent>
                                                    </Select>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* --- 4. SALARY DETAILS --- */}
                                <div className="space-y-4 border-t pt-4">
                                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">4. Salary Structure</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="grid gap-2"><Label>Basic Salary</Label><Input type="number" placeholder="Basic Amount" {...register("employee.salary.basic_salary")} /></div>
                                        <div className="grid gap-2"><Label>House Rent Allowance  </Label><Input type="number" placeholder="HRA Amount" {...register("employee.salary.hra")} /></div>
                                        <div className="grid gap-2"><Label>Dear Allowance</Label><Input type="number" placeholder="DA Amount" {...register("employee.salary.da")} /></div>
                                        <div className="grid gap-2"><Label>Special Allowance</Label><Input type="number" placeholder="Special Allowance" {...register("employee.salary.special_allowance")} /></div>
                                        <div className="grid gap-2"><Label>Travelling Allowance</Label><Input type="number" placeholder="TA Amount" {...register("employee.salary.ta")} /></div>
                                        <div className="grid gap-2"><Label>Medical</Label><Input type="number" placeholder="Medical Allowance" {...register("employee.salary.medical_allowance")} /></div>
                                        <div className="grid gap-2"><Label>Employee Provident Found</Label><Input type="number" placeholder="EPF Deduction" {...register("employee.salary.epf")} /></div>
                                        <div className="grid gap-2"><Label>Property Tax</Label><Input type="number" placeholder="PT Deduction" {...register("employee.salary.pt")} /></div>
                                        <div className="grid gap-2"><Label>Tax Deducted at Source</Label><Input type="text" placeholder="TDS Detail" {...register("employee.salary.tds")} /></div>
                                    </div>
                                </div>

                                {/* --- 5. DOCUMENTS --- */}
                                <div className="space-y-4 border-t pt-4">
                                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">5. Documents</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label>PAN Card</Label>

                                            {!documents.pan_card && (
                                              <Input
                                                type="file"
                                                 onChange={(e) => handleFileUpload(e, "pan_card")}
                                                placeholder="PAN Card"
                                              />
                                            )}

                                            {uploading === "pan_card" && (
                                              <p className="text-sm text-blue-500">Uploading...</p>
                                            )}

                                            {documents.pan_card && (
                                              <div className="flex justify-between items-center bg-gray-100 p-2 rounded">
                                                <a
                                                  href={documents.pan_card}
                                                  target="_blank"
                                                  className="text-blue-600 text-sm truncate"
                                                >
                                                  View File
                                                </a>

                                                <button
                                                  type="button"
                                                  onClick={() => handleDeleteFile("pan_card")}
                                                  className="text-red-500 font-bold"
                                                >
                                                  ✕
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        <div className="grid gap-2"><Label>Aadhar Card</Label><Input  type="file"  placeholder="Aadhar Number" {...register("employee.document.aadhar_card")} /></div>
                                        <div className="grid gap-2"><Label>Passport</Label><Input  type="file"  placeholder="Passport Number" {...register("employee.document.passport")} /></div>
                                        <div className="grid gap-2"><Label>Driving Licence</Label><Input  type="file"  placeholder="DL Number" {...register("employee.document.driving_licence")} /></div>
                                        <div className="grid gap-2 col-span-2"><Label>Other Document</Label><Input  type="file"  placeholder="Any other document info" {...register("employee.document.other_document")} /></div>
                                    </div>
                                </div>

                                <Button type="submit" disabled={isSubmitting} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 h-12 text-md">
                                    {isSubmitting ? "Creating Profile..." : "Save Employee Profile"}
                                </Button>
                            </form>
                        </div>
                    </DialogContent>
                </Dialog>
            {/* --- 2. EMPLOYEE INFO --- */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Employment Info</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Designation *</Label>
                  <Input placeholder="Designation / Role" {...register("employee.designation")} className={errors.employee?.designation ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>Gender *</Label>
                  <Controller
                    control={control}
                    name="employee.gender"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className={errors.employee?.gender ? "border-red-500 focus-visible:ring-red-500" : ""}><SelectValue placeholder="Select Gender" /></SelectTrigger>
                        <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Date of Birth *</Label>
                  <Input type="date" {...register("employee.dateOfBirth")} className={errors.employee?.dateOfBirth ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>Date of Joining *</Label>
                  <Input type="date" {...register("employee.dateOfJoining")} className={errors.employee?.dateOfJoining ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
              </div>
            </div>

            {/* --- 3. BANK DETAILS --- */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">3. Bank Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Account Holder Name *</Label>
                  <Input placeholder="Account Holder Name" {...register("employee.bankDetails.account_holder_name")} className={errors.employee?.bankDetails?.account_holder_name ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>Account Number *</Label>
                  <Input placeholder="Account Number" {...register("employee.bankDetails.account_number")} className={errors.employee?.bankDetails?.account_number ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>IFSC Code *</Label>
                  <Input placeholder="IFSC Code" {...register("employee.bankDetails.ifsc")} className={errors.employee?.bankDetails?.ifsc ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>Account Type *</Label>
                  <Controller
                    control={control}
                    name="employee.bankDetails.account_type"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className={errors.employee?.bankDetails?.account_type ? "border-red-500 focus-visible:ring-red-500" : ""}><SelectValue placeholder="Select Type" /></SelectTrigger>
                        <SelectContent><SelectItem value="Savings">Savings</SelectItem><SelectItem value="Current">Current</SelectItem><SelectItem value="Salary">Salary</SelectItem></SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* --- 4. SALARY DETAILS --- */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">4. Salary Structure</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label>Basic Salary *</Label>
                  <Input type="number" placeholder="Basic Amount" {...register("employee.salary.basic_salary")} className={errors.employee?.salary?.basic_salary ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>HRA *</Label>
                  <Input type="number" placeholder="HRA Amount" {...register("employee.salary.hra")} className={errors.employee?.salary?.hra ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>DA *</Label>
                  <Input type="number" placeholder="DA Amount" {...register("employee.salary.da")} className={errors.employee?.salary?.da ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                {/* Optional Fields Below */}
                <div className="grid gap-2"><Label>Special Allowance</Label><Input type="number" placeholder="Optional" {...register("employee.salary.special_allowance")} /></div>
                <div className="grid gap-2"><Label>TA</Label><Input type="number" placeholder="Optional" {...register("employee.salary.ta")} /></div>
                <div className="grid gap-2"><Label>Medical</Label><Input type="number" placeholder="Optional" {...register("employee.salary.medical_allowance")} /></div>
                <div className="grid gap-2"><Label>EPF</Label><Input type="number" placeholder="Optional" {...register("employee.salary.epf")} /></div>
                <div className="grid gap-2"><Label>PT</Label><Input type="number" placeholder="Optional" {...register("employee.salary.pt")} /></div>
                <div className="grid gap-2"><Label>TDS</Label><Input type="text" placeholder="Optional" {...register("employee.salary.tds")} /></div>
              </div>
            </div>

            {/* --- 5. DOCUMENTS --- */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">5. Documents</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>PAN Card *</Label>
                  <Input placeholder="PAN Number" {...register("employee.document.pan_card")} className={errors.employee?.document?.pan_card ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>
                <div className="grid gap-2">
                  <Label>Aadhar Card *</Label>
                  <Input placeholder="Aadhar Number" {...register("employee.document.aadhar_card")} className={errors.employee?.document?.aadhar_card ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                {/* Optional Fields Below */}
                <div className="grid gap-2"><Label>Passport</Label><Input placeholder="Optional" {...register("employee.document.passport")} /></div>
                <div className="grid gap-2"><Label>Driving Licence</Label><Input placeholder="Optional" {...register("employee.document.driving_licence")} /></div>
                <div className="grid gap-2 col-span-2"><Label>Other Document</Label><Input placeholder="Optional" {...register("employee.document.other_document")} /></div>
              </div>
            </div>

            {/* --- 6. PERMISSIONS --- */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">
                6. System Permissions *
                {errors.user?.permissions && <span className="text-red-500 text-xs normal-case ml-2">(Select at least one)</span>}
              </h3>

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
                                    if (e.target.checked) {
                                      field.onChange([...field.value, perm]);
                                    } else {
                                      field.onChange(field.value.filter((p: string) => p !== perm));
                                    }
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
        </Dialog >
      </div >

    {/* VIEW EMPLOYEE DIALOG (READ ONLY) */ }
    < Dialog open = { isViewDialogOpen } onOpenChange = { setIsViewDialogOpen } >
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white">
        {selectedEmployee && (
          <>
            <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
              {selectedEmployee.employee.image ? (
                <img
                  src={selectedEmployee.employee.image}
                  alt={`${selectedEmployee.user.firstName} profile`}
                  className="h-14 w-14 rounded-full object-cover shadow-inner border border-slate-200"
                />
              ) : (
                <div className="h-14 w-14 shrink-0 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-bold text-xl shadow-inner">
                  {getInitials(selectedEmployee.user.firstName, selectedEmployee.user.lastName)}
                </div>
              )}

              <div className="flex flex-col">
                <DialogTitle className="text-xl text-slate-900">
                  {selectedEmployee.user.firstName} {selectedEmployee.user.lastName}
                </DialogTitle>
                <span className="text-sm font-medium text-slate-500 mt-0.5">{selectedEmployee.employee.designation}</span>
              </div>
              <div className="ml-auto pr-6">
                <Badge variant="outline" className={`px-3 py-1 ${selectedEmployee.user.userType === "ADMIN" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"}`}>
                  {selectedEmployee.user.userType}
                </Badge>
              </div>
            </DialogHeader>

            <div className="overflow-y-auto px-6 py-6 flex-1 space-y-8">
              {/* Contact Info */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                  <User className="h-4 w-4 text-blue-600" /> Personal & Contact
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
                  <DetailRow label="Email Address" value={selectedEmployee.user.email} />
                  <DetailRow label="Phone Number" value={selectedEmployee.user.phone} />
                  <DetailRow label="Gender" value={<span className="capitalize">{selectedEmployee.employee.gender}</span> as any} />
                  <DetailRow label="Date of Birth" value={formatDate(selectedEmployee.employee.dateOfBirth)} />
                  <DetailRow label="Date of Joining" value={formatDate(selectedEmployee.employee.dateOfJoining)} />
                </div>
              </div>

              {/* Bank Details */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                  <Banknote className="h-4 w-4 text-blue-600" /> Bank Information
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
                  <DetailRow label="Account Name" value={selectedEmployee.employee.bankDetails?.account_holder_name} />
                  <DetailRow label="Account No." value={selectedEmployee.employee.bankDetails?.account_number} />
                  <DetailRow label="IFSC Code" value={selectedEmployee.employee.bankDetails?.ifsc} />
                  <DetailRow label="Account Type" value={selectedEmployee.employee.bankDetails?.account_type} />
                </div>
              </div>

              {/* Salary Details */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                  <CreditCard className="h-4 w-4 text-blue-600" /> Salary Breakdown (SAR)
                </h3>
                <div className="grid grid-cols-3 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <DetailRow label="Basic Salary" value={selectedEmployee.employee.salary?.basic_salary} />
                  <DetailRow label="HRA" value={selectedEmployee.employee.salary?.hra} />
                  <DetailRow label="DA" value={selectedEmployee.employee.salary?.da} />
                  <DetailRow label="Special Allowance" value={selectedEmployee.employee.salary?.special_allowance} />
                  <DetailRow label="TA" value={selectedEmployee.employee.salary?.ta} />
                  <DetailRow label="Medical" value={selectedEmployee.employee.salary?.medical_allowance} />
                  <DetailRow label="EPF" value={selectedEmployee.employee.salary?.epf} />
                  <DetailRow label="PT" value={selectedEmployee.employee.salary?.pt} />
                  <DetailRow label="TDS" value={selectedEmployee.employee.salary?.tds} />
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                  <FileText className="h-4 w-4 text-blue-600" /> Identity Documents
                </h3>
                <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                  <DetailRow label="PAN Card" value={selectedEmployee.employee.document?.pan_card} />
                  <DetailRow label="Aadhar Card" value={selectedEmployee.employee.document?.aadhar_card} />
                  <DetailRow label="Passport" value={selectedEmployee.employee.document?.passport} />
                  <DetailRow label="Driving Licence" value={selectedEmployee.employee.document?.driving_licence} />
                </div>
              </div>

              {/* Permissions Display */}
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                  <ShieldCheck className="h-4 w-4 text-blue-600" /> Assigned Permissions
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedEmployee.user.permissions && selectedEmployee.user.permissions.length > 0 ? (
                    selectedEmployee.user.permissions.map(perm => (
                      <Badge key={perm} variant="secondary" className="bg-slate-100 text-slate-600 font-medium font-mono text-xs">
                        {perm}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400 italic">No permissions assigned.</span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
      </Dialog >

    {/* FILTER BAR */ }
    < div className = "flex flex-col md:flex-row xl:flex-row justify-between items-start xl:items-center gap-5 bg-white p-4 border border-slate-200 rounded-xl shadow-sm" >
        <div className="flex p-1 bg-slate-100 border border-slate-200 rounded-lg w-full md:w-auto">
          {[{ id: "all", label: "All Staff" }, { id: "ADMIN", label: "Admins" }, { id: "EMPLOYEE", label: "Employees" }].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${filterType === tab.id ? "bg-white text-slate-900 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="relative flex-grow md:flex-grow-0 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500" />
          </div>
        </div>
      </div >

    {/* EMPLOYEES TABLE */ }
    < div className = "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col" >
      <div className="overflow-x-auto">
        <Table className="min-w-[950px]">
          <TableHeader className="bg-slate-50 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Employee ID & Name</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Designation</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Contact Info</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Salary</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Role Type</TableHead>
              <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading employees...</TableCell>
              </TableRow>
            ) : filteredEmployees.length > 0 ? (
              filteredEmployees.map((item) => (
                <TableRow key={item.user._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">

                  {/* Employee ID & Name */}
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      {item.employee.image ? (
                        <img src={item.employee.image} alt="avatar" className="h-10 w-10 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}

                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 text-[14px]">#{item.user._id.slice(-5).toUpperCase()}</span>
                        <span className="text-[13px] text-slate-500 mt-0.5">{item.user.firstName} {item.user.lastName}</span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4 align-top pt-5">
                    <div className="flex flex-col">
                      <span className="text-[13px] text-slate-600 mt-0.5">{item.employee.designation}</span>
                    </div>
                  </TableCell>

                  {/* Contact Info (Avatar layout) */}
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                        {getInitials(item.user.firstName, item.user.lastName)}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-medium text-slate-900 text-[14px] truncate">{item.user.email}</span>
                        <span className="text-[13px] text-slate-500 mt-0.5">{item.user.phone}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Salary */}
                  <TableCell className="py-4 align-top pt-5">
                    <span className="font-semibold text-slate-700 text-[14px]">
                      SAR {Number(item.employee.salary?.basic_salary || 0).toLocaleString()}
                    </span>
                  </TableCell>

                  {/* Role Type */}
                  <TableCell className="py-4 align-top pt-5">
                    <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent ${item.user.userType === "ADMIN" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${item.user.userType === "ADMIN" ? "bg-blue-500" : "bg-emerald-500"}`} />
                      <span className="capitalize">{item.user.userType.toLowerCase()}</span>
                    </Badge>
                  </TableCell>

                  {/* Action: Open View Dialog */}
                  <TableCell className="py-4 text-right align-top pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewEmployee(item)}
                      className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                    >
                      View
                    </Button>
                  </TableCell>

                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">No employees found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

  {/* PAGINATION CONTROLS */ }
  {
    !isLoading && meta && meta.totalPages > 0 && (
      <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
        <span className="text-sm text-slate-500">
          Showing <span className="font-medium text-slate-900">{(page - 1) * limit + 1}</span> to{' '}
          <span className="font-medium text-slate-900">
            {Math.min(page * limit, meta.totalCount)}
          </span>{' '}
          of <span className="font-medium text-slate-900">{meta.totalCount}</span> results
        </span>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={page === 1 || isLoading}
            className="h-8 px-3 text-slate-600"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Prev
          </Button>

          <div className="text-sm font-medium text-slate-700 px-2">
            Page {page} of {meta.totalPages}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={page >= meta.totalPages || isLoading}
            className="h-8 px-3 text-slate-600"
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    )
  }
      </div >
    </div >
  )
}