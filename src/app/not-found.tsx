"use client"

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ArrowLeft, Search, AlertCircle } from 'lucide-react'
import { Button } from "@/components/ui/button"



export default function NotFound() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 font-sans">
            <div className="max-w-2xl w-full text-center space-y-8">
                
                {/* Visual Section */}
                <div className="relative">
                    <h1 className="text-[150px] md:text-[200px] font-black text-slate-200 leading-none select-none">
                        404
                    </h1>
                </div>

                {/* Text Content */}
                <div className="space-y-3">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                        Page not found
                    </h2>
                    <p className="text-slate-500 text-lg max-w-md mx-auto">
                        Sorry, we couldn’t find the page you’re looking for. It might have been moved or deleted.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                    <Button 
                        variant="outline" 
                        onClick={() => router.back()}
                        className="w-full sm:w-auto h-12 px-8 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-100 font-bold gap-2 transition-all active:scale-95"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Go Back
                    </Button>
                    
                    <Link href="/" className="w-full sm:w-auto">
                        <Button className="w-full h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95">
                            <Home className="h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}