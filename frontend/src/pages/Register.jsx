import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Lock, User, Mail, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import api from "../services/api"
import Logo from "../components/Logo"
import { HOTEL_INFO } from "../services/roomData"

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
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

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const payload = {
        username: form.username.trim(),
        password: form.password,
      }
      if (form.email.trim()) {
        payload.email = form.email.trim()
      }

      const res = await api.post("users/register/", payload)

      if (res.data?.token) {
        localStorage.setItem("token", res.data.token)
        localStorage.setItem("username", form.username.trim())
        if (res.data.user) {
          localStorage.setItem("email", res.data.user.email || "")
          localStorage.setItem("is_staff", res.data.user.is_staff ? "true" : "false")
          localStorage.setItem("is_superuser", res.data.user.is_superuser ? "true" : "false")
          localStorage.setItem("role", res.data.user.role || "Guest")
        }
      }

      setSuccess("Account created successfully! Redirecting...")
      setTimeout(() => {
        if (res.data?.token) {
          navigate("/dashboard")
        } else {
          navigate("/login")
        }
      }, 1000)
    } catch (err) {
      console.error("Registration error:", err)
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
        setError("Registration failed. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6 selection:bg-[#7F1D1D] selection:text-white">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-royal-lg border border-[#E2D4C3] overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Visual Banner */}
        <div className="relative hidden md:flex flex-col justify-between p-10 bg-[#1C1512] text-white overflow-hidden">
          <div className="absolute inset-0 opacity-45">
            <img
              src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80"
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
              Guest Registration
            </span>
            <h3 className="font-serif-royal font-bold text-2xl text-white leading-snug">
              Begin Your Journey with The Divine Heritage
            </h3>
            <p className="text-xs text-[#E8DCCB]/80 leading-relaxed">
              Create an account to reserve authentic Newari suites, access digital QR receipts, and enjoy priority guest assistance.
            </p>
          </div>

          <div className="relative z-10 text-xs text-[#FBBF24]/90 font-nepali">
            स्वागतम् • ललितपुर, नेपाल
          </div>
        </div>

        {/* Right: Registration Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="md:hidden">
              <Logo size="normal" href="/" />
            </div>

            <div>
              <span className="text-2xs uppercase font-bold tracking-widest text-[#B45309]">
                New Guest
              </span>
              <h2 className="text-2xl font-serif-royal font-bold text-[#7F1D1D] mt-1">
                Create Account
              </h2>
              <p className="text-xs text-[#6B5E55] mt-1">
                Join {HOTEL_INFO.name} reservation portal
              </p>
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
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
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="e.g. anisha"
                    required
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] focus:ring-2 focus:ring-[#7F1D1D]/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C7A6B]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="e.g. anisha@example.com"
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
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    required
                    minLength={6}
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
                  <span>Creating Account...</span>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="border-t border-[#E2D4C3] pt-4 text-center text-xs text-[#6B5E55] space-y-1.5">
            <div>
              Already have an account?{" "}
              <Link to="/login" className="font-bold text-[#7F1D1D] hover:underline">
                Sign In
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