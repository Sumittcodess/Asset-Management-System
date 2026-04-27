import axiosInstance from '@/utils/axios';

export const createAssetAssignment = async (assetId: string, data: any) => {
  const result = await axiosInstance.post(`/assets/${assetId}/assign`, data);
  console.log('resultasset`: ', result);
  return result;
};
