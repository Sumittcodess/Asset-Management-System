import axios from 'axios';
import { getAccessCookie } from './login-cookies';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  // withCredentials: true,
   headers: {
    'Content-Type': 'application/json',
  },
});

// axiosInstance.interceptors.request.use(
//   async (config) => {
//      const token = await getAccessCookie();
//     config.headers.Authorization = `Bearer ${token}`;
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

axiosInstance.interceptors.response.use(
  (response) => {
    // Automatically return the data object on success
    return response.data;
  },
  (error) => {
    // Automatically format the error on failure
    if (error.response) {
      const message = error.response.data?.message || 'Invalid credentials';
      return Promise.reject({ success: false, message });
    }
    return Promise.reject({ success: false, message: 'Something went wrong. Please try again.' });
  }
);

export default axiosInstance;