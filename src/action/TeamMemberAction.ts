"use server"
import { TeamMemberAPIResponse } from '@/types/TeamMemberType';
import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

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