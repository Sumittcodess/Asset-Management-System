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