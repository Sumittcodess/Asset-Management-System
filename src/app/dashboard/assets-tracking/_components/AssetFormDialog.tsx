"use client"

import React, { useState } from "react"
import { useForm, Controller, SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

import { createAssetAction } from "@/action/assest.action"

const assetSchema = z.object({
  name: z.string().min(1, "Required"),
  code: z.string().min(1, "Required"),
  type: z.string().min(1, "Required"),
  status: z.string().min(1, "Required"),
  category: z.string().min(1, "Required"),
  description: z.string().optional(),
  value: z.number().min(0, "Must be a positive number"),
  ownership: z.object({
    ownedBy: z.string().min(1, "Required"),
    vendor: z.string().optional(),
  }),
  siteId: z.string().optional(),
})

type AssetFormValues = z.infer<typeof assetSchema>

export default function AssetFormDialog({ onSuccess }: { onSuccess: () => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      name: "Bosch Rotary Hammer",
      code: "AST-DRL-001",
      type: "tool",
      status: "available",
      category: "drilling",
      description: "",
      value: 25000,
      ownership: { ownedBy: "company", vendor: "" },
      siteId: ""
    }
  })

  const onSubmit: SubmitHandler<AssetFormValues> = async (data) => {
    try {
      const payload = { ...data };
      if (!payload.siteId || payload.siteId.trim() === "") {
        delete payload.siteId;
      }

      const response = await createAssetAction(payload) as any;
      console.log("Create Asset Response:", response);
      if (response?.success === false) {
        toast.error(response?.message || "Failed to add asset.");
      } else {
        toast.success("Asset added successfully!");
        setIsOpen(false);
        reset();
        onSuccess();
      }
    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred.");
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) reset();
    }}>
      <DialogTrigger asChild>
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md">
          <Plus className="h-4 w-4" /> Add Asset
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-hidden flex flex-col p-0" onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Add New Asset</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-4 flex-1">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">

            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">1. Asset Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2 md:col-span-2">
                  <div className="flex items-center gap-1"><Label>Asset Name</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="Ex: Bosch Rotary Hammer" {...register("name")} className={errors.name ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Asset Code</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="Ex: AST-DRL-001" {...register("code")} className={errors.code ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Asset Type</Label><span className="text-red-500">*</span></div>
                  <Controller control={control} name="type" render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.type ? "border-red-500" : ""}><SelectValue placeholder="Select Type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tool">Tool</SelectItem>
                        <SelectItem value="machinery">Machinery</SelectItem>
                        <SelectItem value="vehicle">Vehicle</SelectItem>
                        <SelectItem value="electronic">Electronic</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Category</Label><span className="text-red-500">*</span></div>
                  <Input placeholder="Ex: drilling" {...register("category")} className={errors.category ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Status</Label><span className="text-red-500">*</span></div>
                  <Controller control={control} name="status" render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.status ? "border-red-500" : ""}><SelectValue placeholder="Select Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="in_use">In Use</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="retired">Retired</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
                </div>

                <div className="grid gap-2 md:col-span-2">
                  <Label>Description</Label>
                  <textarea
                    rows={2}
                    placeholder="Optional description"
                    {...register("description")}
                    className="flex min-h-[60px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Operational Info */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md">2. Operational Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Project Site ID</Label></div>
                  <Input placeholder="Ex: 64f12c9... (Optional)" {...register("siteId")} className={errors.siteId ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Asset Value (SAR)</Label><span className="text-red-500">*</span></div>
                  <Input type="number" placeholder="25000" {...register("value", { valueAsNumber: true })} className={errors.value ? "border-red-500 focus-visible:ring-red-500" : ""} />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center gap-1"><Label>Owned By</Label><span className="text-red-500">*</span></div>
                  <Controller control={control} name="ownership.ownedBy" render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={errors.ownership?.ownedBy ? "border-red-500" : ""}><SelectValue placeholder="Ownership" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="company">Company</SelectItem>
                        <SelectItem value="rented">Rented / Leased</SelectItem>
                        <SelectItem value="contractor">Sub-Contractor</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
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
  )
}