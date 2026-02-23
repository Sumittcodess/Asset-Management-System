"use server"; 

import { LoginFormType } from '@/schema/login-schema';
import axiosInstance from '@/utils/axios';
import { setAccessCookie } from '@/utils/login-cookies';

interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken?: string;
    access_token?: string; 
  };
}

export async function loginAction(data: LoginFormType) {
  try {

    const result = await axiosInstance.post(process.env.LOGIN_API as string, data) as AuthResponse;

    if (result.success === true) {

      console.log('Login successful:', result.data?.accessToken);
      
      const token = result.data?.accessToken || result.data?.access_token;

      if (token) {
        await setAccessCookie(token); 
      }
      return { success: true, message: result.message };
    } else {
      return { success: false, message: result.message || 'Something went wrong. Please try again.' };
    }
    
  } catch (error: any) {
    console.error('Login error:', error.message);

    return { 
        success: false, 
        message: error.message || 'Something went wrong. Please try again.' 
    };
  }
}