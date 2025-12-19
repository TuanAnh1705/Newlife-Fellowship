import axios from "axios"

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "",
  withCredentials: true,
})

// Interceptor REQUEST - Tự động xử lý Content-Type
api.interceptors.request.use(
  (config) => {
    // Nếu data là FormData, xóa Content-Type để browser tự set
    if (config.data instanceof FormData) {
      // Không set Content-Type, để browser tự thêm boundary
      delete config.headers['Content-Type']
    } else {
      // Các request khác dùng JSON
      config.headers['Content-Type'] = 'application/json'
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor RESPONSE 
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("API 401: Unauthorized -", error.config?.url)
    }
    return Promise.reject(error)
  }
)

export default api