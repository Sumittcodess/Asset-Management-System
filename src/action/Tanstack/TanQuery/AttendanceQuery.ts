import { fetchAttendanceAction } from '@/action/AttendanceAction';
import { useQuery } from '@tanstack/react-query';

export const useAttendanceQuery = (
  id?: string,
  startDate?: string,
  endDate?: string,
  page: number = 1,
  limit: number = 10
) => {
  return useQuery({
    queryKey: ['GetAllAttendance', id, startDate, endDate, page, limit],
    queryFn: () => fetchAttendanceAction(id, startDate, endDate, page, limit),
    staleTime: 1000 * 60,
  });
};
