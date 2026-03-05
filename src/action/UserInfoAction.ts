"use server"

import { UserInfoAPIResponse } from '@/types/UserInfoType';
import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';
import { cookies } from 'next/headers';


export default async function UserInfoAction(): Promise<UserInfoAPIResponse> {
    const token = await getAccessCookie();
      const { data } = await axiosInstance.get(
      '/user',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    // console.log('response.data: ', data);
    return data;
}