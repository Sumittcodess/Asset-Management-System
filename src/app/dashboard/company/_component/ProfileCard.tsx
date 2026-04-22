'use client';

import UserInfoAction from '@/action/UserInfoAction';
import { Edit3, Loader2, Mail, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function ProfileCard() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      designation: '',
    },
  });

  const watchedName = watch(['firstName', 'lastName']);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await UserInfoAction();
        if ('firstName' in response && response.firstName) {
          const data = {
            firstName: response.firstName,
            lastName: response.lastName,
            designation: response.userType,
            email: (response as any).email || 'n/a',
          };
          reset(data);
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [reset]);

  const onSubmit = async (data: any) => {
    console.log('Updated Data:', data);
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-12 flex justify-center items-center shadow-sm">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto px-3 ml-3 max-w-6xl bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden hover:shadow-lg group">
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* HEADER */}
        <div className="h-8 relative">
          {/* Edit Toggle */}
          <div className="absolute top-4 right-4">
            {!isEditing ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200"
              >
                {' '}
                <Edit3 className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setIsEditing(false);
                }}
                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* CONTENT */}
        <div className="pb-6 px-6 space-y-5">
          {/* NAME + ROLE */}
          <div className="flex  items-start justify-between gap-4">
            <div className="flex flex-col md:flex-row justify-around gap-2 items-center">
              <h2 className="text-2xl font-bold text-slate-900">
                {/* {watchedName[0]} {watchedName[1]} */} Account Details
              </h2>

              {/* <div className="flex items-center gap-1.5 bg-blue-50 w-fit px-2 py-0.5 rounded-md border border-blue-100 mt-2">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">
                  {watch('designation') || 'System User'}
                </span>
              </div> */}
            </div>

            {/* <div className="h-11 w-11 rounded-xl bg-slate-50 flex items-center justify-center border">
              <Building2 className="h-5 w-5 text-slate-400" />
            </div> */}
          </div>

          {/* FORM */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[10px] font-bold text-slate-400 uppercase">First Name</Label>
                <Input
                  {...register('firstName')}
                  disabled={!isEditing}
                  className={`h-9 text-sm ${
                    !isEditing ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : ''
                  }`}
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</Label>
                <Input
                  {...register('lastName')}
                  disabled={!isEditing}
                  className={`h-9 text-sm ${
                    !isEditing ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : ''
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] font-bold text-slate-400 uppercase">
                Official Email
              </Label>
              <div className="relative">
                <Input
                  {...register('email')}
                  disabled
                  className="h-9 text-sm bg-slate-50 text-slate-400 pr-8 cursor-not-allowed"
                />
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-300" />
              </div>
            </div>

            {/* BUTTON ONLY IN EDIT MODE */}
            {isEditing && (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 font-bold gap-2"
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Saving...' : 'Update Profile'}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProfileCard;
