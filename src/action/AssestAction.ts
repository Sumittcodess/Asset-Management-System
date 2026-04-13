'use server';

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createAssetAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/assets', data, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('result: ', result);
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




export async function assignAssetAction(data: any) {
  try {
    const token = await getAccessCookie();
    const { assetId, ...body } = data;
    console.log('assetId: ', assetId);

    const result = await axiosInstance.post(
      `assets/${assetId}/assign`,
      body,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    return result;
  } catch (error: any) {
    console.error("Assign Asset Error Details:", error?.response?.data || error.message);
    return {
      success: false,
      message: error?.message
    };
  }
}


export async function deleteAssetAction(id: string) {
  console.log('id: ', id);
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.delete(`/assets/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return result
  } catch (error: any) {
    return { success: false, message: 'Failed to delete assets', data: null };
  }
}


export async function updateAssetAction(id: string, data: any) {
  console.log('data: ', data);
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.patch(`/assets/${id}`, data, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Update Response: ', result);
    return result;
  } catch (error: any) {
    return { success: false, message: 'Failed to update asset', data: null };
  }
}