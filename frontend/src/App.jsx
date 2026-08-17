import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

import HomePage from "./pages/HomePage"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Booking from "./pages/Booking"
import Dashboard from "./pages/Dashboard"
import StaffDashboard from "./pages/StaffDashboard"
import ProtectedRoute from "./components/ProtectedRoute"
import PublicOnlyRoute from "./components/PublicOnlyRoute"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public-only routes: If logged in, automatically redirected to appropriate dashboard */}
        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <HomePage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/home"
          element={
            <PublicOnlyRoute>
              <HomePage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* Booking route: Accessible to both visitors and guests */}
        <Route path="/booking" element={<Booking />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Staff / Sub-admin / Admin routes */}
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute requireStaff={true}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App