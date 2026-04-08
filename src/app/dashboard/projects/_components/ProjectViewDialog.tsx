import React from "react"
import { Briefcase, Building, Calendar, Users, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedProjectItem, TeamMember } from "@/types/ProjectType"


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
  console.log('selectedProject: ', selectedProject);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white">
        <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
          <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
            <Briefcase className="h-6 w-6" />
          </div>

          <div className="flex flex-col">
            <DialogTitle className="text-xl text-slate-900">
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

        <div className="overflow-y-auto px-6 py-6 flex-1 space-y-6 md:space-y-8">
          {/* Timeline */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Calendar className="h-4 w-4 text-blue-600" /> Project Timeline & Info
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <DetailRow label="Project ID" value={<span className="font-mono text-indigo-600">{selectedProject._id}</span>} />
              <DetailRow label="Status" value={<span className="capitalize">{selectedProject.projectStatus.replace('_', ' ')}</span>} />
              <DetailRow label="Start Date" value={formatDate(selectedProject.startDate)} />
              <DetailRow label="End Date" value={formatDate(selectedProject.endDate)} />
            </div>
          </div>

          {/* Details */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Users className="h-4 w-4 text-blue-600" /> Team Members
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 ? (
                selectedProject.teamMembers.map((member: TeamMember) => ( 
                  <Badge
                    key={member._id}
                    variant="secondary"
                    className="bg-slate-100 text-slate-600 font-medium px-3 py-1 text-xs flex items-center gap-1.5"
                  >
                    <div className="h-2 w-2 rounded-full bg-blue-400" />
                    {member.firstName} {member.lastName}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-slate-400 italic">No team members assigned.</span>
              )}
            </div>
          </div>

          {/* Address Details */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <MapPin className="h-4 w-4 text-blue-600" /> Site Address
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
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}