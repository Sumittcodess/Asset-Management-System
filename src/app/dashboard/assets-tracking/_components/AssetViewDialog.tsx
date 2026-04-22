'use client';

import React from 'react';
import { Wrench, Tag, MapPin, Building, FileText, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FetchedAssetItem, SelectedViewAsset } from '@/types/AssestType';

const DetailRow = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex flex-col gap-1 min-w-0">
    <span className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-tight truncate">
      {label}
    </span>
    <div className="text-sm font-semibold text-slate-900 break-words">{value || '-'}</div>
  </div>
);

interface AssetViewDialogProps {
  selectedAsset: SelectedViewAsset;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function AssetViewDialog({
  selectedAsset,
  isOpen,
  setIsOpen,
}: AssetViewDialogProps) {
  if (!selectedAsset) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white border-none shadow-2xl rounded-xl">
        {/* Header Section - Responsive Stack */}
        <DialogHeader className="px-5 py-6 md:px-6 md:py-7 border-b bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 shadow-inner border border-indigo-200">
              <Wrench className="h-5 w-5 md:h-6 md:w-6" />
            </div>

            <div className="flex flex-col min-w-0">
              <DialogTitle className="text-lg md:text-xl font-bold text-slate-900 truncate">
                {selectedAsset.name}
              </DialogTitle>
              <span className="text-xs md:text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1.5 uppercase tracking-wide truncate">
                <Tag className="h-3.5 w-3.5 shrink-0" /> Code: {selectedAsset.code}
              </span>
            </div>
          </div>

          <div className="sm:ml-auto">
            <Badge
              variant="outline"
              className={`px-3 py-1 rounded-full border-none capitalize shadow-sm  text-[10px] md:text-xs ${
                selectedAsset.status === 'available'
                  ? 'bg-emerald-100 text-emerald-800'
                  : selectedAsset.status === 'in_use'
                    ? 'bg-blue-100 text-blue-800'
                    : selectedAsset.status === 'maintenance'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-red-100 text-red-800'
              }`}
            >
              {selectedAsset.status.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 md:px-6 md:py-8 flex-1 space-y-8">
          {/* 1. Identification Section */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Info className="h-4 w-4 text-blue-600" /> 1. Asset Identification & Type
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <DetailRow
                label="Asset Category"
                value={<span className="capitalize">{selectedAsset.category}</span>}
              />
              <DetailRow
                label="Asset Type"
                value={<span className="capitalize">{selectedAsset.type}</span>}
              />
              <DetailRow
                label="Current Status"
                value={<span className="capitalize">{selectedAsset.status.replace('_', ' ')}</span>}
              />
            </div>
          </section>

          {/* 2. Operational Deployment */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <MapPin className="h-4 w-4 text-blue-600" /> 2. Operational Deployment
            </h3>
            <div className="space-y-6 px-1">
              <DetailRow
                label="Project Name"
                value={
                  <span className="font-mono text-slate-700 text-[14px] md:text-sm break-all">
                    {selectedAsset.siteId.projectName || 'Unassigned / In-Store'}
                  </span>
                }
              />
              {selectedAsset.description && (
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                    Description
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/50 p-3 rounded-lg border border-dashed border-slate-200">
                    {selectedAsset.description}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 3. Financial & Ownership Details */}
          <section className="pb-4">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Building className="h-4 w-4 text-blue-600" /> 3. Financial & Ownership Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4 bg-blue-50/50 p-5 rounded-xl border border-blue-100">
              <DetailRow
                label="Evaluated Market Value"
                value={
                  <span className="text-blue-700 font-bold">
                    SAR {Number(selectedAsset.value || 0).toLocaleString()}
                  </span>
                }
              />
              <DetailRow
                label="Ownership Type"
                value={<span className="capitalize">{selectedAsset.ownership?.ownedBy}</span>}
              />
              <div className="sm:col-span-2 border-t border-blue-100/50 pt-4 mt-2">
                <DetailRow
                  label="Vendor / Supplier Source"
                  value={selectedAsset.ownership?.vendor || 'Direct Procurement'}
                />
              </div>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
