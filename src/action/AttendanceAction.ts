"use server";

import axiosInstance from "@/utils/axios";
import { getAccessCookie } from "@/utils/login-cookies";

export async function fetchAttendanceAction(
  id?: string, // ✅ optional
  startDate?: string,
  endDate?: string,
  page: number = 1,
  limit: number = 10
) {
  console.log('startDate: ', startDate);
  console.log('endDate: ', endDate);
  try {
    const token = await getAccessCookie();

    // ✅ Build params safely
    const params = new URLSearchParams();

    if (id && id !== "null" && id !== "undefined") {
      params.append("userId", id);
    }

    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    params.append("page", page.toString());
    params.append("limit", limit.toString());

    const result = await axiosInstance.get(
      `/attendance/calendar?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || error.message,
    };
  }
}






export async function AllHolidayEventAction() {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.get('/calendar-events', {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    console.log('result: ', result);
    return result;
  } catch (error: any) {

    return {
      success: false,
      message: error.message || 'Something went wrong. Please try again.'
    };
  }
}


export async function HolidayEventAction(data: any) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.post('/calendar-events', data, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    console.log('result: ', result);
    return result;
  } catch (error: any) {

    return {
      success: false,
      message: error.message || 'Something went wrong. Please try again.'
    };
  }
}



export async function UpdateHolidayEventAction(data: any, id: String) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.patch(`/calendar-events/${id}`, data, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    console.log('result: ', result);
    return result;
  } catch (error: any) {

    return {
      success: false,
      message: error.message || 'Something went wrong. Please try again.'
    };
  }
}



export async function DeleteHolidayEventAction(id: String) {
  try {
    const token = await getAccessCookie();
    const result = await axiosInstance.delete(`/calendar-events/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    console.log('result: ', result);
    return result;
  } catch (error: any) {

    return {
      success: false,
      message: error.message || 'Something went wrong. Please try again.'
    };
  }
}


