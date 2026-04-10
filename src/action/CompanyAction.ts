"use server";

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createCompanyAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/company', data, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || error.message };
  }
}


export async function fetchCompanyAction( ) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.get('/company', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || error.message };
  }
}
