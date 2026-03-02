"use client"

import React, { useState, useEffect } from "react"
import { toast, Toaster } from "sonner"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

import { fetchEmployeesAction } from "@/action/EmployeeUserAction"
import { fetchPermissionsAction } from "@/action/PermissionAction"
import EmployeeFormDialog from "./_components/EmployeeFormDialog"
import EmployeeTable from "./_components/EmployeeTable"
import EmployeePagination from "./_components/EmployeePagination"
import EmployeeViewDialog from "./_components/EmployeeViewDialog"
import { MetaData } from "@/types/UniversalType"
import { FetchedEmployeeItem, PermissionsData } from "@/types/EmployeeType"

export default function EmployeePage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [employeeList, setEmployeeList] = useState<FetchedEmployeeItem[]>([])
  
  const [permissionsMap, setPermissionsMap] = useState<PermissionsData>({})
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [filterType, setFilterType] = useState<string>("all")

  const [isViewDialogOpen, setIsViewDialogOpen] = useState<boolean>(false)
  
  const [selectedEmployee, setSelectedEmployee] = useState<FetchedEmployeeItem | null>(null)

  const fetchEmployees = async (currentPage: number) => {
    try {
      setIsLoading(true);
      const response = (await fetchEmployeesAction(currentPage, limit)) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (resData?.success && resData?.data?.items) {
        setEmployeeList(resData.data.items);
        setMeta(resData.data.meta);
      } else if (resData?.items) {
        setEmployeeList(resData.items);
        setMeta(resData.meta);
      } else {
        toast.error(resData?.message || "Failed to load records.");
      }
    } catch (error: unknown) {
      console.error("Failed to fetch employees:", error);
      toast.error("Could not load employee data.");
    } finally {
      setIsLoading(false);
    }
  }

  const fetchPermissions = async () => {
    try {
      const response = (await fetchPermissionsAction()) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;
      if (resData?.success && resData?.data) {
        setPermissionsMap(resData.data);
      }
    } catch (error: unknown) {
      console.error("Failed to fetch permissions:", error);
    }
  }

  useEffect(() => {
    fetchEmployees(page);
  }, [page, limit])

  useEffect(() => {
    fetchPermissions();
  }, [])

  const filteredEmployees = employeeList.filter((item) => {
    const fullName = `${item.user.firstName} ${item.user.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || item.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || item.user.userType === filterType;
    return matchesSearch && matchesType;
  })

  const getInitials = (first?: string, last?: string) => `${first?.charAt(0) || ""}${last?.charAt(0) || ""}`.toUpperCase();
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <div className="space-y-6 px-4 md:px-5 pb-10">
      <Toaster position="top-center" richColors />

      {/* Header & Add Form Dialog */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage employee records and administrative access.</p>
        </div>
        <EmployeeFormDialog onSuccess={() => fetchEmployees(page)} permissionsMap={permissionsMap} />
      </div>

      {/* View Details Dialog */}
      <EmployeeViewDialog 
        selectedEmployee={selectedEmployee} 
        isOpen={isViewDialogOpen} 
        onOpenChange={setIsViewDialogOpen} 
        formatDate={formatDate}
        getInitials={getInitials}
      />

      {/* Styled Search Bar & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-white border-slate-200 w-full" />
        </div>
      </div>

      {/* TABLE & PAGINATION CONTAINER */}
      <div>
        <EmployeeTable 
            isLoading={isLoading} 
            filteredEmployees={filteredEmployees} 
            // FIXED: Typed 'emp' as 'FetchedEmployeeItem' instead of 'any'
            onView={(emp: FetchedEmployeeItem) => { setSelectedEmployee(emp); setIsViewDialogOpen(true); }} 
            getInitials={getInitials} 
        />
        <EmployeePagination 
            isLoading={isLoading} 
            meta={meta} 
            page={page} 
            limit={limit} 
            onPrev={() => setPage(p => p - 1)} 
            onNext={() => setPage(p => p + 1)} 
        />
      </div>

    </div>
  )
}