import axios from 'axios';
import { getAccessCookie } from './login-cookies';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  // withCredentials: true,
   headers: {
    'Content-Type': 'application/json',
  },
});
;

axiosInstance.interceptors.response.use(
  (response) => {
    console.log({response})
    // Automatically return the data object on success
    return response.data;
  },
  (error) => {
    console.log('error',error.response)
    // Automatically format the error on failure
    if (error.response) {
      const message = error.response.data?.message || 'Invalid credentials';
      return Promise.reject({ success: false, message });
    }
    return Promise.reject({ success: false, message: 'Something went wrong. Please try again.' });
  }
);

export default axiosInstance;