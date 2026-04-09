"use client"

import React from "react"
// 1. Import Link from next/link
import Link from "next/link"
import { Wrench, History, Eye } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FetchedAssetItem } from "@/types/AssestType"

interface AssetTableProps {
  isLoading: boolean;
  filteredAssets: FetchedAssetItem[];
  onView: (asset: FetchedAssetItem) => void;
  onHistory?: (asset: FetchedAssetItem) => void; 
}

export default function AssetTable({ isLoading, filteredAssets, onView, onHistory }: AssetTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-t-xl shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <Table className="min-w-[900px]">
          <TableHeader className="bg-slate-50 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Asset Info</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Type / Category</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Value</TableHead>
              <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider px-6">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500">Loading assets...</TableCell></TableRow>
            ) : filteredAssets.length > 0 ? (
              filteredAssets.map((item: FetchedAssetItem) => (
                <TableRow key={item._id || item.code} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600"><Wrench className="h-5 w-5" /></div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 text-[14px]">{item.name}</span>
                        <span className="text-[13px] text-slate-500 mt-0.5 font-mono">{item.code}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex flex-col">
                      <span className="text-[14px] text-slate-900 capitalize">{item.type}</span>
                      <span className="text-[13px] text-slate-500 mt-0.5 capitalize">{item.category}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent whitespace-nowrap
                        ${item.status === 'available' ? 'bg-emerald-50 text-emerald-700' :
                        item.status === 'in_use' ? 'bg-blue-50 text-blue-700' :
                          item.status === 'maintenance' ? 'bg-orange-50 text-orange-700' : 'bg-red-50 text-red-700'}`}>
                      <span className="capitalize">{item.status?.replace('_', ' ')}</span>
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="font-semibold text-slate-700 text-[14px] whitespace-nowrap">
                      SAR {Number(item.value || 0).toLocaleString()}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-right px-6">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        asChild
                        className="text-xs font-semibold h-8 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
                      >
                        <Link href={`/dashboard/assets-tracking/${item._id}`}>
                          <History className="h-3.5 w-3.5 mr-1.5" /> History
                        </Link>
                      </Button>

                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => onView(item)} 
                        className="text-xs font-semibold h-8 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" /> View
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500">No assets found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}