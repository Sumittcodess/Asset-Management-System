import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function HistoryTable({ data }: { data: any[] }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden font-sans">
      <Table>
        <TableHeader className="bg-slate-50 border-b border-slate-100">
          <TableRow className="hover:bg-transparent">
            <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">Project Site</TableHead>
            <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Assigned By</TableHead>
            <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Receiver</TableHead>
            <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
            <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Issue Date</TableHead>
            <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">Return Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((item) => (
              <TableRow key={item._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">
                <TableCell className="py-4 pl-6 font-semibold text-slate-900">
                  {item.projectId?.projectName || "Direct Issue"}
                </TableCell>
                <TableCell className="text-slate-600 font-medium">
                  {item.assignedBy?.firstName} {item.assignedBy?.lastName}
                </TableCell>
                <TableCell className="text-slate-600 font-medium">
                  {item.toUserId?.firstName} {item.toUserId?.lastName}
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                      ${item.status === 'active' 
                        ? 'bg-emerald-50 text-emerald-700' 
                        : item.status === 'rejected'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-blue-50 text-blue-700'}`}
                  >
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-600">
                  {format(new Date(item.assignedAt), "MMM dd, yyyy")}
                </TableCell>
                <TableCell className="text-right pr-6 font-medium text-slate-700">
                  {item.returnedAt ? format(new Date(item.returnedAt), "MMM dd, yyyy") : "-"}
                </TableCell>
              </TableRow>
            ))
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
  )
}