import React from "react"
import { Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FetchedEmployeeItem } from "@/types/EmployeeType"

interface EmployeeTableProps {
  isLoading: boolean;
  filteredEmployees: FetchedEmployeeItem[];
  onView: (employee: FetchedEmployeeItem) => void;
  getInitials: (first?: string, last?: string) => string;
}


export default function EmployeeTable({ isLoading, filteredEmployees, onView, getInitials }: EmployeeTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-t-xl shadow-sm overflow-hidden flex flex-col">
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
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading employees...</TableCell></TableRow>
            ) : filteredEmployees.length > 0 ? (
              // FIXED: typed 'item' properly
              filteredEmployees.map((item: FetchedEmployeeItem) => (
                <TableRow key={item.user._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      {item.employee?.image ? ( 
                        <img src={item.employee.image} alt="avatar" className="h-10 w-10 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">
                          <Briefcase className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 text-[14px]">#{item.user._id.slice(-5).toUpperCase()}</span>
                        <span className="text-[13px] text-slate-500 mt-0.5">{item.user.firstName} {item.user.lastName}</span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4 align-top pt-5">
                    <span className="text-[13px] text-slate-600 mt-0.5">{item.employee?.designation || "N/A"}</span>
                  </TableCell>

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

                  <TableCell className="py-4 align-top pt-5">
                    <span className="font-semibold text-slate-700 text-[14px] whitespace-nowrap">
                      {Number(item.employee?.salary?.basic_salary || 0).toLocaleString()}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 align-top pt-5">
                    <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent whitespace-nowrap ${item.user.userType === "ADMIN" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${item.user.userType === "ADMIN" ? "bg-blue-500" : "bg-emerald-500"}`} />
                      <span className="capitalize">{item.user.userType.toLowerCase()}</span>
                    </Badge>
                  </TableCell>

                  <TableCell className="py-4 text-right align-top pt-4">
                    <Button variant="outline" size="sm" onClick={() => onView(item)} className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm">
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">No employees found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}