"use server";

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";



export async function createProjectAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/projects', data, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return result;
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
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: 'Failed to fetch projects', data: null };
  }
}



export async function deleteProjectsAction(id: string) { 
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.delete(`/projects/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('result: ', result);
    return result.data || result;
  } catch (error: any) {
    console.log('error: ', error);
    return { success: false, message: 'Failed to delete projects', data: null };
  }
}


export async function updateProjectAction(id: string, data: any) {
  console.log('id: ', id);
  console.log('data: ',JSON.stringify(data));
  
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.patch(`/projects/${id}`, data, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('Update Response: ',result);
    return result.data || result;
  } catch (error: any) {
    return { success: false, message: 'Failed to update project', data: null };
  }
}