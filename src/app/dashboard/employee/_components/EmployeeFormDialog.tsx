'use client';

import React, { useState } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Eye,
  EyeOff,
  Plus,
  Loader2,
  User,
  Landmark,
  IndianRupee,
  ShieldAlert,
  FileText,
} from 'lucide-react';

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

import { createEmployeeAction } from '@/action/EmployeeUserAction';
import {
  uploadFileSubmitAction,
  updateFileSubmitAction,
  deleteFileAction,
} from '@/action/UploadAction';
import { EmployeeSchema } from '@/validation/EmployeeFormSchema';
import { PermissionsData } from '@/types/EmployeeType';
import { ActionResponse } from '@/types/UniversalType';

type StaffFormValues = z.infer<typeof EmployeeSchema>;

interface EmployeeFormDialogProps {
  onSuccess: () => void;
  permissionsMap: PermissionsData;
}

export default function EmployeeFormDialog({ onSuccess, permissionsMap }: EmployeeFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const [documents, setDocuments] = useState<Record<string, string | null>>({
    pan_card: null,
    aadhar_card: null,
    passport: null,
    driving_licence: null,
    other_document: null,
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(EmployeeSchema),
    defaultValues: {
      user: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        userType: 'EMPLOYEE',
        permissions: [],
      },
      employee: {
        image: 'jjhjjkh',
        dateOfBirth: '',
        gender: 'male',
        designation: '',
        dateOfJoining: '',
        bankDetails: {
          account_holder_name: '',
          account_number: '',
          ifsc: '',
          account_type: 'Savings',
        },
        salary: {
          basic_salary: '',
          hra: '',
          da: '',
          special_allowance: '',
          ta: '',
          medical_allowance: '',
          epf: '',
          pt: '',
          tds: '',
        },
        document: {
          pan_card: '',
          aadhar_card: '',
          passport: '',
          driving_licence: '',
          other_document: '',
        },
      },
    },
  });

  // FILE HANDLERS
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: keyof typeof documents
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(fieldName as string);
    try {
      const response = (await uploadFileSubmitAction(formData)) as any;
      console.log('response: ', response);
      const resData = response?.data?.success !== undefined ? response.data : response;
      if (resData?.success && resData?.data) {
        setDocuments((prev) => ({ ...prev, [fieldName]: resData.data }));
        setValue(`employee.document.${fieldName}` as any, resData.data, { shouldValidate: true });
        toast.success('Document uploaded');
      }
    } catch (err) {
      toast.error('Upload failed');
    }
    setUploading(null);
  };

  const handleReuploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: keyof typeof documents
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    if (documents[fieldName]) formData.append('oldUrl', documents[fieldName]!);
    setUploading(fieldName as string);
    try {
      const response = (await updateFileSubmitAction(formData)) as any;
      const resData = response?.data?.success !== undefined ? response.data : response;
      if (resData?.success && resData?.data) {
        setDocuments((prev) => ({ ...prev, [fieldName]: resData.data }));
        setValue(`employee.document.${fieldName}` as any, resData.data, { shouldValidate: true });
        toast.success('File replaced!');
      }
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const handleDeleteFile = async (fieldName: keyof typeof documents) => {
    const fileUrl = documents[fieldName];
    if (!fileUrl) return;
    try {
      await deleteFileAction(fileUrl as any);
      setDocuments((prev) => ({ ...prev, [fieldName]: null }));
      setValue(`employee.document.${fieldName}` as any, '', { shouldValidate: true });
      toast.success('File removed!');
    } catch (err) {
      toast.error('Delete failed.');
    }
  };

  const onSubmit: SubmitHandler<StaffFormValues> = async (data) => {
    console.log('data: ', data);
    try {
      // Transformation to send profileImage instead of image
      const { image, ...restEmployee } = data.employee;
      const submissionData = {
        user: data.user,
        employee: {
          ...restEmployee,
          profileImage: image || 'jjhjjkh',
        },
      };

      const response = (await createEmployeeAction(submissionData)) as ActionResponse;
      console.log('submissionData: ', submissionData);
      console.log('response: ', response);
      if (response?.success) {
        toast.success('Staff member added successfully!');
        setIsOpen(false);
        reset();
        setDocuments({
          pan_card: null,
          aadhar_card: null,
          passport: null,
          driving_licence: null,
          other_document: null,
        });
        onSuccess();
      } else {
        toast.error(
          Array.isArray(response?.message)
            ? response.message[0]
            : response?.message || 'Check mandatory fields.'
        );
      }
    } catch (error: any) {
      toast.error('An unexpected error occurred.');
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          reset();
          setShowPassword(false);
          setDocuments({
            pan_card: null,
            aadhar_card: null,
            passport: null,
            driving_licence: null,
            other_document: null,
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md h-10 px-5 font-bold transition-all">
          <Plus className="h-4 w-4" /> Add Employee
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-[800px] max-h-[80vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="px-6 py-5 border-b bg-white">
          <DialogTitle className="text-xl font-bold text-slate-900">
            Add New Employee Profile
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg flex items-center gap-2 border border-blue-100/50">
                1. Profile Photo
              </h3>
              <div className="flex flex-col gap-1.5 px-1">
                <Label className="text-slate-700 font-semibold ml-0.5">Profile Photo</Label>
                <Input
                  type="file"
                  disabled
                  className="cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400"
                />
                <span className="text-[11px] text-slate-400 font-medium italic ml-0.5">
                  Profile image is set to default.
                </span>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                2. Primary User Account Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    First Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="John"
                    {...register('user.firstName')}
                    className={errors.user?.firstName ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.user?.firstName && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.user.firstName.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Last Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Wick"
                    {...register('user.lastName')}
                    className={errors.user?.lastName ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.user?.lastName && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.user.lastName.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Email Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="john.wick@company.com"
                    type="email"
                    {...register('user.email')}
                    className={errors.user?.email ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.user?.email && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.user.email.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Contact Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="9876543210"
                    {...register('user.phone')}
                    className={errors.user?.phone ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.user?.phone && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.user.phone.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    System Password <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      {...register('user.password')}
                      className={
                        errors.user?.password ? 'border-red-400 pr-10' : 'border-slate-200 pr-10'
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.user?.password && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.user.password.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                3. Employment Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Designation / Role <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: Site Engineer"
                    {...register('employee.designation')}
                    className="border-slate-200"
                  />
                  {errors.employee?.designation && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.employee.designation.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Gender <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="employee.gender"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Date of Birth <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    {...register('employee.dateOfBirth')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Joining Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    {...register('employee.dateOfJoining')}
                    className="border-slate-200"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                4. Bank Account Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">Account Holder Name</Label>
                  <Input
                    placeholder="As per bank records"
                    {...register('employee.bankDetails.account_holder_name')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">Account Number</Label>
                  <Input
                    placeholder="Enter Account Number"
                    {...register('employee.bankDetails.account_number')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">IFSC / Code</Label>
                  <Input
                    placeholder="SBIN0000123"
                    {...register('employee.bankDetails.ifsc')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Account Type</Label>
                  <Controller
                    control={control}
                    name="employee.bankDetails.account_type"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="border-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Savings">Savings Account</SelectItem>
                          <SelectItem value="Current">Current Account</SelectItem>
                          <SelectItem value="Salary">Salary Account</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                5. Salary Structure (SAR)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 px-1">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Basic Salary</Label>
                  <Input
                    placeholder="0.00"
                    {...register('employee.salary.basic_salary')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">HRA</Label>
                  <Input
                    placeholder="0.00"
                    {...register('employee.salary.hra')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">DA</Label>
                  <Input
                    placeholder="0.00"
                    {...register('employee.salary.da')}
                    className="border-slate-200"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                6. KYC & Identity Verification
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 px-1">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">PAN Card</Label>
                  {!documents.pan_card ? (
                    <Input
                      type="file"
                      onChange={(e) => handleFileUpload(e, 'pan_card')}
                      className={
                        errors.employee?.document?.pan_card ? 'border-red-400' : 'border-slate-200'
                      }
                    />
                  ) : (
                    <div className="flex justify-between items-center bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                      <span className="text-xs text-emerald-700 font-bold ml-1 flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> Ready
                      </span>
                      <div className="flex gap-3">
                        <label className="cursor-pointer text-blue-600 text-[10px] font-black uppercase tracking-wider">
                          Change
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => handleReuploadFile(e, 'pan_card')}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile('pan_card')}
                          className="text-red-500 text-[10px] font-black uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Aadhar Card</Label>
                  {!documents.aadhar_card ? (
                    <Input
                      type="file"
                      onChange={(e) => handleFileUpload(e, 'aadhar_card')}
                      className={
                        errors.employee?.document?.aadhar_card
                          ? 'border-red-400'
                          : 'border-slate-200'
                      }
                    />
                  ) : (
                    <div className="flex justify-between items-center bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                      <span className="text-xs text-emerald-700 font-bold ml-1 flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> Ready
                      </span>
                      <div className="flex gap-3">
                        <label className="cursor-pointer text-blue-600 text-[10px] font-black uppercase tracking-wider">
                          Change
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => handleReuploadFile(e, 'aadhar_card')}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile('aadhar_card')}
                          className="text-red-500 text-[10px] font-black uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">PASSPORT</Label>
                  {!documents.passport ? (
                    <Input
                      type="file"
                      onChange={(e) => handleFileUpload(e, 'passport')}
                      className={
                        errors.employee?.document?.passport ? 'border-red-400' : 'border-slate-200'
                      }
                    />
                  ) : (
                    <div className="flex justify-between items-center bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                      <span className="text-xs text-emerald-700 font-bold ml-1 flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> Ready
                      </span>
                      <div className="flex gap-3">
                        <label className="cursor-pointer text-blue-600 text-[10px] font-black uppercase tracking-wider">
                          Change
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => handleReuploadFile(e, 'passport')}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile('passport')}
                          className="text-red-500 text-[10px] font-black uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Driving License</Label>
                  {!documents.driving_licence ? (
                    <Input
                      type="file"
                      onChange={(e) => handleFileUpload(e, 'driving_licence')}
                      className={
                        errors.employee?.document?.driving_licence
                          ? 'border-red-400'
                          : 'border-slate-200'
                      }
                    />
                  ) : (
                    <div className="flex justify-between items-center bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                      <span className="text-xs text-emerald-700 font-bold ml-1 flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> Ready
                      </span>
                      <div className="flex gap-3">
                        <label className="cursor-pointer text-blue-600 text-[10px] font-black uppercase tracking-wider">
                          Change
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => handleReuploadFile(e, 'driving_licence')}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile('driving_licence')}
                          className="text-red-500 text-[10px] font-black uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">Other Documents</Label>
                  {!documents.other_document ? (
                    <Input
                      type="file"
                      onChange={(e) => handleFileUpload(e, 'other_document')}
                      className={
                        errors.employee?.document?.other_document
                          ? 'border-red-400'
                          : 'border-slate-200'
                      }
                    />
                  ) : (
                    <div className="flex justify-between items-center bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                      <span className="text-xs text-emerald-700 font-bold ml-1 flex items-center gap-1.5">
                        <FileText className="h-3 w-3" /> Ready
                      </span>
                      <div className="flex gap-3">
                        <label className="cursor-pointer text-blue-600 text-[10px] font-black uppercase tracking-wider">
                          Change
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => handleReuploadFile(e, 'other_document')}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDeleteFile('other_document')}
                          className="text-red-500 text-[10px] font-black uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg flex items-center gap-2 border border-blue-100/50">
                7. Permissions & System Access <span className="text-red-500">*</span>
              </h3>
              <Controller
                control={control}
                name="user.permissions"
                render={({ field }) => (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(permissionsMap).map(([category, perms]) => (
                      <div
                        key={category}
                        className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm"
                      >
                        <h4 className="font-bold text-[10px] uppercase tracking-widest text-slate-400 border-b pb-2 mb-3">
                          {category}
                        </h4>
                        <div className="flex flex-col gap-2">
                          {perms.map((perm) => (
                            <label
                              key={perm}
                              className="flex items-center gap-3 text-sm font-medium text-slate-600 cursor-pointer hover:text-blue-600 transition-colors"
                            >
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded accent-blue-600"
                                checked={field.value.includes(perm)}
                                onChange={(e) => {
                                  if (e.target.checked) field.onChange([...field.value, perm]);
                                  else
                                    field.onChange(field.value.filter((p: string) => p !== perm));
                                }}
                              />
                              {perm}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              />
              {errors.user?.permissions && (
                <span className="text-[11px] font-medium text-red-500 ml-0.5">
                  {errors.user.permissions.message}
                </span>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting || !!uploading}
                className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Processing profile...</span>
                  </div>
                ) : (
                  'Create Employee Profile'
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
