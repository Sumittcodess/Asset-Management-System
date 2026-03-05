"use server"
import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

export interface TeamMemberData {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface TeamMemberAPIResponse {
  success: boolean;
  message: string;
  data?: TeamMemberData[];
}

export async function fetchTeamMembersAction(searchTerm?: string): Promise<TeamMemberAPIResponse> {
    const token = await getAccessCookie();
    const url =  `/user/search?query=${searchTerm}` 
    const response: TeamMemberAPIResponse = await axiosInstance.get(url,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    console.log("API Response:", response);
    return response;
}