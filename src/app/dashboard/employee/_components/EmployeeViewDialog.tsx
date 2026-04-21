'use client';

import React from 'react';
import {
  Briefcase,
  User,
  Banknote,
  CreditCard,
  FileText,
  ShieldCheck,
  Landmark,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FetchedEmployeeItem } from '@/types/EmployeeType';

const DetailRow = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 min-w-0">
    <span className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-tight truncate">
      {label}
    </span>
    <div className="text-sm font-semibold text-slate-900 break-words">{value || '-'}</div>
  </div>
);

interface EmployeeViewDialogProps {
  selectedEmployee: FetchedEmployeeItem | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  formatDate: (dateString?: string) => string;
  getInitials: (first?: string, last?: string) => string;
}

export default function EmployeeViewDialog({
  selectedEmployee,
  isOpen,
  onOpenChange,
  formatDate,
  getInitials,
}: EmployeeViewDialogProps) {
  if (!selectedEmployee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white border-none shadow-2xl rounded-xl">
        {/* Header Section - Responsive Layout */}
        <DialogHeader className="px-5 py-6 md:px-6 md:py-7 border-b bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            {selectedEmployee.employee?.image ? (
              <img
                src={selectedEmployee.employee.image}
                alt="profile"
                className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-xl object-cover shadow-inner border border-indigo-200"
              />
            ) : (
              <div className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
                <span className="text-lg md:text-xl font-bold">
                  {getInitials(selectedEmployee.user.firstName, selectedEmployee.user.lastName)}
                </span>
              </div>
            )}

            <div className="flex flex-col min-w-0">
              <DialogTitle className="text-lg md:text-xl font-bold text-slate-900 truncate">
                {selectedEmployee.user.firstName} {selectedEmployee.user.lastName}
              </DialogTitle>
              <span className="text-xs md:text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1 truncate">
                <Briefcase className="h-3.5 w-3.5 shrink-0" />{' '}
                {selectedEmployee.employee?.designation || 'N/A'}
              </span>
            </div>
          </div>

          <div className="sm:ml-auto">
            <Badge
              variant="outline"
              className={`px-3 py-1 rounded-full border-none capitalize  shadow-sm text-[10px] md:text-xs ${
                selectedEmployee.user.userType === 'ADMIN'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {selectedEmployee.user.userType.toLowerCase()}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 md:px-6 md:py-8 flex-1 space-y-8">
          {/* 1. Personal & Contact Profile */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <User className="h-4 w-4 text-blue-600" /> 1. Personal Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <div className="sm:col-span-2 md:col-span-1">
                <DetailRow label="Email Address" value={selectedEmployee.user.email} />
              </div>
              <DetailRow label="Phone Number" value={selectedEmployee.user.phone} />
              <DetailRow
                label="Gender"
                value={
                  <span className="capitalize">{selectedEmployee.employee?.gender || '-'}</span>
                }
              />
              <DetailRow
                label="Date of Birth"
                value={formatDate(selectedEmployee.employee?.dateOfBirth)}
              />
              <DetailRow
                label="Date of Joining"
                value={formatDate(selectedEmployee.employee?.dateOfJoining)}
              />
            </div>
          </section>

          {/* 2. Bank Information */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Landmark className="h-4 w-4 text-blue-600" /> 2. Bank Information
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 px-1">
              <DetailRow
                label="Account Name"
                value={selectedEmployee.employee?.bankDetails?.account_holder_name}
              />
              <DetailRow
                label="Account No."
                value={
                  <span className="font-mono text-xs">
                    {selectedEmployee.employee?.bankDetails?.account_number}
                  </span>
                }
              />
              <DetailRow label="IFSC Code" value={selectedEmployee.employee?.bankDetails?.ifsc} />
              <DetailRow
                label="Type"
                value={selectedEmployee.employee?.bankDetails?.account_type}
              />
            </div>
          </section>

          {/* 3. Salary Structure */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <CreditCard className="h-4 w-4 text-blue-600" /> 3. Salary Structure (SAR)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 bg-blue-50/50 p-5 rounded-xl border border-blue-100">
              <DetailRow
                label="Basic Salary"
                value={selectedEmployee.employee?.salary?.basic_salary}
              />
              <DetailRow label="HRA" value={selectedEmployee.employee?.salary?.hra} />
              <DetailRow label="DA" value={selectedEmployee.employee?.salary?.da} />
              <DetailRow
                label="Special Allw."
                value={selectedEmployee.employee?.salary?.special_allowance}
              />
              <DetailRow label="Travel Allw." value={selectedEmployee.employee?.salary?.ta} />
              <DetailRow
                label="Medical"
                value={selectedEmployee.employee?.salary?.medical_allowance}
              />
              <DetailRow label="EPF" value={selectedEmployee.employee?.salary?.epf} />
              <DetailRow label="PT" value={selectedEmployee.employee?.salary?.pt} />
              <DetailRow label="TDS" value={selectedEmployee.employee?.salary?.tds} />
            </div>
          </section>

          {/* 4. Identity Documents */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <FileText className="h-4 w-4 text-blue-600" /> 4. Identity Verification
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 px-1">
              {[
                { label: 'PAN Card', url: selectedEmployee.employee?.document?.pan_card },
                { label: 'Aadhar Card', url: selectedEmployee.employee?.document?.aadhar_card },
                { label: 'Passport', url: selectedEmployee.employee?.document?.passport },
                { label: 'License', url: selectedEmployee.employee?.document?.driving_licence },
              ].map((doc) => (
                <div
                  key={doc.label}
                  className="flex flex-col gap-1.5 p-3 bg-white border border-slate-200 rounded-xl shadow-sm"
                >
                  <span className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    {doc.label}
                  </span>
                  {doc.url ? (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-blue-600 font-bold flex items-center gap-1 hover:underline truncate"
                    >
                      <FileText className="h-3 w-3 shrink-0" /> View Doc
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-300 font-medium italic">
                      Not Uploaded
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 5. Assigned Permissions */}
          <section className="pb-6">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <ShieldCheck className="h-4 w-4 text-blue-600" /> 5. Assigned Permissions
            </h3>
            <div className="flex flex-wrap gap-2 px-1">
              {selectedEmployee.user.permissions && selectedEmployee.user.permissions.length > 0 ? (
                selectedEmployee.user.permissions.map((perm: string) => (
                  <Badge
                    key={perm}
                    variant="secondary"
                    className="bg-white text-slate-500 font-bold px-3 py-1.5 text-[11px] md:text-[11px] flex items-center gap-1.5 border border-slate-200 shadow-sm rounded-lg"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {perm}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-slate-500 italic">No permissions assigned.</span>
              )}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
