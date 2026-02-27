"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast, Toaster } from "sonner"

import {
  Truck, Wrench, Hammer, HardHat, Search, Plus, MapPin,
  Calendar, Activity, Box, ChevronLeft, ChevronRight, Tag, Info, DollarSign, Building
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// Import your server actions (make sure the path is correct)
import { fetchAssetsAction } from "@/action/assest-tracking/fetchAssest.action";
import { createAssetAction } from "@/action/assest-tracking/Assest.action";

// ==========================================
// TYPES & SCHEMAS
// ==========================================

// Based exactly on your provided JSON
type FetchedAssetItem = {
  _id: string; // Assuming MongoDB id
  name: string;
  code: string;
  type: string;
  status: string;
  category: string;
  description: string;
  value: number;
  ownership: {
    ownedBy: string;
    vendor: string;
  };
  siteId?: string; // Optional
}

type MetaData = {
  page?: number;
  limit?: number;
  totalCount?: number;
  total_count?: number;
  total?: number;
  totalPages?: number;
  total_pages?: number;
}

interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}

// Zod schema matching your JSON
const assetSchema = z.object({
  name: z.string().min(1, "Required"),
  code: z.string().min(1, "Required"),
  type: z.string().min(1, "Required"),
  status: z.string().min(1, "Required"),
  category: z.string().min(1, "Required"),
  description: z.string().optional(),
  value: z.coerce.number().min(0, "Must be a positive number"), // coerce converts string to number
  ownership: z.object({
    ownedBy: z.string().min(1, "Required"),
    vendor: z.string().optional(),
  }),
  siteId: z.string().optional(), // Optional
})

type AssetFormValues = z.infer<typeof assetSchema>

export default function AssetsPage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [meta, setMeta] = useState<MetaData | null>(null);

  const [assets, setAssets] = useState<FetchedAssetItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState("")

  // Dialog States
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<FetchedAssetItem | null>(null)

  // ==========================================
  // FORM SETUP (With Exact Mock Default Values)
  // ==========================================
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<AssetFormValues>({
    defaultValues: {
      name: "Bosch Rotary Hammer",
      code: "AST-DRL-001",
      type: "tool",
      status: "available",
      category: "drilling",
      description: "string",
      value: 25000,
      ownership: { ownedBy: "company", vendor: "string" },
      siteId: ""
    },
    resolver: zodResolver(assetSchema),
  })

  // ==========================================
  // FETCH DATA
  // ==========================================
  const fetchAssets = async (currentPage: number) => {
    try {
      setIsLoading(true);
      const response = (await fetchAssetsAction(currentPage, limit)) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (resData?.success && resData?.data?.items) {
        setAssets(resData.data.items);
        setMeta(resData.data.meta);
      } else if (resData?.items) {
        setAssets(resData.items);
        setMeta(resData.meta);
      } else {
        toast.error(resData?.message || "Failed to load assets.");
      }
    } catch (error: unknown) {
      console.error("Failed to fetch assets:", error);
      toast.error("Could not load asset data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchAssets(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit])

  // ==========================================
  // FORM SUBMISSION
  // ==========================================
  const onSubmit: SubmitHandler<AssetFormValues> = async (data) => {
    try {
      // FIXED: Clean the payload before sending
      // If siteId is an empty string, delete the property so the backend doesn't try to parse an empty string as an ObjectId
      const payload = { ...data };
      if (!payload.siteId || payload.siteId.trim() === "") {
        delete payload.siteId;
      }

      const response = (await createAssetAction(payload)) as ActionResponse;
      if (response) {
        toast.success("Asset added successfully!");
        setIsAddDialogOpen(false);
        reset(); // Will reset back to defaultValues

        if (page === 1) fetchAssets(1);
        else setPage(1);
      } else {
        toast.error(response || "Failed to add asset. Please try again."  );
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast.error(errMessage);
    }
  }

  // ==========================================
  // UTILS & FILTERS
  // ==========================================
  const totalPages = meta?.totalPages || meta?.total_pages || 1;
  const totalCount = meta?.totalCount || meta?.total_count || meta?.total || 0;

  const handleNextPage = () => { if (page < totalPages) setPage(prev => prev + 1); }
  const handlePrevPage = () => { if (page > 1) setPage(prev => prev - 1); }

  const handleViewAsset = (asset: FetchedAssetItem) => {
    setSelectedAsset(asset);
    setIsViewDialogOpen(true);
  }

  const filteredAssets = assets.filter((item) => {
    const query = searchQuery.toLowerCase();
    return item.name?.toLowerCase().includes(query) ||
      item.code?.toLowerCase().includes(query) ||
      item.siteId?.toLowerCase().includes(query);
  })

  const DetailRow = ({ label, value }: { label: string, value?: string | number | React.ReactNode }) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-slate-500 font-medium">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value || "-"}</span>
    </div>
  )

  return (
    <div className="space-y-6 px-5 pb-10">
      <Toaster position="top-center" richColors />

      {/* Header & Add Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Asset Tracking</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor equipment, tools, and heavy machinery.</p>
        </div>

        {/* ADD ASSET DIALOG */}
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) reset(); // Reset form when closed
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
              <Plus className="h-4 w-4" /> Add Asset
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader className="px-6 py-4 border-b">
              <DialogTitle>Add New Asset</DialogTitle>
            </DialogHeader>

            <div className="overflow-y-auto px-6 py-4 flex-1">
              <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">

                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. Asset Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2 col-span-2">
                      <div className="flex items-center gap-1"><Label>Asset Name</Label><span className="text-red-500">*</span></div>
                      <Input placeholder="Ex: Bosch Rotary Hammer" {...register("name")} className={errors.name ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Asset Code</Label><span className="text-red-500">*</span></div>
                      <Input placeholder="Ex: AST-DRL-001" {...register("code")} className={errors.code ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Asset Type</Label><span className="text-red-500">*</span></div>
                      <Controller
                        control={control}
                        name="type"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={errors.type ? "border-red-500" : ""}><SelectValue placeholder="Select Type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="tool">Tool</SelectItem>
                              <SelectItem value="machinery">Machinery</SelectItem>
                              <SelectItem value="vehicle">Vehicle</SelectItem>
                              <SelectItem value="electronic">Electronic</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Category</Label><span className="text-red-500">*</span></div>
                      <Input placeholder="Ex: drilling" {...register("category")} className={errors.category ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Status</Label><span className="text-red-500">*</span></div>
                      <Controller
                        control={control}
                        name="status"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={errors.status ? "border-red-500" : ""}><SelectValue placeholder="Select Status" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="available">Available</SelectItem>
                              <SelectItem value="in_use">In Use</SelectItem>
                              <SelectItem value="maintenance">Maintenance</SelectItem>
                              <SelectItem value="retired">Retired</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="grid gap-2 col-span-2">
                      <Label>Description</Label>
                      <Input placeholder="Optional description" {...register("description")} />
                    </div>
                  </div>
                </div>

                {/* Operational Info */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Operational Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Current Site ID</Label></div>
                      <Input placeholder="Ex: SITE-A" {...register("siteId")} className={errors.siteId ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Asset Value (SAR)</Label><span className="text-red-500">*</span></div>
                      <Input type="number" placeholder="25000" {...register("value")} className={errors.value ? "border-red-500 focus-visible:ring-red-500" : ""} />
                    </div>

                    <div className="grid gap-2">
                      <div className="flex items-center gap-1"><Label>Owned By</Label><span className="text-red-500">*</span></div>
                      <Controller
                        control={control}
                        name="ownership.ownedBy"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className={errors.ownership?.ownedBy ? "border-red-500" : ""}><SelectValue placeholder="Ownership" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="company">Company</SelectItem>
                              <SelectItem value="rented">Rented / Leased</SelectItem>
                              <SelectItem value="contractor">Sub-Contractor</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label>Vendor / Supplier</Label>
                      <Input placeholder="Vendor name (Optional)" {...register("ownership.vendor")} />
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={isSubmitting} className="mt-6 w-full bg-blue-600 hover:bg-blue-700 h-12 text-md">
                  {isSubmitting ? "Adding Asset..." : "Save Asset"}
                </Button>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* VIEW ASSET DIALOG (READ ONLY) */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white">
          {selectedAsset && (
            <>
              <DialogHeader className="px-6 py-5 border-b bg-slate-50 flex flex-row items-center gap-4">
                <div className="h-14 w-14 shrink-0 rounded-xl bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 shadow-inner border border-blue-200">
                  <Wrench className="h-6 w-6" />
                </div>

                <div className="flex flex-col">
                  <DialogTitle className="text-xl text-slate-900">
                    {selectedAsset.name}
                  </DialogTitle>
                  <span className="text-sm font-medium text-slate-500 mt-0.5 font-mono">{selectedAsset.code}</span>
                </div>
                <div className="ml-auto pr-6">
                  <Badge variant="outline" className={`px-3 py-1 capitalize ${selectedAsset.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                      selectedAsset.status === 'in_use' ? 'bg-blue-100 text-blue-800' :
                        selectedAsset.status === 'maintenance' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                    }`}>
                    {selectedAsset.status.replace('_', ' ')}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="overflow-y-auto px-6 py-6 flex-1 space-y-8">
                {/* General Info */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <Tag className="h-4 w-4 text-blue-600" /> General Information
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                    <DetailRow label="Asset Type" value={<span className="capitalize">{selectedAsset.type}</span>} />
                    <DetailRow label="Category" value={<span className="capitalize">{selectedAsset.category}</span>} />
                    <div className="col-span-2">
                      <DetailRow label="Description" value={selectedAsset.description || "No description provided."} />
                    </div>
                  </div>
                </div>

                {/* Operational Details */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <MapPin className="h-4 w-4 text-blue-600" /> Operational Details
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                    <DetailRow label="Current Site ID" value={selectedAsset.siteId || "Unassigned"} />
                    {/* Placeholder for future assignment logic if needed */}
                    <DetailRow label="Assigned To" value="-" />
                  </div>
                </div>

                {/* Financial & Ownership */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b pb-2 mb-4">
                    <Building className="h-4 w-4 text-blue-600" /> Financial & Ownership
                  </h3>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <DetailRow label="Asset Value" value={`SAR ${Number(selectedAsset.value || 0).toLocaleString()}`} />
                    <DetailRow label="Ownership Type" value={<span className="capitalize">{selectedAsset.ownership?.ownedBy}</span>} />
                    <div className="col-span-2">
                      <DetailRow label="Vendor / Supplier" value={selectedAsset.ownership?.vendor || "-"} />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Styled Search Bar */}
      <div className="flex flex-col md:flex-row xl:flex-row justify-between items-start xl:items-center gap-5 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
        <div className="relative flex-grow md:flex-grow-0 md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by code, name, or site..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 shadow-sm rounded-md"
          />
        </div>
      </div>

      {/* ASSETS TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Asset Info</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Type / Category</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Site ID</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Value</TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-slate-500">Loading assets...</TableCell>
                </TableRow>
              ) : filteredAssets.length > 0 ? (
                filteredAssets.map((item) => (
                  <TableRow key={item._id || item.code} className="hover:bg-slate-50/50 border-b border-slate-100 transition-colors">

                    {/* Asset Info */}
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600">
                          <Wrench className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900 text-[14px]">{item.name}</span>
                          <span className="text-[13px] text-slate-500 mt-0.5 font-mono">{item.code}</span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Type / Category */}
                    <TableCell className="py-4 align-top pt-5">
                      <div className="flex flex-col">
                        <span className="text-[14px] text-slate-900 capitalize">{item.type}</span>
                        <span className="text-[13px] text-slate-500 mt-0.5 capitalize">{item.category}</span>
                      </div>
                    </TableCell>

                    {/* Site */}
                    <TableCell className="py-4 align-top pt-5">
                      <span className="text-[14px] text-slate-700 font-mono">{item.siteId || "-"}</span>
                    </TableCell>

                    {/* Status Badge */}
                    <TableCell className="py-4 align-top pt-5">
                      <Badge variant="outline" className={`gap-1.5 font-medium px-2.5 py-1 text-[13px] border-transparent 
                        ${item.status === 'available' ? 'bg-emerald-50 text-emerald-700' :
                          item.status === 'in_use' ? 'bg-blue-50 text-blue-700' :
                            item.status === 'maintenance' ? 'bg-orange-50 text-orange-700' :
                              'bg-red-50 text-red-700'}`}>
                        <span className="capitalize">{item.status?.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>

                    {/* Value */}
                    <TableCell className="py-4 align-top pt-5">
                      <span className="font-semibold text-slate-700 text-[14px]">
                        SAR {Number(item.value || 0).toLocaleString()}
                      </span>
                    </TableCell>

                    {/* Action */}
                    <TableCell className="py-4 text-right align-top pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewAsset(item)}
                        className="text-xs font-semibold h-8 px-4 bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
                      >
                        View
                      </Button>
                    </TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-slate-500">No assets found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* PAGINATION CONTROLS */}
        {
          !isLoading && meta && totalPages > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white">
              <span className="text-sm text-slate-500">
                Showing <span className="font-medium text-slate-900">{(page - 1) * limit + 1}</span> to{' '}
                <span className="font-medium text-slate-900">
                  {Math.min(page * limit, totalCount)}
                </span>{' '}
                of <span className="font-medium text-slate-900">{totalCount}</span> results
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevPage}
                  disabled={page === 1 || isLoading}
                  className="h-8 px-3 text-slate-600"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                </Button>

                <div className="text-sm font-medium text-slate-700 px-2">
                  Page {page} of {totalPages}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={page >= totalPages || isLoading}
                  className="h-8 px-3 text-slate-600"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )
        }
      </div>
    </div>
  )
}