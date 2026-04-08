"use client"

import React, { useState, useEffect } from "react"
import { toast, Toaster } from "sonner"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

// Actions
import { fetchAssetsAction } from "@/action/AssestAction"

// Components
import AssetViewDialog from "./_components/AssetViewDialog"
import AssetTable from "./_components/AssetTable"
import AssetPagination from "./_components/AssetPagination"
import AssetFormDialog from "./_components/AssetFormDialog"
import { FetchedAssetItem } from "@/types/AssestType"
import { MetaData } from "@/types/UniversalType"

export default function AssetsPage() {
  const router = useRouter();
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [assets, setAssets] = useState<FetchedAssetItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>("")

  // Dialog States
  const [isViewDialogOpen, setIsViewDialogOpen] = useState<boolean>(false)
  const [selectedAsset, setSelectedAsset] = useState<FetchedAssetItem | null>(null)

  const fetchAssets = async (currentPage: number) => {
    try {
      setIsLoading(true);
      const response = await fetchAssetsAction(currentPage, limit) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;
      if (resData?.success || resData?.items) {
        setAssets(resData.data?.items || resData.items);
        setMeta(resData.data?.meta || resData.meta);
      } else {
        toast.error(resData?.message || "Failed to load assets.");
      }
    } catch (error) {
      toast.error("Could not load asset data.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleViewHistory = (asset: FetchedAssetItem) => {
    router.push(`/dashboard/assets-tracking/history?id=${asset._id}`);
  }

  useEffect(() => {
    fetchAssets(page);
  }, [page, limit])

  const filteredAssets = assets.filter((item) => {
    const query = searchQuery.toLowerCase();
    return item.name?.toLowerCase().includes(query) ||
      item.code?.toLowerCase().includes(query);
  })

  return (
    <div className="space-y-4 px-4 md:px-5 pb-10">
      <Toaster position="top-center" richColors />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 pt-5">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Asset Tracking</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor equipment, tools, and heavy machinery.</p>
        </div>
        <AssetFormDialog onSuccess={() => fetchAssets(page)} />
      </div>

      <AssetViewDialog
        selectedAsset={selectedAsset}
        isOpen={isViewDialogOpen}
        setIsOpen={setIsViewDialogOpen}
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by code or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 rounded-md w-full"
          />
        </div>
      </div>

      <div>
        <AssetTable
          isLoading={isLoading}
          filteredAssets={filteredAssets}
          onView={(asset) => { setSelectedAsset(asset); setIsViewDialogOpen(true); }}
          onHistory={handleViewHistory}
        />
        <AssetPagination
          isLoading={isLoading}
          meta={meta}
          page={page}
          limit={limit}
          onPrev={() => setPage(p => p - 1)}
          onNext={() => setPage(p => p + 1)}
        />
      </div>
    </div>
  )
}