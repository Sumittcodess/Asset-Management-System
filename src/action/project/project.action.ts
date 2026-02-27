import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function createProjectAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/projects', data, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || error.message };
  }
}