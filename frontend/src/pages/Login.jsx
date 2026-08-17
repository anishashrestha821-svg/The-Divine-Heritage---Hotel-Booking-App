import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Lock, User, ArrowRight, AlertCircle, Sparkles, ShieldCheck } from "lucide-react"
import api from "../services/api"
import Logo from "../components/Logo"
import { HOTEL_INFO } from "../services/roomData"

export default function Login() {
  const navigate = useNavigate()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const existingToken = localStorage.getItem("token")
    const isStaff = localStorage.getItem("is_staff") === "true"
    const isSuperUser = localStorage.getItem("is_superuser") === "true"
    if (existingToken) {
      if (isStaff || isSuperUser) {
        navigate("/staff-dashboard", { replace: true })
      } else {
        navigate("/dashboard", { replace: true })
      }
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await api.post("users/login/", {
        username: username.trim(),
        password: password,
      })

      const token = response.data.token
      const user = response.data.user || {}
      const isStaffUser = user.is_staff || false
      const isSuperUser = user.is_superuser || false
      const userRole = user.role || (isStaffUser ? "Staff" : "Guest")

      localStorage.setItem("token", token)
      localStorage.setItem("username", user.username || username.trim())
      localStorage.setItem("email", user.email || "")
      localStorage.setItem("is_staff", isStaffUser ? "true" : "false")
      localStorage.setItem("is_superuser", isSuperUser ? "true" : "false")
      localStorage.setItem("role", userRole)

      if (isStaffUser || isSuperUser) {
        navigate("/staff-dashboard")
      } else {
        navigate("/dashboard")
      }
    } catch (err) {
      console.error("Login error:", err)
      if (err.code === "ERR_NETWORK" || !err.response) {
        setError("Cannot connect to server. Please ensure backend is running.")
      } else if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail)
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data)
      } else if (err.response?.data && typeof err.response.data === "object") {
        const firstKey = Object.keys(err.response.data)[0]
        const val = err.response.data[firstKey]
        setError(Array.isArray(val) ? val[0] : String(val))
      } else {
        setError("Invalid username or password.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6 selection:bg-[#7F1D1D] selection:text-white">
      {/* Centered Luxury Card */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-royal-lg border border-[#E2D4C3] overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Atmospheric Heritage Visual */}
        <div className="relative hidden md:flex flex-col justify-between p-10 bg-[#1C1512] text-white overflow-hidden">
          <div className="absolute inset-0 opacity-45">
            <img
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80"
              alt="The Divine Heritage"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1512] via-[#1C1512]/60 to-transparent" />

          <div className="relative z-10">
            <Logo size="normal" isDark={true} href="/" />
          </div>

          <div className="relative z-10 space-y-3">
            <span className="text-2xs uppercase tracking-widest text-[#FBBF24] font-bold block">
              Guest & Staff Portal
            </span>
            <h3 className="font-serif-royal font-bold text-2xl text-white leading-snug">
              Experience the Timeless Royalty of Kathmandu Valley
            </h3>
            <p className="text-xs text-[#E8DCCB]/80 leading-relaxed">
              Sign in to manage your reservations, request hotel room service, or access digital QR folios.
            </p>
          </div>

          <div className="relative z-10 text-xs text-[#FBBF24]/90 font-nepali">
            अतिथि देवो भव: • ललितपुर, नेपाल
          </div>
        </div>

        {/* Right: Clean Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="md:hidden">
              <Logo size="normal" href="/" />
            </div>

            <div>
              <span className="text-2xs uppercase font-bold tracking-widest text-[#B45309]">
                Account Access
              </span>
              <h2 className="text-2xl font-serif-royal font-bold text-[#7F1D1D] mt-1">
                Sign In
              </h2>
              <p className="text-xs text-[#6B5E55] mt-1">
                Enter your credentials to access your Divine Heritage account
              </p>
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C7A6B]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    required
                    autoComplete="username"
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] focus:ring-2 focus:ring-[#7F1D1D]/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C7A6B]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] focus:ring-2 focus:ring-[#7F1D1D]/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8C7A6B] hover:text-[#261C18] transition cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="border-t border-[#E2D4C3] pt-4 text-center text-xs text-[#6B5E55] space-y-1.5">
            <div>
              Don't have an account?{" "}
              <Link to="/register" className="font-bold text-[#7F1D1D] hover:underline">
                Create Account
              </Link>
            </div>
            <div>
              <Link to="/" className="text-2xs text-[#8C7A6B] hover:text-[#261C18]">
                ← Back to Hotel Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}