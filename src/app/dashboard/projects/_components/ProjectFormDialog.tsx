'use client';

import React, { useState } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, MapPin, Target, Loader2 } from 'lucide-react';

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

import { projectSchema } from '@/validation/ProjectFormSchema';
import TeamMemberSelect from './TeamMemberSelect';
import { useCreateProjectQuery } from '@/action/Tanstack/TanQuery/ProjectQuery';

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectFormDialogProps {
  onSuccess: () => void;
}

export default function ProjectFormDialog({ onSuccess }: ProjectFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { mutateAsync, isPending } = useCreateProjectQuery();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      projectName: '',
      clientName: '',
      startDate: '',
      endDate: '',
      teamMembers: '',
      projectStatus: 'not_started',
      address: {
        address_line_1: '',
        address_line_2: '',
        city: '',
        state: '',
        country: '',
        pincode: '',
        latitude: 0,
        longitude: 0,
        attendanceRadius: 100,
      },
    },
  });

  const onSubmit: SubmitHandler<ProjectFormValues> = async (data) => {
    try {
      const membersString = data.teamMembers || '';
      const payload = {
        ...data,
        teamMembers: membersString
          .split(',')
          .map((id: string) => id.trim())
          .filter((id: string) => id !== ''),
      };

      const response = await mutateAsync(payload);

      if (response?.success || response) {
        toast.success('Project created successfully!');
        setIsOpen(false);
        reset();
        onSuccess();
      } else {
        toast.error(response?.message || 'Failed to create project.');
      }
    } catch (error: any) {
      console.log('error: ', error);
      toast.error(
        error.response?.data?.message || error.message || 'An unexpected error occurred.'
      );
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
        <Button className="w-full md:w-auto gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-sm rounded-md h-10 px-5 font-bold transition-all">
          <Plus className="h-4 w-4" /> Create Project
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-[700px] max-h-[80vh] overflow-hidden flex flex-col p-0 border-none shadow-2xl rounded-xl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="px-6 py-5 border-b bg-white">
          <DialogTitle className="text-xl font-bold text-slate-900">Create New Project</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-6 flex-1 bg-slate-50/20">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 pb-4">
            {/* 1. Core Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg flex items-center gap-2 border border-blue-100/50">
                1. Core Project Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Project Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: ERP System"
                    {...register('projectName')}
                    className={
                      errors.projectName
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.projectName && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.projectName.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Client Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: Infosys"
                    {...register('clientName')}
                    className={
                      errors.clientName
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.clientName && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.clientName.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Start Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    {...register('startDate')}
                    className={
                      errors.startDate
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.startDate && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.startDate.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">End Date </Label>
                  <Input
                    type="date"
                    {...register('endDate')}
                    className={
                      errors.endDate
                        ? 'border-red-400 focus-visible:ring-red-400'
                        : 'border-slate-200'
                    }
                  />
                  {errors.endDate && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.endDate.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">Team Members </Label>
                  <Controller
                    control={control}
                    name="teamMembers"
                    render={({ field }) => (
                      <TeamMemberSelect
                        value={field.value || ''}
                        onChange={field.onChange}
                        error={!!errors.teamMembers}
                      />
                    )}
                  />
                  {errors.teamMembers && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.teamMembers.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Project Status <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="projectStatus"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger
                          className={errors.projectStatus ? 'border-red-400' : 'border-slate-200'}
                        >
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.projectStatus && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.projectStatus.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Address Details */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                2. Site Location Address
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Address Line 1 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="123 Main Street"
                    {...register('address.address_line_1')}
                    className={
                      errors.address?.address_line_1 ? 'border-red-400' : 'border-slate-200'
                    }
                  />
                  {errors.address?.address_line_1 && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.address_line_1.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Address Line 2 (Optional)
                  </Label>
                  <Input
                    placeholder="Apt 4B"
                    {...register('address.address_line_2')}
                    className="border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    City<span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="New York"
                    {...register('address.city')}
                    className={errors.address?.city ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.city && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.city.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    State <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="Michigan"
                    {...register('address.state')}
                    className={errors.address?.state ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.state && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.state.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Country <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="USA"
                    {...register('address.country')}
                    className={errors.address?.country ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.country && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.country.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-slate-700 font-semibold ml-0.5">
                    Pincode <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="400083"
                    {...register('address.pincode')}
                    className={errors.address?.pincode ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.pincode && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.pincode.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Attendance Settings */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/50">
                3. Geofencing & Attendance Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 ml-0.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <Label className="text-slate-700 font-semibold">Latitude</Label>
                  </div>
                  <Input
                    type="number"
                    step="any"
                    placeholder="40.7128"
                    {...register('address.latitude', { valueAsNumber: true })}
                    className={errors.address?.latitude ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.latitude && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.latitude.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 ml-0.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <Label className="text-slate-700 font-semibold">Longitude</Label>
                  </div>
                  <Input
                    type="number"
                    step="any"
                    placeholder="-74.0060"
                    {...register('address.longitude', { valueAsNumber: true })}
                    className={errors.address?.longitude ? 'border-red-400' : 'border-slate-200'}
                  />
                  {errors.address?.longitude && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.longitude.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 ml-0.5">
                    <Target className="h-3.5 w-3.5 text-slate-400" />
                    <Label className="text-slate-700 font-semibold">Radius (Mtrs)</Label>
                  </div>
                  <Input
                    type="number"
                    min="0"
                    onKeyDown={(e) => {
                      if (e.key === '-' || e.key === 'e') {
                        e.preventDefault();
                      }
                    }}
                    placeholder="100"
                    {...register('address.attendanceRadius', {
                      valueAsNumber: true,
                      min: { value: 0, message: 'Radius cannot be negative' },
                    })}
                    className={
                      errors.address?.attendanceRadius ? 'border-red-400' : 'border-slate-200'
                    }
                  />
                  {errors.address?.attendanceRadius && (
                    <span className="text-[11px] font-medium text-red-500 ml-0.5">
                      {errors.address.attendanceRadius.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-md font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
              >
                {isPending ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Creating Project...</span>
                  </div>
                ) : (
                  'Save Project Details'
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
