/**
 * Axios 实例配置
 * 统一配置请求基础 URL、超时时间、响应拦截器
 */
import axios from 'axios';
import type { ApiResponse } from '@/types';

const request = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
});

// 响应拦截器：统一处理错误码
request.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse;
    if (data.code !== 200) {
      console.error(`API Error [${data.code}]: ${data.message}`);
    }
    return response;
  },
  (error) => {
    console.error('Network Error:', error.message);
    return Promise.reject(error);
  }
);

export default request;
