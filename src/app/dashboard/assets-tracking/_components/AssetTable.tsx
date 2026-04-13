"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Wrench, History, Eye, Trash2, AlertTriangle, Loader2, Edit3, Save } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { FetchedAssetItem, AssetFormType } from "@/types/AssestType"
import { deleteAssetAction, updateAssetAction } from "@/action/AssestAction"
import { assetSchema } from "@/validation/AssestFormSchema"
import ProjectSearch from "../../assets-assignment/_components/ProjectSearch"

interface AssetTableProps {
  isLoading: boolean;
  filteredAssets: FetchedAssetItem[];
  onView: (asset: FetchedAssetItem) => void;
}

export default function AssetTable({ isLoading, filteredAssets, onView }: AssetTableProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [activeAsset, setActiveAsset] = useState<FetchedAssetItem | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Form Setup using AssetFormType
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<AssetFormType>({
    resolver: zodResolver(assetSchema),
  });

  // --- OPEN UPDATE MODAL & PRE-FILL ---
  const handleUpdateClick = (asset: FetchedAssetItem) => {
    setActiveAsset(asset);
    reset({
      name: asset.name,
      code: asset.code,
      type: asset.type,
      category: asset.category,
      status: asset.status,
      description: asset.description || "",
      value: asset.value,
      siteId: asset.siteId || "",
      ownership: {
        ownedBy: asset.ownership?.ownedBy || "company",
        vendor: asset.ownership?.vendor || ""
      }
    });
    setIsUpdateOpen(true);
  };

  // --- SUBMIT UPDATE ---
  const onUpdateSubmit = async (data: AssetFormType) => {
    if (!activeAsset) return;
    setIsActionLoading(true);

    try {
      const payload = { ...data };
      if (!payload.siteId || payload.siteId.trim() === "") {
        delete payload.siteId;
      }

      const response: any = await updateAssetAction(activeAsset._id, payload);
      console.log('response: ', response);

      if (response?.success === false) {
        toast.error(response.message || "Failed to update asset");
      } else {
        toast.success("Asset updated successfully");
        setIsUpdateOpen(false);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsActionLoading(false);
    }
  };

  // --- DELETE LOGIC ---
  const confirmDelete = async () => {
    if (!activeAsset) return;
    setIsActionLoading(true);
    try {
      const response: any = await deleteAssetAction(activeAsset._id);
      if (response.success) {
        toast.success(`Asset deleted successfully`);
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.message || "Failed to delete");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsActionLoading(false);
      setActiveAsset(null);
    }
  };

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col font-sans text-sm">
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
                <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-500"><Loader2 className="animate-spin inline mr-2" /> Loading assets...</TableCell></TableRow>
              ) : filteredAssets.map((item) => (
                <TableRow key={item._id} className="hover:bg-slate-50/50 border-b transition-colors">
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm"><Wrench className="h-5 w-5" /></div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{item.name}</span>
                        <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">{item.code}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-[14px] text-slate-700 font-medium capitalize">{item.type}</span>
                      <span className="text-[12px] text-slate-400 capitalize">{item.category}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                        ${item.status === 'available' ? 'bg-emerald-50 text-emerald-700' :
                        item.status === 'in_use' ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                      {item.status?.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-slate-700">SAR {Number(item.value || 0).toLocaleString()}</TableCell>
                  <TableCell className="py-4 pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild className="h-8 px-3 transition-all"><Link href={`/dashboard/assets-tracking/${item._id}`}><History className="h-3.5 w-3.5" />History</Link></Button>
                      <Button variant="outline" size="sm" onClick={() => onView(item)} className="h-8 px-3 transition-all"><Eye className="h-3.5 w-3.5" />View</Button>
                      <Button variant="outline" size="sm" onClick={() => handleUpdateClick(item)} className="h-8 px-3 text-green-600 border-green-200 hover:bg-green-50 transition-all"><Edit3 className="h-3.5 w-3.5" />Update</Button>
                      <Button variant="outline" size="sm" onClick={() => { setActiveAsset(item); setIsDeleteDialogOpen(true); }} className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 transition-all"><Trash2 className="h-3.5 w-3.5" />Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* --- UPDATE ASSET DIALOG (MATCHES CREATE FORM STRUCTURE) --- */}
      <Dialog open={isUpdateOpen} onOpenChange={setIsUpdateOpen}>
        <DialogContent
          className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="px-6 py-5 border-b bg-white">
            <DialogTitle className="text-xl font-bold text-slate-900">Update Asset Details</DialogTitle>
          </DialogHeader>

          <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
            <form id="update-asset-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-8 pb-4">

              {/* 1. Asset Details */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                  1. Core Asset Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label className="text-slate-700 font-semibold ml-0.5">Asset Name <span className="text-red-500">*</span></Label>
                    <Input {...register("name")} className={errors.name ? "border-red-400 focus-visible:ring-red-400" : "border-slate-200"} />
                    {errors.name && <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.name.message}</span>}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Asset Code <span className="text-red-500">*</span></Label>
                    <Input {...register("code")} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Asset Type <span className="text-red-500">*</span></Label>
                    <Controller control={control} name="type" render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tool">Tool</SelectItem>
                          <SelectItem value="machinery">Machinery</SelectItem>
                          <SelectItem value="vehicle">Vehicle</SelectItem>
                          <SelectItem value="electronic">Electronic</SelectItem>
                        </SelectContent>
                      </Select>
                    )} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Category <span className="text-red-500">*</span></Label>
                    <Input {...register("category")} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Status <span className="text-red-500">*</span></Label>
                    <Controller control={control} name="status" render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="in_use">In Use</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="retired">Retired</SelectItem>
                        </SelectContent>
                      </Select>
                    )} />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label className="text-slate-700 font-semibold ml-0.5">Asset Description</Label>
                    <textarea
                      rows={2}
                      {...register("description")}
                      className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Operational Details */}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                  2. Operational Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label className="text-slate-700 font-semibold ml-0.5">Project Name <span className="text-red-500">*</span></Label>
                    <Controller
                      control={control}
                      name="siteId"
                      render={({ field }) => (
                        <ProjectSearch
                          value={field.value || ""}
                          onChange={field.onChange}
                          error={!!errors.siteId}
                        />
                      )}
                    />
                    {errors.siteId && (
                      <span className="text-[11px] font-medium text-red-500 ml-0.5">{errors.siteId.message}</span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Asset Value (SAR) <span className="text-red-500">*</span></Label>
                    <Input type="number" {...register("value", { valueAsNumber: true })} className="border-slate-200" />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Owned By <span className="text-red-500">*</span></Label>
                    <Controller control={control} name="ownership.ownedBy" render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue placeholder="Ownership" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="company">Company Owned</SelectItem>
                          <SelectItem value="rented">Rented / Leased</SelectItem>
                          <SelectItem value="contractor">Sub-Contractor</SelectItem>
                        </SelectContent>
                      </Select>
                    )} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-slate-700 font-semibold ml-0.5">Vendor / Supplier</Label>
                    <Input {...register("ownership.vendor")} className="border-slate-200" />
                  </div>
                </div>
              </div>
            </form>
          </div>

          <DialogFooter className="px-6 py-4 border-t bg-white">
            <Button variant="ghost" onClick={() => setIsUpdateOpen(false)} className="font-semibold text-slate-500">Cancel</Button>
            <Button
              form="update-asset-form"
              type="submit"
              disabled={isActionLoading}
              className="bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] min-w-[160px]"
            >
              {isActionLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin h-5 w-5" />
                  <span>Saving...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Save className="h-5 w-5" />
                  <span>Save Asset Changes</span>
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- DELETE CONFIRMATION --- */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4 text-red-600"><AlertTriangle /></div>
            <DialogTitle className="text-center font-bold">Delete Asset</DialogTitle>
            <DialogDescription className="text-center">Are you sure you want to delete <strong>{activeAsset?.name}</strong>?</DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isActionLoading}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isActionLoading} className="bg-red-600">Yes, Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}