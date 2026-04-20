import axiosInstance from "@/utils/axios";

export const GetAllAssets = async (page: number, limit: number) => {
    const result = await axiosInstance.get(`/assets?page=${page}&limit=${limit}`);
    return result.data;
};

export const createAsset = async (data: any) => {
    const result = await axiosInstance.post(`/assets`, data)
    return result.data
}


export const updateAsset = async ({ id, data }: { id: string; data: any }) => {
    const result = await axiosInstance.patch(`/assets/${id}`, data);
    return result.data;
};


export const deleteAsset = async (id: string) => {
    const result = await axiosInstance.delete(`/assets/${id}`)
    return result.data
}