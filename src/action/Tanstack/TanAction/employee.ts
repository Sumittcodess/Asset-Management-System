import axiosInstance from "@/utils/axios";


export const GetAllEmployee = async (page: number, limit: number) => {
    const result = await axiosInstance.get(`/employee-user?page=${page}&limit=${limit}`);
    return result.data;
};


export const createEmployee = async (data: any) => {
    const result = await axiosInstance.post(`/employee-user`, data)
    return result;
}


export const updateEmployee = async ({ id, data }: { id: string; data: any }) => {
    const result = await axiosInstance.patch(`/employee-user/${id}`, data);
    return result;
};
