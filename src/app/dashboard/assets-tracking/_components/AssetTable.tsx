"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Wrench, History, Eye, Trash2, AlertTriangle, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedAssetItem } from "@/types/AssestType"
import { toast } from "sonner"
import { deleteAssetAction } from "@/action/AssestAction" 

interface AssetTableProps {
  isLoading: boolean;
  filteredAssets: FetchedAssetItem[];
  onView: (asset: FetchedAssetItem) => void;
}

export default function AssetTable({ isLoading, filteredAssets, onView }: AssetTableProps) { 
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<{ id: string, name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openDeleteModal = (id: string, name: string) => {
    setAssetToDelete({ id, name });
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!assetToDelete) return;

    setIsDeleting(true);
    try {
      const response: any = await deleteAssetAction(assetToDelete.id);
      console.log('response: ', response);
      if (response.success === true) {
        toast.success(`Asset "${assetToDelete.name}" deleted successfully`);
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.message || "Failed to delete asset");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
      setAssetToDelete(null);
    }
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">Asset Info</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Type / Category</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Value</TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <span className="animate-pulse">Loading assets...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredAssets.length > 0 ? (
                filteredAssets.map((item: FetchedAssetItem) => (
                  <TableRow key={item._id} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">

                    {/* Asset Info */}
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                          <Wrench className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900 text-[14px]">{item.name}</span>
                          <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                            {item.code}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell className="py-4">
                      <div className="flex flex-col">
                        <span className="text-[14px] text-slate-700 font-medium capitalize">{item.type}</span>
                        <span className="text-[12px] text-slate-400 capitalize">{item.category}</span>
                      </div>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="py-4">
                      <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-0.5 text-[12px] border-transparent whitespace-nowrap
                        ${item.status === 'available' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          item.status === 'in_use' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                            item.status === 'maintenance' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                              'bg-red-50 text-red-700 border-red-100'}`}>
                        <span className="capitalize">{item.status?.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>

                    {/* Value */}
                    <TableCell className="py-4">
                      <span className="font-semibold text-slate-700 text-[14px]">
                        SAR {Number(item.value || 0).toLocaleString()}
                      </span>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="py-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="h-8 px-3 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all gap-1.5"
                        >
                          <Link href={`/dashboard/assets-tracking/${item._id}`}>
                            <History className="h-3.5 w-3.5" />
                            <span className="text-xs font-semibold">History</span>
                          </Link>
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(item)}
                          className="h-8 px-3 bg-white border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-all gap-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold">View</span>
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDeleteModal(item._id, item.name)}
                          className="h-8 px-3 bg-white border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all gap-1.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold">Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">No assets found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl text-slate-900">Are you sure you want to delete this asset?</DialogTitle>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={isDeleting}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 min-w-[100px]"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting
                </>
              ) : (
                "Yes, Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}