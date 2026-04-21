import { useQuery } from '@tanstack/react-query';
import { fetchDashboard } from '../TanAction/dashboard';

export const useDashboardQuery = () => {
  return useQuery({
    queryKey: ['GetAllDashboardStats'],
    queryFn: fetchDashboard,
    staleTime: 1000 * 60,
  });
};
