'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

// Accept page and limit
export async function fetchEmployeesAction(page: number = 1, limit: number = 10) {
    try {
        const token = await getAccessCookie();

        // Add page and limit as query parameters
        const result = await axiosInstance.get(`/employee-user?page=${page}&limit=${limit}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });

        return result;

    } catch (error: any) {
        console.error("Fetch Error:", error.message);
        return { success: false, message: 'Failed to fetch employees.', data: null };
    }
}

