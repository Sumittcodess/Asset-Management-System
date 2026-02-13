"use client";
import React from 'react'
import { IoIosMail } from "react-icons/io";
import { FaLock } from "react-icons/fa6";
import signInSchema from '@/validations/sign-schema';
import { zodResolver } from "@hookform/resolvers/zod";
import { SignFormType } from '@/validations/sign-schema';
import { useForm } from "react-hook-form";

function Form() {
    const { register, handleSubmit, formState } = useForm<SignFormType>({
        resolver: zodResolver(signInSchema)
    });

    const { errors } = formState;

    function submitForm(data: SignFormType) {
        console.log("Valid Data:", data);
    }
    return (
        <div>
            <form onSubmit={handleSubmit(submitForm)} className="space-y-5">

                {/* EMAIL FIELD */}
                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Email</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            {/* Mail Icon SVG */}
                            <IoIosMail />
                        </span>
                        <input
                            type="email"
                            {...register("email")}
                            placeholder="Enter your email address"
                            className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20 
                                          ${errors.email ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                        />
                    </div>
                    {errors.email && (
                        <p className="mt-1 text-xs text-red-500 font-medium ml-1">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                {/* PASSWORD FIELD */}
                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Password</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            {/* Lock Icon SVG */}
                            <FaLock />
                        </span>
                        <input
                            type="password"
                            {...register("password")}
                            placeholder="••••••••••••"
                            className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20 
                                          ${errors.password ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                        />
                    </div>
                    {errors.password && (
                        <p className="mt-1 text-xs text-red-500 font-medium ml-1">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    className="w-full bg-[#6383fa] hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all transform active:scale-[0.98]">
                    Login
                </button>
            </form>
        </div>
    )
}

export default Form
