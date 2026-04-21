import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/utils/axios";

const fetchAttendance = async (
  id?: string,
  startDate?: string,
  endDate?: string,
  page: number = 1,
  limit: number = 10
) => {
  const params = new URLSearchParams();

  if (id && id !== "null" && id !== "undefined") {
    params.append("userId", id);
  }

  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);

  params.append("page", page.toString());
  params.append("limit", limit.toString());

  const result = await axiosInstance.get(`/attendance/calendar?${params.toString()}`);
  return result.data; 
};
