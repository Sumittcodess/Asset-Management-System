"use server";

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function fetchAttendanceAction(id: null | String = null, startDate: null | String = null, endDate: null | String = null, page: number = 1, limit: number = 10) {
    try {
        const token = await getAccessCookie();
        const result = await axiosInstance.get(`/attendance/user?userId=${id}&startDate=${startDate}&endDate=${endDate}&page=${page
            }&limit=${limit}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return result.data;
    } catch (error: any) {
        return { success: false, message: error.response?.data?.message || error.message };
    }
}
wwwwwwwwww