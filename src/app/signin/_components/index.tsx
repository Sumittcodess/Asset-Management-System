"use client";
import React from 'react';
import { FaLock } from "react-icons/fa6";
import { GrUserWorker } from "react-icons/gr";
import Form from './Form';
import Button from './Button';
import Image from 'next/image';
import construction from '@/assets/svg/construction-logo-design.svg';

export default function Index() {

    return (
        <div className="flex min-h-screen w-full bg-gray-100 font-sans">
            {/* Left Side - Blue Background */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#6383fa] relative flex-col justify-center px-16 text-white overflow-hidden">
                {/* <img src="\construction-logo-design.svg" alt="logo" /> */}
                <Image src={construction} alt="logo" width={600} height={600} />
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-[#f5f6fa]">
                <div className="w-full max-w-md rounded-3xl md:p-10 p-5">

                    {/* Header */}
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-15 h-15 rounded-xl bg-[#6383fa] text-white font-bold text-4xl mb-6 shadow-2xs shadow-[#879dec]">
                            <GrUserWorker />
                        </div>
                        <h2 className="text-2xl font-medium capitalize text-gray-700">Good to see you !!!</h2>
                    </div>

                    <Form />

                    {/* Social Login */}
                    {/* <div className="mt-8">
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-200"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase">Or login with</span>
                            <div className="flex-grow border-t border-gray-200"></div>
                        </div>

                        <Button />

                    </div> */}
                </div>
            </div>
        </div>
    );
}
