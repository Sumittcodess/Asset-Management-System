'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createEmployeeAction(data: any) {
    try {
        const token = await getAccessCookie();
        const result = await axiosInstance.post('/employee-user', data, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        return result;
    } catch (error: any) {

        return {
            success: false,
            message: error.message || 'Something went wrong. Please try again.'
        };
    }
}


export async function fetchEmployeesAction(page: number = 1, limit: number = 10) {
    try {
        const token = await getAccessCookie();
        const response = await axiosInstance.get(`/employee-user?page=${page}&limit=${limit}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            }
        });
        return response.data;

    } catch (error: any) {
        const backendMessage = error.response?.data?.message || error.message;
        return {
            success: false,
            message: backendMessage || 'Failed to fetch employees.',
            data: null
        };
    }
}

export async function updateEmployeesAction(id: string, data: any) {
    try {
        const token = await getAccessCookie();
        const response = await axiosInstance.patch(`/employee-user/${id}`, data, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log('update response: ', response);
        return response;

    } catch (error: any) {
        const backendMessage = error.response?.data?.message || error.message;
        return {
            success: false,
            message: backendMessage || 'Failed to fetch employees.',
            data: null
        };
    }
}