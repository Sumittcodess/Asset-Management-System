'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Actions
import { fetchPermissionsAction } from '@/action/PermissionAction';

// Types
import { FetchedEmployeeItem, PermissionsData } from '@/types/EmployeeType';

// Components
import EmployeeFormDialog from './EmployeeFormDialog';
import EmployeeViewDialog from './EmployeeViewDialog';
import EmployeeTable from './EmployeeTable';
import PaginationFooter from '@/custom-components/PaginationFooter';
import { useEmployeeQuery } from '@/action/Tanstack/TanQuery/EmployeeQuery';

export default function EmployeePage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);

  const [permissionsMap, setPermissionsMap] = useState<PermissionsData>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType] = useState<string>('all');

  const [isViewDialogOpen, setIsViewDialogOpen] = useState<boolean>(false);
  const [selectedEmployee, setSelectedEmployee] = useState<FetchedEmployeeItem | null>(null);

  const { data, isLoading, refetch } = useEmployeeQuery(page, limit);

  const resData = data?.data?.success !== undefined ? data?.data : data;
  const employeeList = resData?.items || resData?.data?.items || [];
  const meta = resData?.meta || resData?.data?.meta || null;

  const fetchPermissions = async () => {
    try {
      const response = (await fetchPermissionsAction()) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;
      if (resData?.success && resData?.data) {
        setPermissionsMap(resData.data);
      }
    } catch (error: unknown) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  // 3. Filter the derived employee list
  const filteredEmployees = employeeList.filter((item: FetchedEmployeeItem) => {
    const fullName = `${item.user.firstName} ${item.user.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchQuery.toLowerCase()) ||
      item.user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || item.user.userType === filterType;
    return matchesSearch && matchesType;
  });

  const getInitials = (first?: string, last?: string) =>
    `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6 px-4 md:px-6 pb-10 font-sans">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage employee records, designations, and system access levels.
          </p>
        </div>
        {/* Pass refetch to refresh the list on success */}
        <EmployeeFormDialog onSuccess={() => refetch()} permissionsMap={permissionsMap} />
      </div>

      <EmployeeViewDialog
        selectedEmployee={selectedEmployee}
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        formatDate={formatDate}
        getInitials={getInitials}
      />

      {/* 2. Filter & Search Bar Section */}
      <div className="relative w-full md:w-96">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by employee name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-blue-500 focus:bg-white transition-all rounded-lg w-full h-10 text-sm"
        />
      </div>

      {/* 3. Table & Pagination Section */}
      <div className="space-y-4">
        <EmployeeTable
          isLoading={isLoading}
          filteredEmployees={filteredEmployees}
          onView={(emp: FetchedEmployeeItem) => {
            setSelectedEmployee(emp);
            setIsViewDialogOpen(true);
          }}
          getInitials={getInitials}
          permissionsMap={permissionsMap}
        />

        <div className="pt-2">
          <PaginationFooter
            isLoading={isLoading}
            meta={meta}
            page={page}
            limit={limit}
            onPrev={() => setPage((p) => p - 1)}
            onNext={() => setPage((p) => p + 1)}
          />
        </div>
      </div>
    </div>
  );
}
