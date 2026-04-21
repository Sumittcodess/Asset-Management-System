'use client';

import React from 'react';
import { Briefcase, Building, Calendar, Users, MapPin, Navigation, Radio } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FetchedProjectItem, ProjectTeamMember } from '@/types/ProjectType';

const DetailRow = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex flex-col gap-1 min-w-0">
    <span className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-tight">
      {label}
    </span>
    <div className="text-sm font-semibold text-slate-900 break-words">{value || '-'}</div>
  </div>
);

interface ProjectViewDialogProps {
  selectedProject: FetchedProjectItem | null;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  formatDate: (dateString?: string) => string;
}

export default function ProjectViewDialog({
  selectedProject,
  isOpen,
  setIsOpen,
  formatDate,
}: ProjectViewDialogProps) {
  if (!selectedProject) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white border-none shadow-2xl rounded-xl">
        {/* Header Section - Responsive Stack */}
        <DialogHeader className="px-5 py-6 md:px-6 md:py-7 border-b bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
              <Briefcase className="h-5 w-5 md:h-6 md:w-6" />
            </div>

            <div className="flex flex-col min-w-0">
              <DialogTitle className="text-lg md:text-xl font-bold text-slate-900 truncate">
                {selectedProject.projectName}
              </DialogTitle>
              <span className="text-xs md:text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1.5 truncate uppercase tracking-wide">
                <Building className="h-3.5 w-3.5 shrink-0" /> {selectedProject.clientName}
              </span>
            </div>
          </div>

          <div className="sm:ml-auto">
            <Badge
              variant="outline"
              className={`px-3 py-1 rounded-full border-none capitalize shadow-sm text-[10px] md:text-xs ${
                selectedProject.projectStatus === 'completed'
                  ? 'bg-emerald-100 text-emerald-800'
                  : selectedProject.projectStatus === 'in_progress'
                    ? 'bg-blue-100 text-blue-800'
                    : selectedProject.projectStatus === 'planning'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-red-100 text-red-800'
              }`}
            >
              {selectedProject.projectStatus.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 md:px-6 md:py-8 flex-1 space-y-8">
          {/* 1. Project Timeline & ID */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Calendar className="h-3.5 w-3.5 text-blue-600" /> 1. Project Timeline & Info
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <div className="col-span-2 md:col-span-1">
                <DetailRow
                  label="Project ID"
                  value={
                    <span className="font-mono text-indigo-600 text-[13px] md:text-sm break-all">
                      {selectedProject._id}
                    </span>
                  }
                />
              </div>
              <DetailRow
                label="Status"
                value={
                  <span className="capitalize">
                    {selectedProject.projectStatus.replace('_', ' ')}
                  </span>
                }
              />
              <DetailRow label="Start Date" value={formatDate(selectedProject.startDate)} />
              <DetailRow label="End Date" value={formatDate(selectedProject.endDate)} />
            </div>
          </section>

          {/* 2. Team Members */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Users className="h-3.5 w-3.5 text-blue-600" /> 2. Team Allocation
            </h3>
            <div className="flex flex-wrap gap-2 px-1">
              {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 ? (
                selectedProject.teamMembers.map((member: ProjectTeamMember) => (
                  <Badge
                    key={member._id}
                    variant="secondary"
                    className="bg-white text-slate-600 font-bold px-3 py-1.5 text-[10px] md:text-xs flex items-center gap-1.5 border border-slate-200 shadow-sm rounded-lg"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {member.firstName} {member.lastName}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-slate-500 italic">No team members assigned.</span>
              )}
            </div>
          </section>

          {/* 3. Site Address & Coordinates */}
          <section className="pb-4">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <MapPin className="h-3.5 w-3.5 text-blue-600" /> 3. Site Location Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-y-6 gap-x-4 mb-6">
              <div className="col-span-2">
                <DetailRow
                  label="Street Address"
                  value={
                    `${selectedProject.address?.address_line_1 || ''} ${selectedProject.address?.address_line_2 || ''}`.trim() ||
                    '-'
                  }
                />
              </div>
              <DetailRow label="City" value={selectedProject.address?.city} />
              <DetailRow label="State" value={selectedProject.address?.state} />
              <DetailRow label="Country" value={selectedProject.address?.country} />
              <DetailRow label="Pincode / Zip" value={selectedProject.address?.pincode} />
            </div>

            {/* Geographic Data Sub-section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-blue-50/50 p-5 rounded-xl border border-blue-100">
              <div className="flex items-start gap-3">
                <Navigation className="h-4 w-4 text-blue-500 mt-1" />
                <DetailRow label="Latitude" value={selectedProject.address?.latitude} />
              </div>
              <div className="flex items-start gap-3">
                <Navigation className="h-4 w-4 text-blue-500 mt-1 rotate-90" />
                <DetailRow label="Longitude" value={selectedProject.address?.longitude} />
              </div>
              <div className="flex items-start gap-3">
                <Radio className="h-4 w-4 text-blue-500 mt-1" />
                <DetailRow
                  label="Geofence Radius"
                  value={
                    <Badge
                      variant="outline"
                      className="bg-white border-blue-200 text-blue-700 font-bold text-[10px]"
                    >
                      {selectedProject.address?.attendanceRadius} meters
                    </Badge>
                  }
                />
              </div>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
