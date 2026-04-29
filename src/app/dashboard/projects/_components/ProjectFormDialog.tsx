'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useCreateProjectQuery } from '@/action/Tanstack/TanQuery/ProjectQuery';
import { projectSchema } from '@/validation/ProjectFormSchema';
import TeamMemberSelect from './TeamMemberSelect';

// ✅ IMPORT AUTOCOMPLETE COMPONENT
import GoogleAddressAutocomplete from '@/components/ui/GoogleAddressAutoComplete';

import MapPreview from '@/components/ui/MapPreview';
import { useWatch } from 'react-hook-form';

import { useLoadScript } from '@react-google-maps/api';

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectFormDialogProps {
  onSuccess: () => void;
}

export default function ProjectFormDialog({ onSuccess }: ProjectFormDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries: ['places'],
  });

  const { mutateAsync, isPending } = useCreateProjectQuery();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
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
  console.log('errors: ', errors);

  const lat = useWatch({ control, name: 'address.latitude' });
  const lng = useWatch({ control, name: 'address.longitude' });
  const radius = useWatch({ control, name: 'address.attendanceRadius' });
  // ✅ ADD HERE
  console.log('LAT LNG:', lat, lng);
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
      console.log('response: ', response);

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
                  <Label>Project Name *</Label>
                  <Input {...register('projectName')} />
                  {errors.projectName && (
                    <span className="text-red-500 text-xs">{errors.projectName.message}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Client Name *</Label>
                  <Input {...register('clientName')} />
                  {errors.clientName && (
                    <span className="text-red-500 text-xs">{errors.clientName.message}</span>
                  )}
                </div>

                <div>
                  <Label>Start Date *</Label>
                  <Input type="date" {...register('startDate')} />
                </div>

                <div>
                  <Label>End Date</Label>
                  <Input type="date" {...register('endDate')} />
                </div>

                <div className="md:col-span-2">
                  <Label>Team Members</Label>
                  <Controller
                    control={control}
                    name="teamMembers"
                    render={({ field }) => (
                      <TeamMemberSelect value={field.value || ''} onChange={field.onChange} />
                    )}
                  />
                </div>

                <div className="md:col-span-2">
                  <Label>Project Status *</Label>
                  <Controller
                    control={control}
                    name="projectStatus"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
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
                </div>
              </div>
            </div>

            {/* 2. Address Section */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                2. Site Location Address
              </h3>

              
              {/* ✅ AUTOCOMPLETE HERE */}
              {isLoaded && (
                <GoogleAddressAutocomplete
                  setValue={setValue}
                  error={!!errors.address?.address_line_1}
                />
              )}

              <Input {...register('address.address_line_2')} placeholder="Address Line 2" />
              <Input {...register('address.city')} placeholder="City" />
              <Input {...register('address.state')} placeholder="State" />
              <Input {...register('address.country')} placeholder="Country" />
              <Input {...register('address.pincode')} placeholder="Pincode" />
            </div>

            {/* 3. Geo Settings */}
            <div className="space-y-4 border-t pt-6">
              <h3>3. Geofencing Settings</h3>

              <div className="grid grid-cols-3 gap-4">
                <Input disabled {...register('address.latitude')} placeholder="Latitude" />
                <Input disabled {...register('address.longitude')} placeholder="Longitude" />
                <Input
                  type="number"
                  {...register('address.attendanceRadius', { valueAsNumber: true })}
                  placeholder="Radius"
                />
              </div>

              {/* ✅ MAP */}
              <MapPreview lat={lat} lng={lng} radius={radius} setValue={setValue} />
            </div>

            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : 'Create Project'}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
