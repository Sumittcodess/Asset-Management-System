'use client';

import React, { useState } from 'react';
import { Briefcase, Edit3, Eye, Loader2, Mail, Phone, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FetchedEmployeeItem, PermissionsData } from '@/types/EmployeeType';
import EmployeeUpdateForm from './EmployeeUpdateForm';

interface EmployeeTableProps {
  isLoading: boolean;
  filteredEmployees: FetchedEmployeeItem[];
  onView: (employee: FetchedEmployeeItem) => void;
  getInitials: (first?: string, last?: string) => string;
  permissionsMap: PermissionsData;
}

export default function EmployeeTable({
  isLoading,
  filteredEmployees,
  onView,
  getInitials,
  permissionsMap,
}: EmployeeTableProps) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [activeEmployee, setActiveEmployee] = useState<FetchedEmployeeItem | null>(null);

  const handleUpdateClick = (item: FetchedEmployeeItem) => {
    setActiveEmployee(item);
    setIsUpdateOpen(true);
  };

  return (
    <div className="bg-white md:border border-slate-200 rounded-xl md:shadow-sm overflow-hidden flex flex-col font-sans text-sm">
      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block overflow-x-auto">
        <Table className="min-w-[950px]">
          <TableHeader className="bg-slate-50 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">
                Employee ID & Name
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Designation
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Contact Info
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Salary
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Role Type
              </TableHead>
              <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">
                  <Loader2 className="animate-spin inline mr-2 text-blue-600" /> Loading
                  employees...
                </TableCell>
              </TableRow>
            ) : filteredEmployees.length > 0 ? (
              filteredEmployees.map((item: FetchedEmployeeItem) => (
                <TableRow
                  key={item.user._id}
                  className="hover:bg-slate-50/50 border-b transition-colors"
                >
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      {item.employee?.image && item.employee.image !== 'jjhjjkh' ? (
                        <img
                          src={item.employee.image}
                          alt="avatar"
                          className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">
                          {item.user.firstName} {item.user.lastName}
                        </span>
                        <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                          #{item.user._id.slice(-5).toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-[14px] text-slate-700 font-medium capitalize">
                      {item.employee?.designation || 'N/A'}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-blue-700 font-bold text-[10px] border border-blue-100">
                        {getInitials(item.user.firstName, item.user.lastName)}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[13px] text-slate-700 font-medium truncate max-w-[150px]">
                          {item.user.email}
                        </span>
                        <span className="text-[12px] text-slate-400">{item.user.phone}</span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="font-semibold text-slate-700">
                    {Number(item.employee?.salary?.basic_salary || 0).toLocaleString()}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                        ${item.user.userType === 'ADMIN' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}`}
                    >
                      {item.user.userType.toLowerCase()}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-4 pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateClick(item)}
                        className="h-8 px-3 text-blue-600 border-blue-200 hover:bg-blue-50 transition-all"
                      >
                        <Edit3 className="h-3.5 w-3.5 mr-1.5" /> Update
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onView(item)}
                        className="h-8 px-3 transition-all"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" /> View
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">
                  No employees found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <EmployeeUpdateForm
        isOpen={isUpdateOpen}
        setIsOpen={setIsUpdateOpen}
        activeEmployee={activeEmployee}
        permissionsMap={permissionsMap}
      />
    </div>
  );
}
