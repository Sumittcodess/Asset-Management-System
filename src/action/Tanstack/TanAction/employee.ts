import axiosInstance from "@/utils/axios";

export const GetAllEmployee = async (page: number, limit: number) => {
    const result = await axiosInstance.get(`/employee-user?page=${page}&limit=${limit}`);
    return result.data;
};