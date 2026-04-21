'use client';

import React, { useState, useEffect } from 'react';
import { useForm, SubmitHandler, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Loader2,
  Building2,
  MapPin,
  PhoneCall,
  Globe,
  ShieldCheck,
  Target,
  RefreshCw,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

import { CompanyFormValues, companySchema } from '@/validation/CompanyFormSchema';
import { uploadFileSubmitAction } from '@/action/UploadAction';
import { ApiResponse } from '@/types/Index';

// --- ADDED TANSTACK HOOKS ---
import { useCompanyQuery, useUpdateCompanyQuery } from '@/action/Tanstack/TanQuery/CompanyQuery';

export default function CompanyForm() {
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const { data: companyData, isLoading: isInitialLoading } = useCompanyQuery();
  const { mutateAsync: updateCompany, isPending: isUpdating } = useUpdateCompanyQuery();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    reset,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      companyName: '',
      logoUrl: '',
      address: [
        {
          country: '',
          state: '',
          city: '',
          address_line_1: '',
          address_line_2: '',
          pincode: '',
          latitude: '',
          longitude: '',
          attendanceRadius: '',
          isDefault: true,
        },
      ],
      contactDetails: { email: '', phone: '', website: '' },
      supportDetails: { supportEmail: '', supportPhone: '' },
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'address' });
  const addressValues = watch('address');

  useEffect(() => {
    if (companyData && Array.isArray(companyData) && companyData.length > 0) {
      reset(companyData[0]);
    }
  }, [companyData, reset]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading('logo');
    try {
      const response = (await uploadFileSubmitAction(formData)) as ApiResponse<string>;
      if (response.success && response.data) {
        setValue('logoUrl', response.data, { shouldValidate: true });
        toast.success('Logo uploaded!');
      } else {
        toast.error(response.message || 'Upload failed');
      }
    } catch (err) {
      toast.error('Upload failed.');
    } finally {
      setUploading(null);
    }
  };

  const onSubmit: SubmitHandler<CompanyFormValues> = async (formData) => {
    try {
      const response = (await updateCompany(formData)) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;

      if (response.success) {
        toast.success('All settings updated successfully!');
        setIsEditing(false);
      } else {
        toast.error(resData?.message || 'Mandatory fields missing.');
      }
    } catch (error: any) {
      console.log('submit error: ', error);
      toast.error('An unexpected error occurred.');
    }
  };

  if (isInitialLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-8 bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative"
      >
        <div className="border-b border-slate-100 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Company Settings</h1>
            <p className="text-slate-500 text-sm">All organization fields are mandatory.</p>
          </div>

          {!isEditing ? (
            <Button
              type="button"
              onClick={() => setIsEditing(true)}
              className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 gap-2 shadow-none"
            >
              <Edit3 className="h-4 w-4" /> Edit Profile
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsEditing(false);
                reset();
              }}
              className="text-slate-500 hover:text-red-600 font-medium"
            >
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
          )}
        </div>

        <fieldset disabled={!isEditing || isUpdating} className="space-y-10 disabled:opacity-100">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md flex items-center gap-2">
              <Building2 className="h-4 w-4" /> 1. General Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <Label>Company Name</Label>
                  <span className="text-red-500">*</span>
                </div>
                <Input
                  placeholder="ABC Pvt Ltd"
                  {...register('companyName')}
                  className={errors.companyName ? 'border-red-400 focus-visible:ring-red-400' : ''}
                />
                {errors.companyName && (
                  <span className="text-[11px] font-medium text-red-500">
                    {errors.companyName.message}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <Label>Company Logo</Label>
                  <span className="text-red-500">*</span>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="file"
                    className="h-9 text-xs"
                    onChange={handleFileUpload}
                    disabled={!isEditing}
                  />
                </div>
                {errors.logoUrl && (
                  <span className="text-[11px] font-medium text-red-500">
                    {errors.logoUrl.message}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* --- 2. COMPANY ADDRESSES --- */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-blue-50/50 p-2 rounded-md">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-2 px-1">
                <MapPin className="h-4 w-4" /> 2. Company Addresses
              </h3>
              {isEditing && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 border-blue-200 text-blue-600 bg-white"
                  onClick={() =>
                    append({
                      country: '',
                      state: '',
                      city: '',
                      address_line_1: '',
                      address_line_2: '',
                      pincode: '',
                      latitude: '',
                      longitude: '',
                      attendanceRadius: '',
                      isDefault: false,
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Address
                </Button>
              )}
            </div>

            {!isEditing ? (
              <div className="border rounded-lg overflow-hidden border-slate-200">
                <Table>
                  <TableHeader className="bg-slate-50 font-bold">
                    <TableRow>
                      <TableHead className="text-xs text-slate-500 uppercase">
                        Address Name
                      </TableHead>
                      <TableHead className="text-xs text-slate-500 uppercase">
                        Full Address Details
                      </TableHead>
                      <TableHead className="text-xs text-slate-500 uppercase text-right pr-6">
                        Default Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {addressValues.map((addr, idx) => (
                      <TableRow key={idx} className="hover:bg-transparent">
                        <TableCell className="font-bold text-slate-900 py-4">
                          Address {idx + 1}
                        </TableCell>
                        <TableCell className="text-slate-600 text-sm">{`${addr.address_line_1}, ${addr.address_line_2}, ${addr.city}, ${addr.state}, ${addr.country}, ${addr.pincode}`}</TableCell>
                        <TableCell className="text-right pr-6">
                          {addr.isDefault && (
                            <Badge className="bg-emerald-600 px-3 py-1 rounded-full text-[10px]">
                              Default
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="space-y-6">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="p-4 border border-slate-200 rounded-lg bg-white space-y-4 relative group"
                  >
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        Address Entry #{index + 1}
                      </span>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Label>Address Line 1</Label>
                          <span className="text-red-500">*</span>
                        </div>
                        <Input
                          {...register(`address.${index}.address_line_1`)}
                          className={
                            errors.address?.[index]?.address_line_1
                              ? 'border-red-400 focus-visible:ring-red-400'
                              : ''
                          }
                        />
                        {errors.address?.[index]?.address_line_1 && (
                          <span className="text-[11px] font-medium text-red-500">
                            {errors.address[index].address_line_1.message}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Label>Address Line 2</Label>
                          <span className="text-red-500">*</span>
                        </div>
                        <Input
                          {...register(`address.${index}.address_line_2`)}
                          className={
                            errors.address?.[index]?.address_line_2
                              ? 'border-red-400 focus-visible:ring-red-400'
                              : ''
                          }
                        />
                        {errors.address?.[index]?.address_line_2 && (
                          <span className="text-[11px] font-medium text-red-500">
                            {errors.address[index].address_line_2.message}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <Label>City</Label>
                            <span className="text-red-500">*</span>
                          </div>
                          <Input
                            {...register(`address.${index}.city`)}
                            className={
                              errors.address?.[index]?.city
                                ? 'border-red-400 focus-visible:ring-red-400'
                                : ''
                            }
                          />
                          {errors.address?.[index]?.city && (
                            <span className="text-[11px] font-medium text-red-500">
                              {errors.address[index].city.message}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <Label>State</Label>
                            <span className="text-red-500">*</span>
                          </div>
                          <Input
                            {...register(`address.${index}.state`)}
                            className={
                              errors.address?.[index]?.state
                                ? 'border-red-400 focus-visible:ring-red-400'
                                : ''
                            }
                          />
                          {errors.address?.[index]?.state && (
                            <span className="text-[11px] font-medium text-red-500">
                              {errors.address[index].state.message}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <Label>Pincode</Label>
                            <span className="text-red-500">*</span>
                          </div>
                          <Input
                            {...register(`address.${index}.pincode`)}
                            className={
                              errors.address?.[index]?.pincode
                                ? 'border-red-400 focus-visible:ring-red-400'
                                : ''
                            }
                          />
                          {errors.address?.[index]?.pincode && (
                            <span className="text-[11px] font-medium text-red-500">
                              {errors.address[index].pincode.message}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <Label>Country</Label>
                            <span className="text-red-500">*</span>
                          </div>
                          <Input
                            {...register(`address.${index}.country`)}
                            className={
                              errors.address?.[index]?.country
                                ? 'border-red-400 focus-visible:ring-red-400'
                                : ''
                            }
                          />
                          {errors.address?.[index]?.country && (
                            <span className="text-[11px] font-medium text-red-500">
                              {errors.address[index].country.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-3 rounded-md border border-slate-200">
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] text-blue-600 font-bold uppercase">
                          Latitude *
                        </Label>
                        <Input
                          step="any"
                          {...register(`address.${index}.latitude`)}
                          className={
                            errors.address?.[index]?.latitude
                              ? 'border-red-400 focus-visible:ring-red-400'
                              : ''
                          }
                        />
                        {errors.address?.[index]?.latitude && (
                          <span className="text-[10px] font-medium text-red-500">
                            {errors.address[index].latitude.message}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] text-blue-600 font-bold uppercase">
                          Longitude *
                        </Label>
                        <Input
                          step="any"
                          {...register(`address.${index}.longitude`)}
                          className={
                            errors.address?.[index]?.longitude
                              ? 'border-red-400 focus-visible:ring-red-400'
                              : ''
                          }
                        />
                        {errors.address?.[index]?.longitude && (
                          <span className="text-[10px] font-medium text-red-500">
                            {errors.address[index].longitude.message}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] text-blue-600 font-bold uppercase">
                          Radius (M) *
                        </Label>
                        <Input
                          {...register(`address.${index}.attendanceRadius`)}
                          className={
                            errors.address?.[index]?.attendanceRadius
                              ? 'border-red-400 focus-visible:ring-red-400'
                              : ''
                          }
                        />
                        {errors.address?.[index]?.attendanceRadius && (
                          <span className="text-[10px] font-medium text-red-500">
                            {errors.address[index].attendanceRadius.message}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {errors.address?.message && (
                  <p className="text-[11px] text-red-500 font-bold mt-1 text-center">
                    {errors.address.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* --- 3. CONTACT & SUPPORT --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md flex items-center gap-2">
                <Globe className="h-4 w-4" /> 3. Contact Details
              </h3>
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Label>Official Email</Label>
                    <span className="text-red-500">*</span>
                  </div>
                  <Input
                    {...register('contactDetails.email')}
                    className={
                      errors.contactDetails?.email
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : ''
                    }
                  />
                  {errors.contactDetails?.email && (
                    <span className="text-[11px] font-medium text-red-500">
                      {errors.contactDetails.email.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Label>Phone</Label>
                    <span className="text-red-500">*</span>
                  </div>
                  <Input
                    {...register('contactDetails.phone')}
                    className={
                      errors.contactDetails?.phone
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : ''
                    }
                  />
                  {errors.contactDetails?.phone && (
                    <span className="text-[11px] font-medium text-red-500">
                      {errors.contactDetails.phone.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Label>Website</Label>
                    <span className="text-red-500">*</span>
                  </div>
                  <Input
                    {...register('contactDetails.website')}
                    className={
                      errors.contactDetails?.website
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : ''
                    }
                  />
                  {errors.contactDetails?.website && (
                    <span className="text-[11px] font-medium text-red-500">
                      {errors.contactDetails.website.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider bg-blue-50/50 p-2 rounded-md flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> 4. Support Details
              </h3>
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Label>Support Email</Label>
                    <span className="text-red-500">*</span>
                  </div>
                  <Input
                    {...register('supportDetails.supportEmail')}
                    className={
                      errors.supportDetails?.supportEmail
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : ''
                    }
                  />
                  {errors.supportDetails?.supportEmail && (
                    <span className="text-[11px] font-medium text-red-500">
                      {errors.supportDetails.supportEmail.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    <Label>Support Phone</Label>
                    <span className="text-red-500">*</span>
                  </div>
                  <Input
                    {...register('supportDetails.supportPhone')}
                    className={
                      errors.supportDetails?.supportPhone
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : ''
                    }
                  />
                  {errors.supportDetails?.supportPhone && (
                    <span className="text-[11px] font-medium text-red-500">
                      {errors.supportDetails.supportPhone.message}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </fieldset>

        {isEditing && (
          <div className="flex justify-end pt-4 border-t gap-3 animate-in fade-in slide-in-from-bottom-2">
            <Button
              type="submit"
              disabled={isUpdating || !!uploading}
              className="bg-blue-600 hover:bg-blue-700 h-12 px-10 rounded-lg shadow-sm gap-2 text-white text-md"
            >
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save All Mandatory Settings
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
