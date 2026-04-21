"use server";

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function fetchReturnedRequestsAction() {
  try {
    const token = await getAccessCookie();

    const result = await axiosInstance.get(
      '/asset-assignments/requests/returned',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || error.message,
    };
  }
}

export async function approveReturnAction(id: string) {
  try {
    const token = await getAccessCookie();

    const res = await axiosInstance.patch(
      `/asset-assignments/${id}/approve-return`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data; // ✅ clean response
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || error.message,
    };
  }
}