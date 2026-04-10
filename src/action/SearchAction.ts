"use server"

import { SearchAssetAPIResponse } from '@/types/AssestType';
import { TeamMemberAPIResponse } from '@/types/TeamMemberType';
import axiosInstance from '@/utils/axios';
import { getAccessCookie } from '@/utils/login-cookies';

export async function fetchTeamMembersAction(searchTerm?: string): Promise<TeamMemberAPIResponse> {
    const token = await getAccessCookie();
    const url = `/user/search?query=${searchTerm}`
    const response: TeamMemberAPIResponse = await axiosInstance.get(url,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response;
}



export async function SearchAssetsAction(searchTerm?: string) {
    const token = await getAccessCookie();
    const url = `/assets/search?query=${searchTerm}`
    const response: SearchAssetAPIResponse = await axiosInstance.get(url,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response.data;
}



export async function SearchProjectsAction(searchTerm?: string) {
    const token = await getAccessCookie();
    const url = `/projects/search?query=${searchTerm}`
    const response: SearchAssetAPIResponse = await axiosInstance.get(url,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
    return response.data;
}