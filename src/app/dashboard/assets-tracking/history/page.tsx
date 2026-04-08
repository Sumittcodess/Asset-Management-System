"use client"

import React, { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ChevronLeft, Search, Download, FileText } from "lucide-react"
import { format } from "date-fns"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchAssetsHistoryAction } from "@/action/AssestAction"

export default function AssetHistoryPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const assetId = searchParams.get("id")

  const [history, setHistory] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  useEffect(() => {
    async function getHistory() {
      if (!assetId) {
        router.push("/dashboard/assets-tracking")
        return
      }
      try {
        const response = await fetchAssetsHistoryAction(assetId)
        setHistory(response || [])
      } catch (error) {
        toast.error("Failed to load history")
      } finally {
        setIsLoading(false)
      }
    }
    getHistory()
  }, [assetId, router])

  const filteredData = history.filter((item) => {
    const query = searchQuery.toLowerCase()
    return (
      item.projectId?.projectName?.toLowerCase().includes(query) ||
      item.toUserId?.firstName?.toLowerCase().includes(query) ||
      item.toUserId?.lastName?.toLowerCase().includes(query)
    )
  })

  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 px-6 py-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Assignment History</h1>
            <p className="text-slate-500 text-sm">Review asset movements and custodian logs.</p>
          </div>
        </div>
        <Button variant="outline" className="gap-2 text-slate-600 border-slate-200">
          <Download className="h-4 w-4" /> Export Data
        </Button>
      </div>

      <div className="bg-white p-4 border rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search project or Receiver..."
            className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 rounded-md w-full"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
          />
        </div>
        <div className="text-sm text-slate-500 font-medium">
          Total Records: <span className="text-slate-900">{filteredData.length}</span>
        </div>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700">Project</TableHead>
              <TableHead className="font-semibold text-slate-700">Assigned By</TableHead>
              <TableHead className="font-semibold text-slate-700">Receiver</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Date Assigned</TableHead>
              <TableHead className="font-semibold text-slate-700 text-right">Return Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500">
                  No matching history records found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((item) => (
                <TableRow key={item._id} className="hover:bg-slate-50/30 transition-colors">
                  {/* 1. Project */}
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-600">
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      {item.projectId?.projectName || "Direct Issue"}
                    </div>
                  </TableCell>

                  {/* 2. Assigned By */}
                  <TableCell className="text-slate-600">
                    {item.assignedBy?.firstName} {item.assignedBy?.lastName}
                  </TableCell>

                  {/* 3. Receiver */}
                  <TableCell>
                    <div className="font-semibold text-blue-700">
                      {item.toUserId?.firstName} {item.toUserId?.lastName}
                    </div>
                  </TableCell>

                  {/* 4. Status */}
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={`capitalize shadow-none px-2.5 py-0.5 rounded-full font-medium ${item.status === 'returned'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : 'bg-blue-50 text-blue-700 border-blue-100'
                        }`}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>

                  {/* 5. Date Assigned */}
                  <TableCell className="py-4">
                    <div className="font-medium text-slate-900">
                      {format(new Date(item.assignedAt), "MMM dd, yyyy")}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {format(new Date(item.assignedAt), "hh:mm a")}
                    </div>
                  </TableCell>

                  {/* 6. Return Date */}
                  <TableCell className="text-right text-slate-500">
                    {item.returnedAt ? (
                      <span className="text-emerald-600 font-medium">
                        {format(new Date(item.returnedAt), "MMM dd, yyyy")}
                      </span>
                    ) : (
                      <span className="italic text-slate-300"> - </span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between px-6 py-4 border-t bg-slate-50/30">
          <div className="text-sm text-slate-500">
            Page {currentPage} of {totalPages || 1}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}