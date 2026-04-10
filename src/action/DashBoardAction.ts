'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function fetchDashboardAction() {
    try {
        const token = await getAccessCookie();
        const result = await axiosInstance.get('/dashboard', {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        console.log('result: ', result);
        return result;
    } catch (error: any) {
        return { success: false, message: error.response?.data?.message || error.message };
    }
}