"use client"

import React, { useState } from "react" 
import { Button } from "@/components/ui/button"
import { HistoryHeader } from "../_components/HistoryHeader"
import { HistorySearch } from "../_components/HistorySearch"
import { HistoryTable } from "../_components/HistoryTable"

export default function AssetHistoryClient({ initialHistory }: { initialHistory: any[] }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  const filteredData = initialHistory.filter((item) => {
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

  return (
    <div className="space-y-6 px-6 py-8">
      <HistoryHeader />
      
      <HistorySearch 
        query={searchQuery} 
        setQuery={(val) => { setSearchQuery(val); setCurrentPage(1); }} 
        totalRecords={filteredData.length} 
      />

      <div className="space-y-4">
        <HistoryTable data={paginatedData} />

        {/* Pagination Controls */}
        <div className="flex items-center justify-between px-6 py-4 border rounded-xl bg-white shadow-sm">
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