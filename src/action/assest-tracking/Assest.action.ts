'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createAssetAction(data: any) {
  try {
    console.log('getting inside the function')
    const token = await getAccessCookie();
    console.log('getting token:', token)
    const result = await axiosInstance.post('/assets', data, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Create Asset Result:', result);
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || error.message };
  }
}