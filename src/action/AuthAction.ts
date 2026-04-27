'use server';

import axiosInstance from '@/utils/axios';

export async function setPasswordAction(data: { token: string; password: string }) {
  try {
    const res = await axiosInstance.post('/auth/set-password', data);

    // ✅ DO NOT USE res.data
    return res;
  } catch (error: any) {
    console.log('ERROR:', error);

    return {
      success: false,
      message: error.message || 'Something went wrong',
    };
  }
}
