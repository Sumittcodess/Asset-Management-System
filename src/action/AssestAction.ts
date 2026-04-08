'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createAssetAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/assets', data, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || error.message };
  }
}



export async function fetchAssetsAction(page: number = 1, limit: number = 10) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.get(`/assets?page=${page}&limit=${limit}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: 'Failed to fetch assets', data: null };
  }
}



export async function fetchAssetsHistoryAction(assetId: string) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.get(`assets/${assetId}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: 'Failed to fetch assets', data: null };
  }
}