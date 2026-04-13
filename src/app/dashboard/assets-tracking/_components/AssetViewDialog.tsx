"use client"

import React from "react"
import { Wrench, Tag, MapPin, Building, FileText, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FetchedAssetItem } from "@/types/AssestType"

const DetailRow = ({ label, value }: { label: string, value?: React.ReactNode }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs text-slate-500 font-medium">{label}</span>
    <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
  </div>
)

interface AssetViewDialogProps {
  selectedAsset: FetchedAssetItem | null;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function AssetViewDialog({ selectedAsset, isOpen, setIsOpen }: AssetViewDialogProps) {
  if (!selectedAsset) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white border-none shadow-2xl rounded-xl">
        
        <DialogHeader className="px-6 py-7 border-b bg-slate-50 flex flex-row items-center gap-4">
          <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
            <Wrench className="h-6 w-6" />
          </div>

          <div className="flex flex-col">
            <DialogTitle className="text-xl font-bold text-slate-900">
              {selectedAsset.name}
            </DialogTitle>
            <span className="text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1.5 uppercase tracking-wide">
              <Tag className="h-3.5 w-3.5 shrink-0" /> Code: {selectedAsset.code}
            </span>
          </div>

          <div className="ml-auto pl-2">
            <Badge variant="outline" className={`px-3 py-1 rounded-full border-none capitalize shadow-sm ${
                selectedAsset.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 
                selectedAsset.status === 'in_use' ? 'bg-blue-100 text-blue-800' : 
                selectedAsset.status === 'maintenance' ? 'bg-orange-100 text-orange-800' : 
                'bg-red-100 text-red-800'
              }`}>
              {selectedAsset.status.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 space-y-8">

          {/* 1. General Identification Section */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Info className="h-4 w-4 text-blue-600" /> 1. Asset Identification & Type
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100 shadow-sm">
              <DetailRow label="System Asset ID" value={<span className="font-mono text-indigo-600">{selectedAsset._id}</span>} />
              <DetailRow label="Asset Category" value={<span className="capitalize">{selectedAsset.category}</span>} />
              <DetailRow label="Classification" value={<span className="capitalize">{selectedAsset.type}</span>} />
              <DetailRow label="Current Registry Status" value={<span className="capitalize">{selectedAsset.status.replace('_', ' ')}</span>} />
            </div>
          </section>

          {/* 2. Operational & Description Section */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <MapPin className="h-4 w-4 text-blue-600" /> 2. Operational Deployment
            </h3>
            <div className="space-y-5">
              <div className="px-1">
                 <DetailRow label="Assigned Project Site ID" value={<span className="font-mono text-slate-700">{selectedAsset.siteId || "Unassigned / In-Store"}</span>} />
              </div> 
            </div>
          </section>

          {/* 3. Financial & Ownership - The Blue Box Reference */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Building className="h-4 w-4 text-blue-600" /> 3. Financial & Ownership Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4 bg-blue-50/50 p-5 rounded-lg border border-blue-100">
              <DetailRow label="Evaluated Market Value" value={`SAR ${Number(selectedAsset.value || 0).toLocaleString()}`} />
              <DetailRow label="Ownership Classification" value={<span className="capitalize">{selectedAsset.ownership?.ownedBy}</span>} />
              <div className="md:col-span-2 border-t border-blue-100/50 pt-4 mt-2">
                <DetailRow label="Vendor / Supplier Source" value={selectedAsset.ownership?.vendor || "Direct Procurement"} />
              </div>
            </div>
          </section>

        </div>
      </DialogContent>
    </Dialog>
  )
}