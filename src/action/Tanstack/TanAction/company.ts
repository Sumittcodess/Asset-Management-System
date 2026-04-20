import axiosInstance from "@/utils/axios";

export const GetCompany = async () => {
    const result = await axiosInstance.get(`/company`)
    return result.data;
}


export const updateCompany = async (data:any) => {
    const result = await axiosInstance.post('/company', data)
    console.log('result: ', result);
    return result;
}