import React from "react"
import { Wrench, Tag, MapPin, Building } from "lucide-react"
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
      <DialogContent className="sm:max-w-[450px] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white">
        <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
          <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 shadow-inner border border-blue-200">
            <Wrench className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <DialogTitle className="text-xl text-slate-900">{selectedAsset.name}</DialogTitle>
            <span className="text-sm font-medium text-slate-500 mt-0.5 font-mono">{selectedAsset.code}</span>
          </div>
          <div className="ml-auto pl-2">
            <Badge variant="outline" className={`px-3 py-1 capitalize whitespace-nowrap ${
                selectedAsset.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 
                selectedAsset.status === 'in_use' ? 'bg-blue-100 text-blue-800' : 
                selectedAsset.status === 'maintenance' ? 'bg-orange-100 text-orange-800' : 
                'bg-red-100 text-red-800'
              }`}>
              {selectedAsset.status.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 space-y-6 md:space-y-8">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Tag className="h-4 w-4 text-blue-600" /> General Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
              <DetailRow label="Asset Type" value={<span className="capitalize">{selectedAsset.type}</span>} />
              <DetailRow label="Category" value={<span className="capitalize">{selectedAsset.category}</span>} />
              <DetailRow label="Asset ID" value={<span className="font-mono text-slate-500">{selectedAsset._id}</span>} />
              <div className="md:col-span-2">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500 font-medium">Description</span>
                  <span className="text-sm font-medium text-slate-900 p-3 bg-slate-50 border border-slate-100 rounded-md">
                    {selectedAsset.description || "No description provided."}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <MapPin className="h-4 w-4 text-blue-600" /> Operational Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
              <div className="md:col-span-2">
                <DetailRow label="Project Site ID" value={<span className="font-mono text-slate-500">{selectedAsset.siteId || "Unassigned"}</span>} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
              <Building className="h-4 w-4 text-blue-600" /> Financial & Ownership
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <DetailRow label="Asset Value" value={`SAR ${Number(selectedAsset.value || 0).toLocaleString()}`} />
              <DetailRow label="Ownership Type" value={<span className="capitalize">{selectedAsset.ownership?.ownedBy}</span>} />
              <div className="md:col-span-2">
                <DetailRow label="Vendor / Supplier" value={selectedAsset.ownership?.vendor || "-"} />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}