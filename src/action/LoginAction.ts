'use server';

import { LoginFormType } from '@/validation/LoginSchema';
import axiosInstance from '@/utils/axios';
import { setAccessCookie } from '@/utils/login-cookies';

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken?: string;
    access_token?: string;
    user?: {
      _id: string;
      name: string;
      email: string;
      userType: string;
    };
  };
}

export async function loginAction(data: LoginFormType) {
  try {
    const result = (await axiosInstance.post(`/auth`, data)) as AuthResponse;
    if (result.success && result?.data?.user?.userType === 'EMPLOYER') {
      const token = result.data?.accessToken || result.data?.access_token;

      if (token) {
        await setAccessCookie(token);
      }
      return { success: true, message: result.message };
    } else {
      return {
        success: false,
        message: result.message || 'Something went wrong. Please try again.',
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Something went wrong. Please try again.',
    };
  }
}
