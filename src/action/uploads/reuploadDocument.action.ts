"use server"; 

import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

// (Assuming UploadResponse interface is already in this file)

export async function updateFileSubmitAction(formData: FormData) {
  try {
    const token = await getAccessCookie();

    // Send the FormData (which contains both the file and the publicId) to your backend
    const result = await axiosInstance.post('/update', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      }
    }) as { success: boolean; message?: string; data?: string };

    if (result.success === true) {
      return { 
          success: true, 
          data: result.data, 
          message: result.message || 'File updated successfully' 
      };
    } else {
      return { 
          success: false, 
          message: result.message || 'Failed to update file.' 
      };
    }
    
  } catch (error: any) {
    console.error('Update file error:', error.message);

    return { 
        success: false, 
        message: error?.response?.data?.message || error.message || 'Something went wrong during the update. Please try again.' 
    };
  }
}