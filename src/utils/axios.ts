// src/utils/axios.ts
import axios from 'axios';
import { log } from 'console';

const axiosInstance = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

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