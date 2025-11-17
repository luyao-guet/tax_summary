import axios from 'axios';
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 专门用于文件上传的axios实例
export const uploadApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 文件上传需要更长的超时时间
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// 请求拦截器
const requestInterceptor = (config: InternalAxiosRequestConfig) => {
  // 可以在这里添加认证token等
  return config;
};

const requestErrorHandler = (error: unknown) => {
  return Promise.reject(error);
};

// 响应拦截器
const responseInterceptor = (response: AxiosResponse) => {
  return response.data;
};

const responseErrorHandler = (error: unknown) => {
  console.error('API Error:', error);

  // 处理网络错误
  if (!navigator.onLine) {
    console.error('网络连接失败，请检查网络连接');
  }

  return Promise.reject(error);
};

api.interceptors.request.use(requestInterceptor, requestErrorHandler);
api.interceptors.response.use(responseInterceptor, responseErrorHandler);

// 为uploadApi添加相同的拦截器
uploadApi.interceptors.request.use(requestInterceptor, requestErrorHandler);
uploadApi.interceptors.response.use(responseInterceptor, responseErrorHandler);

// 报告相关API
export const reportApi = {
  // 获取报告模板列表
  getTemplates: () => api.get('/reports/templates'),

  // 获取报告预览数据
  getPreview: (params: {
    startDate?: string;
    endDate?: string;
    companyName?: string;
    includeAiAnalysis?: boolean;
  }) => api.get('/reports/preview', { params }),

  // 生成PDF报告
  generatePdf: (data: {
    startDate?: string;
    endDate?: string;
    companyName?: string;
    includeAiAnalysis?: boolean;
    reportType: 'pdf' | 'preview';
  }) => api.post('/reports/generate', data, {
    responseType: data.reportType === 'pdf' ? 'blob' as const : 'json' as const
  }),

  // 验证报告参数
  validateParams: (params: {
    startDate?: string;
    endDate?: string;
    companyName?: string;
  }) => api.post('/reports/validate', params),
};

export default api;
