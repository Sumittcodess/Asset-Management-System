import axiosInstance from "@/utils/axios";

export const GetAllProject = async (page: number, limit: number) => {
    const result = await axiosInstance.get(`/projects?page=${page}&limit=${limit}`);
    return result.data;
};


export const createProject = async (data: any) => {
    const result = await axiosInstance.post(`/projects`, data)
    return result.data;
}


export const updateProject = async ({ id, data }: { id: string; data: any }) => {
    const result = await axiosInstance.patch(`/projects/${id}`, data);
    return result.data;
};


export const deleteProject = async (id: string) => {
    const result = await axiosInstance.delete(`/projects/${id}`)
    return result.data;
}