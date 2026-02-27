"use server"; 

import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

interface UploadResponse {
  success: boolean;
  message?: string;
  data?: string; // Assuming the API returns the file URL as a string in `data`
}

export async function uploadFileSubmitAction(formData: FormData) {
  try {
    const token = await getAccessCookie();

    // Send the FormData securely to your backend API
    const result = await axiosInstance.post('/upload', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data', // Axios usually handles the boundary automatically, but it's safe to declare
      }
    }) as UploadResponse;

    if (result.success === true) {
      return { 
          success: true, 
          data: result.data, 
          message: result.message || 'File uploaded successfully' 
      };
    } else {
      return { 
          success: false, 
          message: result.message || 'Failed to upload file.' 
      };
    }
    
  } catch (error: any) {
    console.error('Upload error:', error.message);

    return { 
        success: false, 
        message: error.message || 'Something went wrong during the upload. Please try again.' 
    };
  }
}