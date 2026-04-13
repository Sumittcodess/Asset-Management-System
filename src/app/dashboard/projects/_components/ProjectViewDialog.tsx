import React from "react"
import { Briefcase, Building, Calendar, Users, MapPin, Navigation, Radio } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedProjectItem, ProjectTeamMember } from "@/types/ProjectType"

const DetailRow = ({ label, value }: { label: string, value?: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs text-slate-500 font-medium">{label}</span>
    <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
  </div>
)

interface ProjectViewDialogProps {
  selectedProject: FetchedProjectItem | null;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  formatDate: (dateString?: string) => string;
}

export default function ProjectViewDialog({ selectedProject, isOpen, setIsOpen, formatDate }: ProjectViewDialogProps) {
  if (!selectedProject) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white">
        {/* Header Section */}
        <DialogHeader className="px-6 py-7 border-b bg-slate-50 flex flex-row items-center gap-4">
          <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
            <Briefcase className="h-6 w-6" />
          </div>

          <div className="flex flex-col">
            <DialogTitle className="text-xl font-bold text-slate-900">
              {selectedProject.projectName}
            </DialogTitle>
            <span className="text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1 truncate">
              <Building className="h-3 w-3 shrink-0" /> Client: {selectedProject.clientName}
            </span>
          </div>

          <div className="ml-auto pl-2">
            <Badge variant="outline" className={`px-3 py-1 capitalize whitespace-nowrap ${selectedProject.projectStatus === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                selectedProject.projectStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  selectedProject.projectStatus === 'planning' ? 'bg-purple-100 text-purple-800' :
                    'bg-red-100 text-red-800'
              }`}>
              {selectedProject.projectStatus.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 space-y-8">

          {/* 1. Project Timeline & ID */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Calendar className="h-4 w-4 text-blue-600" /> Project Timeline & Info
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100 shadow-sm">
              <DetailRow label="Project ID" value={<span className="font-mono text-indigo-600">{selectedProject._id}</span>} />
              <DetailRow label="Status" value={<span className="capitalize">{selectedProject.projectStatus.replace('_', ' ')}</span>} />
              <DetailRow label="Start Date" value={formatDate(selectedProject.startDate)} />
              <DetailRow label="End Date" value={formatDate(selectedProject.endDate)} />
            </div>
          </section>

          {/* 2. Team Members badge list */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Users className="h-4 w-4 text-blue-600" /> Team Members
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 ? (
                selectedProject.teamMembers.map((member: ProjectTeamMember) => (
                  <Badge
                    key={member._id}
                    variant="secondary"
                    className="bg-slate-100 text-slate-600 font-medium px-3 py-1 text-xs flex items-center gap-1.5 border border-slate-200"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {member.firstName} {member.lastName}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-slate-400 italic">No team members assigned.</span>
              )}
            </div>
          </section>

          {/* 3. Site Address & Coordinates */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <MapPin className="h-4 w-4 text-blue-600" /> Site Location Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
              <div className="md:col-span-2">
                <DetailRow label="Street Address" value={`${selectedProject.address?.address_line_1 || ''} ${selectedProject.address?.address_line_2 || ''}`.trim() || "-"} />
              </div>
              <DetailRow label="City" value={selectedProject.address?.city} />
              <DetailRow label="State" value={selectedProject.address?.state} />
              <DetailRow label="Country" value={selectedProject.address?.country} />
              <DetailRow label="Pincode / Zip" value={selectedProject.address?.pincode} />
            </div>

            {/* Geographic Data Sub-section */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-blue-50/50 p-4 rounded-lg border border-blue-100">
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
                  label="Attendance Radius"
                  value={
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700 font-bold">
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
  )
}