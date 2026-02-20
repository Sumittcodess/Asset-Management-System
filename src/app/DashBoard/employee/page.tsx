"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast, Toaster } from "sonner" 

import { 
  Users, UserCheck, HardHat, Search, Plus, Phone, 
  Briefcase, Calendar as CalendarIcon, Filter, Eye, EyeOff, ChevronLeft, ChevronRight
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { fetchEmployeesAction } from "@/action/fetchEmployee.action"
import { createEmployeeAction } from "@/action/employee.action"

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
    salary?: {
        basic_salary: string;
    };
  };
}

// Added type for Meta data
type MetaData = {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

const staffSchema = z.object({
  user: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().min(10, "Phone number is too short"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    userType: z.string().min(1, "Select a user type"),
    permissions: z.array(z.string()).default(["all"]),
  }),
  employee: z.object({
    dateOfBirth: z.string().min(1, "Required"),
    gender: z.string().min(1, "Required"),
    designation: z.string().min(1, "Required"),
    dateOfJoining: z.string().min(1, "Required"),
    bankDetails: z.object({ 
      account_holder_name: z.string().optional(), 
      account_number: z.string().optional(), 
      ifsc: z.string().optional(), 
      account_type: z.string().optional() 
    }),
    salary: z.object({ 
      basic_salary: z.string().optional(), 
      hra: z.string().optional(), 
      da: z.string().optional(), 
      special_allowance: z.string().optional(), 
      ta: z.string().optional(), 
      medical_allowance: z.string().optional(), 
      epf: z.string().optional(), 
      pt: z.string().optional(), 
      tds: z.string().optional() 
    }),
    document: z.object({ 
      pan_card: z.string().optional(), 
      aadhar_card: z.string().optional(), 
      passport: z.string().optional(), 
      driving_licence: z.string().optional(), 
      other_document: z.string().optional() 
    }),
  }),
})

type StaffFormValues = z.infer<typeof staffSchema>

export default function EmployeePage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [employeeList, setEmployeeList] = useState<FetchedEmployeeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [showPassword, setShowPassword] = useState(false)


  const fetchEmployees = async (currentPage: number) => {
    try {
      setIsLoading(true);
      // Pass page and limit to Server Action
      const response = await fetchEmployeesAction(currentPage, limit);
      
      if (response?.success && response?.data?.items) {
        setEmployeeList(response.data.items);
        setMeta(response.data.meta); 
        console.log(meta)
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      toast.error("Could not load employee data.");
    } finally {
      setIsLoading(false);
    }
  }

  // Refetch whenever the 'page' state changes
  useEffect(() => {
    fetchEmployees(page);
  }, [page])

  const handleNextPage = () => {
      if (meta && page < meta.totalPages) {
          setPage(prev => prev + 1);
      }
  }

  const handlePrevPage = () => {
      if (page > 1) {
          setPage(prev => prev - 1);
      }
  }

  // ==========================================
  // FORM SETUP
  // ==========================================
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      user: { firstName: "John", lastName: "Doe", email: "john.doe@example.com", phone: "+91-9876543210", password: "StrongPass@123", userType: "EMPLOYEE", permissions: ["all"] },
      employee: { 
        dateOfBirth: "2026-01-01", gender: "male", designation: "Welder", dateOfJoining: "2026-01-01", 
        bankDetails: { account_holder_name: "string", account_number: "string", ifsc: "string", account_type: "string" }, 
        salary: { basic_salary: "50000", hra: "5000", da: "5000", special_allowance: "5000", ta: "0", medical_allowance: "0", epf: "0", pt: "0", tds: "string" }, 
        document: { pan_card: "1234567890", aadhar_card: "1234567890", passport: "string", driving_licence: "string", other_document: "string" } 
      }
    }
  })

  const onSubmit = async (data: StaffFormValues) => {
    try {
      const response = await createEmployeeAction(data);
      if (response?.success) {
        toast.success("Staff member added successfully!");
        setIsDialogOpen(false);
        reset();
        
        // Reset to page 1 and fetch after creating new user
        if (page === 1) {
            fetchEmployees(1);
        } else {
            setPage(1);
        }

      } else {
        toast.error(response?.message || "Failed to add staff member.");
      }
    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred.");
    }
  }

  
  const filteredEmployees = employeeList.filter((item) => {
    const fullName = `${item.user.firstName} ${item.user.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || item.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || item.user.userType === filterType;
    return matchesSearch && matchesType;
  })

  const getInitials = (first: string, last: string) => `${first?.charAt(0) || ""}${last?.charAt(0) || ""}`.toUpperCase();
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                  <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
                    
                    {/* --- 1. USER DETAILS --- */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. User Details</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>First Name *</Label><Input placeholder="First Name" {...register("user.firstName")} className={errors.user?.firstName ? "border-red-500" : ""} /></div>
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
                        
                        <div className="grid gap-2">
                          <Label>User Type *</Label>
                          <Controller
                            control={control}
                            name="user.userType"
                            render={({ field }) => (
                              <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger className={errors.user?.userType ? "border-red-500" : ""}><SelectValue placeholder="Select Type" /></SelectTrigger>
                                <SelectContent><SelectItem value="EMPLOYEE">Employee</SelectItem><SelectItem value="ADMIN">Admin</SelectItem></SelectContent>
                              </Select>
                            )}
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
                        <div className="grid gap-2"><Label>HRA</Label><Input type="number" placeholder="HRA Amount" {...register("employee.salary.hra")} /></div>
                        <div className="grid gap-2"><Label>DA</Label><Input type="number" placeholder="DA Amount" {...register("employee.salary.da")} /></div>
                        <div className="grid gap-2"><Label>Special Allowance</Label><Input type="number" placeholder="Special Allowance" {...register("employee.salary.special_allowance")} /></div>
                        <div className="grid gap-2"><Label>TA</Label><Input type="number" placeholder="TA Amount" {...register("employee.salary.ta")} /></div>
                        <div className="grid gap-2"><Label>Medical</Label><Input type="number" placeholder="Medical Allowance" {...register("employee.salary.medical_allowance")} /></div>
                        <div className="grid gap-2"><Label>EPF</Label><Input type="number" placeholder="EPF Deduction" {...register("employee.salary.epf")} /></div>
                        <div className="grid gap-2"><Label>PT</Label><Input type="number" placeholder="PT Deduction" {...register("employee.salary.pt")} /></div>
                        <div className="grid gap-2"><Label>TDS</Label><Input type="text" placeholder="TDS Detail" {...register("employee.salary.tds")} /></div>
                      </div>
                    </div>

                    {/* --- 5. DOCUMENTS --- */}
                    <div className="space-y-4 border-t pt-4">
                      <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">5. Documents</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>PAN Card</Label><Input placeholder="PAN Number" {...register("employee.document.pan_card")} /></div>
                        <div className="grid gap-2"><Label>Aadhar Card</Label><Input placeholder="Aadhar Number" {...register("employee.document.aadhar_card")} /></div>
                        <div className="grid gap-2"><Label>Passport</Label><Input placeholder="Passport Number" {...register("employee.document.passport")} /></div>
                        <div className="grid gap-2"><Label>Driving Licence</Label><Input placeholder="DL Number" {...register("employee.document.driving_licence")} /></div>
                        <div className="grid gap-2 col-span-2"><Label>Other Document</Label><Input placeholder="Any other document info" {...register("employee.document.other_document")} /></div>
                      </div>
                    </div>

                    <Button type="submit" disabled={isSubmitting} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 h-12 text-md">
                      {isSubmitting ? "Creating Profile..." : "Save Employee Profile"}
                    </Button>
                  </form>
                </div>
            </DialogContent>
        </Dialog>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row xl:flex-row justify-center items-start xl:items-center gap-5 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div className="flex p-1 pr-8 bg-slate-100 border border-slate-200 rounded-lg w-full md:w-auto">
          {[{ id: "all", label: "All Staff" }, { id: "ADMIN", label: "Admins" }, { id: "EMPLOYEE", label: "Employees" }].map((tab) => (
            <button
              key={tab.id}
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
      </div>

      {/* EMPLOYEES TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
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
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
                          <Briefcase className="h-5 w-5" />
                        </div>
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

                    {/* Role Type (Status badge) */}
                    <TableCell className="py-4 align-top pt-5">
                      <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent ${item.user.userType === "ADMIN" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${item.user.userType === "ADMIN" ? "bg-blue-500" : "bg-emerald-500"}`} />
                        <span className="capitalize">{item.user.userType.toLowerCase()}</span>
                      </Badge>
                    </TableCell>

                    {/* Action */}
                    <TableCell className="py-4 text-right align-top pt-4">
                      <Button variant="outline" size="sm" className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm">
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

        {/* PAGINATION CONTROLS */}
        {!isLoading && meta && meta.totalPages > 0 && (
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
                className="h-8 px-2 text-slate-600"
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
                className="h-8 px-2 text-slate-600"
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}