"use server"

import { UserInfoAPIResponse } from '@/types/UserInfoType';
import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';
import { cookies } from 'next/headers';


export async function UserInfoAction() {
  try {
    const token = await getAccessCookie();
    const response = await axiosInstance.get<UserInfoAPIResponse>(
      '/user',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    if(response?.data){
      console.log("User Info API Response:", response.data)
      return response.data;
    }else{
      console.error("Error fetching user profile:");
      return {
        success: false,
        message: 'Failed to fetch user profile.',
        data: null
      };
    }
}catch
  (error: any) { 
    console.error("User Info Action Error:", error.message);
    return {
      success: false,
      message: error.message || 'Failed to fetch user info.',
      data: null
    };
  }
}

export default UserInfoAction;