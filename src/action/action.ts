"use server"; 

import { LoginFormType } from '@/schema/login-schema';
import axios from 'axios';
import { setAccessCookie } from '@/utils/login-cookies';

export async function loginAction(data: LoginFormType) {
  try {
    const response = await axios.post(process.env.LOGIN_API as string, data, {
      headers: { 'Content-Type': 'application/json' },
    });

    const result = response.data;

    if (result.success === true) {
      const token = result.data?.accessToken || result.access_token;

      if (token) {
        
        await setAccessCookie(token); 
      }
      return { success: true, message: result.message };
    } else {
      return { success: false, message: result.message || 'Invalid credentials' };
    }
    
  } catch (error) {
    console.error('Login error:', error);

    if (axios.isAxiosError(error) && error.response) {
        const result = error.response.data;
        return { 
            success: false, 
            message: result?.message || 'Invalid credentials' 
        };
    }

    return { success: false, message: 'Something went wrong. Please try again.' };
  }
}