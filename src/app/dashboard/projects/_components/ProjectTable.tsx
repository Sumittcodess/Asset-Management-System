import React from "react"
import { Briefcase, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FetchedProjectItem } from "@/types/ProjectType"


interface ProjectTableProps {
  isLoading: boolean;
  filteredProjects: FetchedProjectItem[];
  onView: (project: FetchedProjectItem) => void;
  formatDate: (dateString?: string) => string;
}


export default function ProjectTable({ isLoading, filteredProjects, onView, formatDate }: ProjectTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-t-xl shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <Table className="min-w-[900px]">
          <TableHeader className="bg-slate-50 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Project Info</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Client</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Location</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Timeline</TableHead>
              <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading projects...</TableCell>
              </TableRow>
            ) : filteredProjects.length > 0 ? (
              // FIXED: typed 'item' properly
              filteredProjects.map((item: FetchedProjectItem) => (
                <TableRow key={item._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">
                  
                  {/* Project Info */}
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 text-[14px]">{item.projectName}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Client */}
                  <TableCell className="py-4 align-top pt-5">
                      <span className="text-[14px] text-slate-700 font-medium">{item.clientName}</span>
                  </TableCell>

                  {/* Location */}
                  <TableCell className="py-4 align-top pt-5">
                    <div className="flex flex-col text-slate-700">
                      <span className="text-[13px] font-medium">{item.address?.city || "-"}</span>
                      <span className="text-[12px] text-slate-500">{item.address?.country || "-"}</span>
                    </div>
                  </TableCell>

                  {/* Status Badge */}
                  <TableCell className="py-4 align-top pt-5">
                    <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent whitespace-nowrap
                      ${item.projectStatus === 'completed' ? 'bg-emerald-50 text-emerald-700' : 
                        item.projectStatus === 'in_progress' ? 'bg-blue-50 text-blue-700' : 
                        item.projectStatus === 'planning' ? 'bg-purple-50 text-purple-700' : 
                        'bg-red-50 text-red-700'}`}>
                      <span className="capitalize">{item.projectStatus?.replace('_', ' ')}</span>
                    </Badge>
                  </TableCell>

                  {/* Timeline */}
                  <TableCell className="py-4 align-top pt-4">
                    <div className="flex flex-col gap-1 whitespace-nowrap">
                      <span className="font-semibold text-slate-700 text-[13px]">
                        {formatDate(item.startDate)}
                      </span>
                      <div className="flex items-center gap-1 text-[12px] text-slate-500">
                          <Clock className="h-3 w-3" /> to {formatDate(item.endDate)}
                      </div>
                    </div>
                  </TableCell>

                  {/* Action */}
                  <TableCell className="py-4 text-right align-top pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onView(item)}
                      className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">No projects found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}