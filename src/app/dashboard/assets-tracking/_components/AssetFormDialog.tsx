'use client';

import React, { useState } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { createAssetAction } from '@/action/AssestAction';
import { assetSchema } from '@/validation/AssestFormSchema';
import { AssetFormType } from '@/types/AssestType';
import { ActionResponse } from '@/types/UniversalType';
import ProjectSearch from '@/custom-components/ProjectSearch';
import { useCreateAssetQuery } from '@/action/Tanstack/TanQuery/AssetQuery';

export default function AssetFormDialog({ onSuccess }: { onSuccess: () => void }) {
  const [isOpen, setIsOpen] = useState(false);

  const { mutateAsync, isPending } = useCreateAssetQuery();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AssetFormType>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      name: 'Bosch Rotary Hammer',
      code: 'AST-DRL-001',
      type: 'tool',
      status: 'available',
      category: 'drilling',
      description: '',
      value: 25000,
      ownership: { ownedBy: 'company', vendor: '' },
      siteId: '',
    },
  });
  console.log('errors: ', errors);

  const ownedByValue = watch('ownership.ownedBy');

  const onSubmit: SubmitHandler<AssetFormType> = async (data) => {
    try {
      const payload = { ...data };
      if (!payload.siteId || payload.siteId.trim() === '') {
        delete payload.siteId;
      }

      const response = await mutateAsync(payload);
      if (response?.success === false) {
        toast.error(response?.message || 'Failed to add asset.');
      } else {
        toast.success('Asset added successfully!');
        setIsOpen(false);
        reset();
        onSuccess();
      }
    } catch (error: any) {
      toast.error(error.message || 'An unexpected error occurred.');
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md h-10 px-5">
          <Plus className="h-4 w-4" /> Add Asset
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="px-6 py-5 border-b bg-white">
          <DialogTitle className="text-xl font-bold text-slate-900">Add New Asset</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
            {/* 1. Asset Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg flex items-center gap-2 border border-blue-100/50">
                1. Core Asset Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Asset Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: Bosch Rotary Hammer"
                    {...register('name')}
                    className={
                      errors.name ? 'border-red-400 focus-visible:ring-red-400' : 'border-slate-200'
                    }
                  />
                  {errors.name && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.name.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Asset Code</Label>
                  <Input
                    placeholder="Ex: AST-DRL-001"
                    {...register('code')}
                    className="border-slate-200"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Asset Type <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger
                          className={errors.type ? 'border-red-400' : 'w-full border-slate-200'}
                        >
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tool">Tool</SelectItem>
                          <SelectItem value="machinery">Machinery</SelectItem>
                          <SelectItem value="vehicle">Vehicle</SelectItem>
                          <SelectItem value="equipment">Equipment</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.type && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.type.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: drilling"
                    {...register('category')}
                    className={
                      errors.category
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.category && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.category.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">Asset Description</Label>
                  <textarea
                    rows={2}
                    placeholder="Optional description"
                    {...register('description')}
                    className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                  {errors.description && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.description.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Operational Details */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                2. Operational & Ownership Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Project Assignment <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="siteId"
                    render={({ field }) => (
                      <ProjectSearch
                        value={field.value || ''}
                        onChange={(val) => field.onChange(val)}
                        error={!!errors.siteId}
                      />
                    )}
                  />
                  {errors.siteId && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.siteId.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Asset Value (SAR) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="number"
                    placeholder="25000"
                    {...register('value', { valueAsNumber: true })}
                    className={
                      errors.value
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.value && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.value.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Owned By <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="ownership.ownedBy"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger
                          className={
                            errors.ownership?.ownedBy ? 'border-red-400' : 'border-slate-200'
                          }
                        >
                          <SelectValue placeholder="Ownership" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="company">Company Owned</SelectItem>
                          <SelectItem value="rented">Rented / Leased</SelectItem>
                          <SelectItem value="contractor">Sub-Contractor</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.ownership?.ownedBy && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.ownership.ownedBy.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Vendor / Supplier Name
                  </Label>
                  <Input
                    placeholder={
                      ownedByValue === 'company' ? 'N/A (Company Owned)' : 'Vendor name (Optional)'
                    }
                    {...register('ownership.vendor')}
                    disabled={ownedByValue === 'company'}
                    className={
                      errors.ownership?.vendor
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.ownership?.vendor && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.ownership.vendor.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Adding Asset...</span>
                  </div>
                ) : (
                  'Save Asset Details'
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
