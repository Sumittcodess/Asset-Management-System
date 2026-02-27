'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

// Accept page and limit
export async function fetchEmployeesAction(page: number = 1, limit: number = 10) {
    try {
        const token = await getAccessCookie();

        // Add page and limit as query parameters
        const response = await axiosInstance.get(`/employee-user?page=${page}&limit=${limit}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });

        // 🚨 CRITICAL FIX: Return response.data, NOT the whole response object
        // This ensures only clean, serializable JSON is sent back to the client.
        return response.data;

    } catch (error: any) {
        // Better error logging: catches the actual backend message if available
        const backendMessage = error.response?.data?.message || error.message;
        console.error("Fetch Error:", backendMessage);
        
        return { 
            success: false, 
            message: backendMessage || 'Failed to fetch employees.', 
            data: null 
        };
    }
}