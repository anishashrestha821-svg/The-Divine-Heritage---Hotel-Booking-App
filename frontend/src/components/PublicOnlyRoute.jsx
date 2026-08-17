import { Navigate } from "react-router-dom"

/**
 * Route guard for public-only pages (Home, Login, Register).
 * If the user is already authenticated, redirects them to their appropriate dashboard.
 */
export default function PublicOnlyRoute({ children }) {
  const token = localStorage.getItem("token")
  const isStaff = localStorage.getItem("is_staff") === "true"
  const isSuperUser = localStorage.getItem("is_superuser") === "true"

  if (token) {
    if (isStaff || isSuperUser) {
      return <Navigate to="/staff-dashboard" replace />
    }
    return <Navigate to="/dashboard" replace />
  }

  return children
}
