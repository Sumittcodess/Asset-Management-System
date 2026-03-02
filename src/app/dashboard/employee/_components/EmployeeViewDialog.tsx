import React from "react"
import { Briefcase, User, Banknote, CreditCard, FileText, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedEmployeeItem } from "@/types/EmployeeType"

const DetailRow = ({ label, value }: { label: string, value?: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs text-slate-500 font-medium">{label}</span>
    <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
  </div>
)


interface EmployeeViewDialogProps {
  selectedEmployee: FetchedEmployeeItem | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  formatDate: (dateString?: string) => string;
  getInitials: (first?: string, last?: string) => string;
}


export default function EmployeeViewDialog({ selectedEmployee, isOpen, onOpenChange, formatDate, getInitials }: EmployeeViewDialogProps) {
  if (!selectedEmployee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white">
        <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
          {selectedEmployee.employee?.image ? ( 
            <img src={selectedEmployee.employee.image} alt="profile" className="h-14 w-14 rounded-full object-cover shadow-inner border border-slate-200" />
          ) : (
            <div className="h-14 w-14 shrink-0 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-bold text-xl shadow-inner">
              {getInitials(selectedEmployee.user.firstName, selectedEmployee.user.lastName)}
            </div>
          )}

          <div className="flex flex-col">
            <DialogTitle className="text-xl text-slate-900">
              {selectedEmployee.user.firstName} {selectedEmployee.user.lastName}
            </DialogTitle>
            <span className="text-sm font-medium text-slate-500 mt-0.5">{selectedEmployee.employee?.designation || "N/A"}</span>
          </div>
          <div className="ml-auto pl-2">
            <Badge variant="outline" className={`px-3 py-1 ${selectedEmployee.user.userType === "ADMIN" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"}`}>
              {selectedEmployee.user.userType}
            </Badge>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 space-y-6 md:space-y-8">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <User className="h-4 w-4 text-blue-600" /> Personal & Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-4">
              <DetailRow label="Email Address" value={selectedEmployee.user.email} />
              <DetailRow label="Phone Number" value={selectedEmployee.user.phone} />
              {selectedEmployee.employee?.gender && <DetailRow label="Gender" value={<span className="capitalize">{selectedEmployee.employee.gender}</span>} />}
              <DetailRow label="Date of Birth" value={formatDate(selectedEmployee.employee?.dateOfBirth)} />
              <DetailRow label="Date of Joining" value={formatDate(selectedEmployee.employee?.dateOfJoining)} />
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Banknote className="h-4 w-4 text-blue-600" /> Bank Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-4">
              <DetailRow label="Account Name" value={selectedEmployee.employee?.bankDetails?.account_holder_name} />
              <DetailRow label="Account No." value={selectedEmployee.employee?.bankDetails?.account_number} />
              <DetailRow label="IFSC Code" value={selectedEmployee.employee?.bankDetails?.ifsc} />
              <DetailRow label="Account Type" value={selectedEmployee.employee?.bankDetails?.account_type} />
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <CreditCard className="h-4 w-4 text-blue-600" /> Salary Breakdown (SAR)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <DetailRow label="Basic Salary" value={selectedEmployee.employee?.salary?.basic_salary} />
              <DetailRow label="HRA" value={selectedEmployee.employee?.salary?.hra} />
              <DetailRow label="DA" value={selectedEmployee.employee?.salary?.da} />
              <DetailRow label="Special Allowance" value={selectedEmployee.employee?.salary?.special_allowance} />
              <DetailRow label="TA" value={selectedEmployee.employee?.salary?.ta} />
              <DetailRow label="Medical" value={selectedEmployee.employee?.salary?.medical_allowance} />
              <DetailRow label="EPF" value={selectedEmployee.employee?.salary?.epf} />
              <DetailRow label="PT" value={selectedEmployee.employee?.salary?.pt} />
              <DetailRow label="TDS" value={selectedEmployee.employee?.salary?.tds} />
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <FileText className="h-4 w-4 text-blue-600" /> Identity Documents
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
              <DetailRow label="PAN Card" value={selectedEmployee.employee?.document?.pan_card ? <a href={selectedEmployee.employee.document.pan_card} target="_blank" rel="noreferrer" className="text-blue-600 underline">View</a> : "-"} />
              <DetailRow label="Aadhar Card" value={selectedEmployee.employee?.document?.aadhar_card ? <a href={selectedEmployee.employee.document.aadhar_card} target="_blank" rel="noreferrer" className="text-blue-600 underline">View</a> : "-"} />
              <DetailRow label="Passport" value={selectedEmployee.employee?.document?.passport ? <a href={selectedEmployee.employee.document.passport} target="_blank" rel="noreferrer" className="text-blue-600 underline">View</a> : "-"} />
              <DetailRow label="Driving Licence" value={selectedEmployee.employee?.document?.driving_licence ? <a href={selectedEmployee.employee.document.driving_licence} target="_blank" rel="noreferrer" className="text-blue-600 underline">View</a> : "-"} />
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <ShieldCheck className="h-4 w-4 text-blue-600" /> Assigned Permissions
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedEmployee.user.permissions && selectedEmployee.user.permissions.length > 0 ? (
                selectedEmployee.user.permissions.map((perm: string) => (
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
      </DialogContent>
    </Dialog>
  )
}