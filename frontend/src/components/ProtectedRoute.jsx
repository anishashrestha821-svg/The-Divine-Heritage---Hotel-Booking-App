import { Navigate } from "react-router-dom"

/**
 * Route guard that requires authentication.
 * If requireStaff is true, only staff/admin/manager can access.
 * If requireGuest is true, only regular users/guests can access.
 */
export default function ProtectedRoute({ children, requireStaff = false, requireGuest = false }) {
  const token = localStorage.getItem("token")
  const isStaff = localStorage.getItem("is_staff") === "true"
  const isSuperUser = localStorage.getItem("is_superuser") === "true"
  const hasStaffPrivilege = isStaff || isSuperUser

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (requireStaff && !hasStaffPrivilege) {
    return <Navigate to="/dashboard" replace />
  }

  if (requireGuest && hasStaffPrivilege) {
    return <Navigate to="/staff-dashboard" replace />
  }

  return children
}
