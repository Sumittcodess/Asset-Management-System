'use client';

import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, User, MapPin, Info } from 'lucide-react';
import UserInfoAction from '@/action/UserInfoAction';

export function HistoryTable({ data }: { data: any[] }) {
  const [employerName, setEmployerName] = useState<string>('');

  useEffect(() => {
    const getEmployer = async () => {
      const res = await UserInfoAction();
      if (res && 'firstName' in res) {
        setEmployerName(`${res.firstName} ${res.lastName}`);
      }
    };
    getEmployer();
  }, []);

  const getStatusMeaning = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'Asset is currently in use at the site.';
      case 'rejected':
        return 'Return request was declined by the reciever.';
      case 'returned':
        return '  been successfully returned to inventory.';
      case 'pending':
        return 'Return request is awaiting approval.';
      default:
        return 'Current status of this assignment.';
    }
  };

  return (
    <div className="bg-white md:border border-slate-200 rounded-xl md:shadow-sm overflow-hidden font-sans">
      {/* DESKTOP VIEW */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">
                Project Site
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Assigned By
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Receiver
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Status
              </TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                Issue Date
              </TableHead>
              <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">
                Return Date
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0 ? (
              data.map((item) => {
                const assignerFullName = `${item.assignedBy?.firstName} ${item.assignedBy?.lastName}`;
                const isEmployer = employerName === assignerFullName;

                return (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors"
                  >
                    <TableCell className="py-4 pl-6 font-semibold text-slate-900">
                      {item.projectId?.projectName || 'Direct Issue'}
                    </TableCell>
                    <TableCell className="text-slate-600 font-medium">
                      {isEmployer ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-tight">
                          Employer
                        </span>
                      ) : (
                        assignerFullName
                      )}
                    </TableCell>
                    <TableCell className="text-slate-600 font-medium">
                      {item.toUserId?.firstName} {item.toUserId?.lastName}
                    </TableCell>
                    <TableCell>
                      <div className="relative group/status w-fit">
                        <Badge
                          variant="outline"
                          className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize cursor-help
                            ${
                              item.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.status === 'rejected'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-blue-50 text-blue-700'
                            }`}
                        >
                          {item.status}
                        </Badge>
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-0 mb-2 hidden group-hover/status:block bg-slate-900 text-white text-[10px] py-1.5 px-3 rounded shadow-xl whitespace-nowrap z-50">
                          {getStatusMeaning(item.status)}
                          <div className="absolute top-full left-4 border-4 border-transparent border-t-slate-900" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {format(new Date(item.assignedAt), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell className="text-right pr-6 font-medium text-slate-700">
                      {item.returnedAt ? format(new Date(item.returnedAt), 'MMM dd, yyyy') : '-'}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500 italic">
                  No history records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* MOBILE VIEW */}
      <div className="md:hidden flex flex-col gap-4 p-4">
        {data.length > 0 ? (
          data.map((item) => {
            const assignerFullName = `${item.assignedBy?.firstName} ${item.assignedBy?.lastName}`;
            const isEmployer = employerName === assignerFullName;

            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <MapPin className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm">
                      {item.projectId?.projectName || 'Direct Issue'}
                    </span>
                  </div>
                  <div className="relative group/mob-status">
                    <Badge
                      variant="outline"
                      className={`font-semibold capitalize border-transparent
                        ${
                          item.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === 'rejected'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-blue-50 text-blue-700'
                        }`}
                    >
                      {item.status}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-50">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Assigned By
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <User className="h-3 w-3 text-slate-400" />
                      {isEmployer ? (
                        <span className="text-blue-600 font-sm">Employer</span>
                      ) : (
                        assignerFullName
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Receiver
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <User className="h-3 w-3 text-slate-400" />
                      {item.toUserId?.firstName} {item.toUserId?.lastName}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Issue Date
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {format(new Date(item.assignedAt), 'MMM dd, yyyy')}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Return Date
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {item.returnedAt ? format(new Date(item.returnedAt), 'MMM dd, yyyy') : '-'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-32 flex items-center justify-center text-slate-500 italic text-sm">
            No history records found.
          </div>
        )}
      </div>
    </div>
  );
}
