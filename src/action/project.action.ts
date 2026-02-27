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

export async function fetchProjectsAction(page: number = 1, limit: number = 10) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.get(`/projects?page=${page}&limit=${limit}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log("Fetched Projects:", result); // Debug log
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: 'Failed to fetch projects', data: null };
  }
}