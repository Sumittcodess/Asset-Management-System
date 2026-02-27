"use client";
import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from 'next/navigation';
import { Toaster, toast } from 'sonner';
import loginSchema, { LoginFormType } from '@/schema/login-schema';
import { loginAction } from '@/action/login/login.action';

function Form() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<LoginFormType>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: 'john.doe@example.com',
            password: 'StrongPass@123'
        }
    });

    async function submitForm(data: LoginFormType) {
        // Call the Server Action
        const result = await loginAction(data);
        if (result.success) {
            toast.success(result.message || 'Login successful');
            router.push('/dashboard');
        } else {
            toast.error(result.message);
        }
    }

    return (
        <div>
            <Toaster position="top-center" richColors />

            <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
                {/* ... (Keep your existing JSX exactly as it was) ... */}
                
                {/* EMAIL FIELD */}
                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Email</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                                <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                            </svg>
                        </span>
                        <input
                            type="email"
                            disabled={isSubmitting}
                            {...register("email")}
                            placeholder="Enter your email address"
                            className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20 
                            ${errors.email ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                        />
                    </div>
                    {errors.email && <p className="mt-1 text-xs text-red-500 font-medium ml-1">{errors.email.message}</p>}
                </div>

                {/* PASSWORD FIELD */}
                <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Password</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z" clipRule="evenodd" />
                            </svg>
                        </span>
                        <input
                            type={showPassword ? "text" : "password"}
                            disabled={isSubmitting}
                            {...register("password")}
                            placeholder="••••••••••••"
                            className={`w-full pl-10 pr-10 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all outline-none focus:ring-2 focus:ring-blue-500/20 
                            ${errors.password ? 'border-red-500' : 'border-gray-200 focus:border-blue-500'}`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer outline-none"
                        >
                            {showPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /><path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 0 1 0-1.113ZM17.25 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z" clipRule="evenodd" /></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M3.53 2.47a.75.75 0 0 0-1.06 1.06l18 18a.75.75 0 1 0 1.06-1.06l-18-18ZM22.676 12.553a11.249 11.249 0 0 1-2.631 4.31l-3.099-3.099a5.25 5.25 0 0 0-6.71-6.71L7.759 4.577a11.217 11.217 0 0 1 4.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113Z" /><path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0 1 15.75 12ZM12.53 15.713l-4.243-4.244a3.75 3.75 0 0 0 4.243 4.243Z" /><path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 0 0-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.702 7.69 10.675 7.69 1.126 0 2.222-.162 3.248-.463l-3.197-3.197A5.254 5.254 0 0 1 6.75 12Z" /></svg>
                            )}
                        </button>
                    </div>
                    {errors.password && <p className="mt-1 text-xs text-red-500 font-medium ml-1">{errors.password.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#6383fa] hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all transform active:scale-[0.98]">
                    {isSubmitting ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    )
}

export default Form;