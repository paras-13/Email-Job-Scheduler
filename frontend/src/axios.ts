import axios from 'axios'

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    timeout: 10000
})

// Add token to requests automatically (exclude auth endpoints)
apiClient.interceptors.request.use(
    (config) => {
        // Don't add token to auth endpoints (login, refresh)
        const isAuthEndpoint = config.url?.includes('/auth/')
        const token = localStorage.getItem('token')

        if (token && !isAuthEndpoint) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Handle 401 errors - just logout (token refresh handled proactively)
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token is invalid/expired - logout user
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);
export default apiClient;