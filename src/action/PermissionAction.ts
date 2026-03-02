'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function fetchPermissionsAction() {
  try {
    const token = await getAccessCookie();
    
    const result = await axiosInstance.get('/permissions', {
        headers: {
            'Authorization': `Bearer ${token}`,
        }
    });

    return result; 
    
  } catch (error: any) {
    console.error("Fetch Permissions Error:", error.message);
    return { 
        success: false, 
        message: error.message || 'Failed to fetch permissions.',
        data: null
    };
  }
}