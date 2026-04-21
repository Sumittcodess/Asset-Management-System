import { DashBoardData } from '@/types/DashboardType';
import axiosInstance from '@/utils/axios';

export const fetchDashboard = async (): Promise<DashBoardData> => {
  const result = await axiosInstance.get('/dashboard');
  return result.data;
};
