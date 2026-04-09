import { FileText } from "lucide-react"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function HistoryTable({ data }: { data: any[] }) {
  return (
    <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Assigned By</TableHead>
            <TableHead>Receiver</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Return Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item._id}>
              <TableCell>{item.projectId?.projectName || "Direct Issue"}</TableCell>
              <TableCell>{item.assignedBy?.firstName} {item.assignedBy?.lastName}</TableCell>
              <TableCell className="font-semibold text-blue-700">{item.toUserId?.firstName} {item.toUserId?.lastName}</TableCell>
              <TableCell>
                <Badge variant="secondary" className={item.status === 'returned' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}>
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell>{format(new Date(item.assignedAt), "MMM dd, yyyy")}</TableCell>
              <TableCell className="text-right">{item.returnedAt ? format(new Date(item.returnedAt), "MMM dd, yyyy") : "-"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}