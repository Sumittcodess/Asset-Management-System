"use client"

import React, { useState, useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { FetchedAssetItem, AssetFormType } from "@/types/AssestType"
import { updateAssetAction } from "@/action/AssestAction"
import { assetSchema } from "@/validation/AssestFormSchema"
import ProjectSearch from "../../assets-assignment/_components/ProjectSearch"

interface AssetUpdateFormProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeAsset: FetchedAssetItem | null;
}

export default function AssetUpdateForm({ isOpen, setIsOpen, activeAsset }: AssetUpdateFormProps) {
  const [isActionLoading, setIsActionLoading] = useState(false);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<AssetFormType>({
    resolver: zodResolver(assetSchema),
  });

  // Sync form with activeAsset whenever it changes
  useEffect(() => {
    if (activeAsset) {
      reset({
        name: activeAsset.name,
        code: activeAsset.code,
        type: activeAsset.type,
        category: activeAsset.category,
        status: activeAsset.status,
        description: activeAsset.description || "",
        value: activeAsset.value,
        // Extract ID if siteId is an object, otherwise use string
        siteId: typeof activeAsset.siteId === 'object' && activeAsset.siteId !== null 
                ? (activeAsset.siteId as any)._id 
                : activeAsset.siteId || "",
        ownership: {
          ownedBy: activeAsset.ownership?.ownedBy || "company",
          vendor: activeAsset.ownership?.vendor || ""
        }
      });
    }
  }, [activeAsset, reset]);

  const onUpdateSubmit = async (data: AssetFormType) => {
    console.log('data: ', data);
    if (!activeAsset) return;
    setIsActionLoading(true);

    try {
    // const inputvalue = typeof data.siteId === 'string'
      //   ? data.siteId.split(',').map((val: string) => val.trim()).filter(Boolean)
      //   : [];

      // const AssetIdsArray = inputvalue.map((nameOrId: string) => {
      //   const match = activeAsset._id.find((m: any) => m.firstName === nameOrId);
      //   return match ? match._id : nameOrId;
      // });

      // const payload = {
      //   name: data.name,
      //   code: data.code,
      //   type: data.type,
      //   category: data.category,
      //   status: data.status,
      //   description: data.description || "",
      //   value: data.value,
      //   siteId: AssetIdsArray
      //   ownership: {
      //     ownedBy: data.ownership?.ownedBy || "company",
      //     vendor: data.ownership?.vendor || ""
      //   }
      // }

      const response: any = await updateAssetAction(activeAsset._id, data);
      console.log('response: ', response);

      if (response?.success === false) {
        toast.error(response.message || "Failed to update asset");
      } else {
        toast.success("Asset updated successfully");
        setIsOpen(false);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsActionLoading(false);
    }
  };

  if (!activeAsset) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        className="sm:max-w-[700px] w-[95vw] max-h-[90vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="px-6 py-5 border-b bg-white">
          <DialogTitle className="text-xl font-bold text-slate-900">Update Asset Details</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-4 md:px-6 py-6 flex-1 bg-slate-50/20">
          <form id="update-asset-form" onSubmit={handleSubmit(onUpdateSubmit)} className="grid gap-6 md:gap-8 pb-4">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                1. Core Asset Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">Asset Name <span className="text-red-500">*</span></Label>
                  <Input {...register("name")} className={errors.name ? "border-red-400" : "border-slate-200"} />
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
                    className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50 flex items-center gap-2">
                2. Operational Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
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

        <DialogFooter className="px-4 md:px-6 py-4 border-t bg-white flex flex-col-reverse md:flex-row gap-2">
          <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-semibold text-slate-500 w-full md:w-auto">Cancel</Button>
          <Button
            form="update-asset-form"
            type="submit"
            disabled={isActionLoading}
            className="bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] w-full md:min-w-[160px]"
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
  );
}