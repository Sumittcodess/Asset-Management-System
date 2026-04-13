"use client"

import React, { useState, useEffect } from "react"
import { toast } from "sonner"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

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
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);
  const [assets, setAssets] = useState<FetchedAssetItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>("")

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

  useEffect(() => {
    fetchAssets(page);
  }, [page, limit])

  const filteredAssets = assets.filter((item) => {
    const query = searchQuery.toLowerCase();
    return item.name?.toLowerCase().includes(query) ||
      item.code?.toLowerCase().includes(query);
  })

  return (
    /* Standardized Page Layout */
    <div className="space-y-6 px-4 md:px-6 pb-5 font-sans"> 
      
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Asset Tracking</h1>
          <p className="text-slate-500 text-sm mt-1">Registry for equipment, tools, and machinery assets.</p>
        </div>
        <AssetFormDialog onSuccess={() => fetchAssets(page)} />
      </div>

      <AssetViewDialog
        selectedAsset={selectedAsset}
        isOpen={isViewDialogOpen}
        setIsOpen={setIsViewDialogOpen}
      />

      {/* 2. Filter & Search Bar Section */}
     
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by code or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-blue-500 focus:bg-white transition-all rounded-lg w-full h-10 text-sm"
          />
        </div>

      {/* 3. Data Presentation Layer */}
      <div className="space-y-4">
        <AssetTable
          isLoading={isLoading}
          filteredAssets={filteredAssets}
          onView={(asset) => { setSelectedAsset(asset); setIsViewDialogOpen(true); }}
        />
        
        {/* Standardized Pagination Spacing */}
        <div className="pt-2">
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
    </div>
  )
}