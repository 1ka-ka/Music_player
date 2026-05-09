import axios from 'axios';
import type { ApiResponse } from '@/types';

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function transformKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(transformKeys);
  }
  if (obj !== null && typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[toCamelCase(key)] = transformKeys(value);
    }
    return result;
  }
  return obj;
}

const request = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  transformResponse: [
    ...(axios.defaults.transformResponse as unknown as unknown[]),
    (data: unknown) => transformKeys(data),
  ],
});

request.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse;
    if (data.code !== 200) {
      console.error(`API Error [${data.code}]: ${data.message}`);
    }
    return response;
  },
  (error) => {
    if (error.response) {
      const data = error.response.data as ApiResponse;
      if (data?.code && data?.message) {
        console.error(`API Error [${data.code}]: ${data.message}`);
      }
    } else {
      console.error('Network Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default request;
