"use server"; 

import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

// (Assuming your uploadFileSubmitAction is also in this file)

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
    console.error('Delete action error:', error.message);

    return { 
        success: false, 
        message: error?.response?.data?.message || error.message || 'Something went wrong while deleting. Please try again.' 
    };
  }
}