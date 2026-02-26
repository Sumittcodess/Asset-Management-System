// 'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";


export async function uploadFileSubmitAction(formData: FormData) {
    try {
        const token = await getAccessCookie();

        const result = await axiosInstance.post(
            `/upload`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        dynamicUrl=result.data
        return result.data;

    } catch (error: any) {
        console.error("FULL ERROR:", error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.message || error.message,
            data: null
        };
    }
}




