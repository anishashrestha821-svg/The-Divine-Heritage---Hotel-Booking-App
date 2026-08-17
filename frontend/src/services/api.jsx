import axios from "axios"

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use(
  (config) => {
    // Never send auth token on public registration or login endpoints
    const isPublicAuthRoute =
      config.url?.includes("users/register") || config.url?.includes("users/login")

    if (!isPublicAuthRoute) {
      const token = localStorage.getItem("token")
      if (token) {
        config.headers.Authorization = `Token ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)


api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token on unauthorized response (e.g. invalid or expired token)
      localStorage.removeItem("token")
      if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
        window.location.href = "/login"
      }
    }
    return Promise.reject(error)
  }
)

export default api