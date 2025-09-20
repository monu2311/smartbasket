import axios from 'axios';

// API Configuration
const API_BASE_URL = 'https://catalog-management-system-dev-ak3ogf6zea-uc.a.run.app';
const PRODUCTS_ENDPOINT = '/cms/product/v2/filter/product';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('🚀 API Request:', {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`,
      data: config.data,
      headers: config.headers,
    });
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging and error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status,
    });

    // Handle specific error types
    if (error.code === 'NETWORK_ERROR') {
      console.error('Network error - check internet connection');
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server took too long to respond');
    } else if (error.response?.status === 404) {
      console.error('API endpoint not found');
    } else if (error.response?.status >= 500) {
      console.error('Server error');
    }

    return Promise.reject(error);
  }
);

// API Functions
export const productsAPI = {
  // Fetch products with pagination
  fetchProducts: async (page = 1, pageSize = 10, storeLocationId = 'RLC_83') => {
    try {
      const requestData = {
        page: page.toString(),
        pageSize: pageSize.toString(),
        storeLocationId: storeLocationId,
      };

      console.log('🌐 Making API call to:', `${API_BASE_URL}${PRODUCTS_ENDPOINT}`);
      console.log('📦 Request payload:', requestData);

      const response = await apiClient.post(PRODUCTS_ENDPOINT, requestData);

      return {
        success: true,
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        code: error.code,
        status: error.response?.status,
      };
    }
  },
};

// Export axios instance for direct use if needed
export default apiClient;