"use client"

import React, { useEffect, useState } from 'react'
import { useForm } from "react-hook-form"
import { Loader2, User, ShieldCheck, Building2, Edit3, Save, X, Mail } from 'lucide-react'
import { toast } from "sonner"
import UserInfoAction from '@/action/UserInfoAction';
import { UserProfile } from '@/types/UserInfoType';

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function ProfileCard() {
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(true)

    // 1. Initialize Form
    const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm({
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            designation: ""
        }
    })

    // Watch values for the Avatar initials display
    const watchedName = watch(["firstName", "lastName"]);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await UserInfoAction();
                if ('firstName' in response && response.firstName) {
                    const data = {
                        firstName: response.firstName,
                        lastName: response.lastName,
                        designation: response.userType,
                        email: (response as any).email || "n/a"
                    }
                    reset(data);
                }
            } catch (error) {
                console.error("Failed to fetch user profile:", error);
            } finally {
                setLoading(false)
            }
        }
        fetchUserData();
    }, [reset])

    const onSubmit = async (data: any) => {
        // Form logic is currently a placeholder
        setIsEditing(false);
    }

    if (loading) {
        return (
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-12 flex justify-center items-center shadow-sm">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            </div>
        )
    }

    const initials = `${watchedName[0]?.charAt(0) || ""}${watchedName[1]?.charAt(0) || ""}`.toUpperCase();

    return (
        <div className="mx-auto px-4  w-full max-w-6xl py-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-lg group">
            <form onSubmit={handleSubmit(onSubmit)}>
                {/* Top Accent Header */}
                <div className="h-20 relative">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,_white_1px,_transparent_0)] [background-size:12px_12px]" />
                    
                    <div className="absolute -bottom-10 left-6">
                        <div className="h-24 w-24 rounded-2xl bg-white p-1.5 shadow-md">
                            <div className="h-full w-full rounded-xl bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100 flex items-center justify-center text-blue-600 font-extrabold text-2xl tracking-tighter">
                                {initials || <User className="h-10 w-10" />}
                            </div>
                        </div>
                    </div>

                    {/* Edit / Actions Toggle */}
                    <div className="absolute top-4 right-4">
                        {!isEditing ? (
                            <Button 
                                type="button" 
                                size="sm"
                                onClick={() => setIsEditing(true)}
                                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 gap-2 shadow-none"
                            >
                                <Edit3 className="h-4 w-4" />
                            </Button>
                        ) : (
                            <Button 
                                type="button" 
                                size="sm"
                                onClick={() => setIsEditing(false)}
                                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 gap-2 shadow-none"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>

                {/* Profile Info & Form */}
                <div className="pt-14 pb-6 px-6 space-y-5">
                    {!isEditing ? (
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-none">
                                    {watchedName[0]} {watchedName[1]}
                                </h2>
                                <div className="flex items-center gap-1.5 bg-blue-50 w-fit px-2 py-0.5 rounded-md border border-blue-100 mt-2">
                                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">
                                        {watch("designation") || 'System User'}
                                    </span>
                                </div>
                            </div>
                            <div className="shrink-0 h-11 w-11 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 transition-colors group-hover:bg-blue-50">
                                 <Building2 className="h-5 w-5 text-slate-400 group-hover:text-blue-500" />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-[10px] uppercase font-bold text-slate-400">First Name</Label>
                                    <Input {...register("firstName")} className="h-9 text-sm focus-visible:ring-blue-600 border-slate-200" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[10px] uppercase font-bold text-slate-400">Last Name</Label>
                                    <Input {...register("lastName")} className="h-9 text-sm focus-visible:ring-blue-600 border-slate-200" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-400">Official Email</Label>
                                <div className="relative">
                                    <Input 
                                        {...register("email")} 
                                        disabled 
                                        className="h-9 text-sm bg-slate-50 border-slate-200 text-slate-400 pr-8 cursor-not-allowed opacity-70" 
                                    />
                                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-300" />
                                </div>
                            </div>

                            {/* CONTAINER FOR HOVER TOOLTIP */}
                            <div className="relative group/tooltip pt-1">
                                <Button 
                                    type="button" 
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 font-bold gap-2"
                                >
                                    <Save className="h-4 w-4" />
                                    Update Profile
                                </Button>

                                {/* THE TOOLTIP COMPONENT */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/tooltip:block bg-slate-900 text-white text-[10px] font-bold py-1.5 px-3 rounded whitespace-nowrap shadow-2xl z-50">
                                    Coming Soon
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {!isEditing && (
                        <div className="mt-4 h-1.5 w-12 bg-slate-100 rounded-full group-hover:w-full group-hover:bg-blue-500/20 transition-all duration-500" />
                    )}
                </div>
            </form>
        </div>
    )
}

export default ProfileCard