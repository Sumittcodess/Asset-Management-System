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
    return { 
        success: false, 
        message: error?.response?.data?.message || error.message || 'Something went wrong during the update. Please try again.' 
    };
  }
}

export async function deleteFileAction(publicId: string) {
  try {
    const token = await getAccessCookie();

    // Axios allows sending a body in a DELETE request via the 'data' property in the config
    const result = await axiosInstance.delete('/delete', {
      data: { publicId },
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    }) as { success?: boolean; message?: string };

    // Depending on your axios interceptor, 'result' might already be the data payload
    if (result && (result.success === true || result as any === 'OK' || (result as any).status === 200)) {
        return { success: true, message: 'File deleted successfully' };
    }

    return { 
        success: true, // Fallback to true if no strict success flag is returned but no error was thrown
        message: 'File deleted successfully' 
    };
    
  } catch (error: any) {
    return { 
        success: false, 
        message: error?.response?.data?.message || error.message || 'Something went wrong while deleting. Please try again.' 
    };
  }
}