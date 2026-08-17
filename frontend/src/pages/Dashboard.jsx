import { useEffect, useState, useCallback, useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"
import jsPDF from "jspdf"
import {
  Calendar,
  CreditCard,
  QrCode,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  LogOut,
  Send,
  BedDouble,
  AlertCircle,
  Wrench,
  ChevronRight,
  ShieldCheck,
  User,
  Plus,
  Eye,
  Download,
  Mail,
  Edit3,
  Check,
  Sparkles,
  ArrowRight,
  Coffee,
  Heart
} from "lucide-react"
import api from "../services/api"
import Logo from "../components/Logo"
import BookingDetailsModal from "../components/BookingDetailsModal"
import PaymentQRModal from "../components/PaymentQRModal"
import { HOTEL_INFO, getRoomMedia } from "../services/roomData"

export default function Dashboard() {
  const navigate = useNavigate()

  const [userData, setUserData] = useState({
    username: localStorage.getItem("username") || "Guest",
    email: localStorage.getItem("email") || "",
    first_name: "",
    last_name: "",
    role: localStorage.getItem("role") || "Guest",
  })

  // Navigation Tabs: 'overview' | 'bookings' | 'history' | 'requests' | 'profile'
  const [activeTab, setActiveTab] = useState("overview")

  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)

  // Modals
  const [selectedBookingModal, setSelectedBookingModal] = useState(null)
  const [activePaymentBooking, setActivePaymentBooking] = useState(null)
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState("")

  // Edit Profile Form State
  const [profileForm, setProfileForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
  })
  const [profileUpdating, setProfileUpdating] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState("")
  const [profileError, setProfileError] = useState("")

  // Submit Issue Request State
  const [issueCategory, setIssueCategory] = useState("room_service")
  const [issueRoomNum, setIssueRoomNum] = useState("")
  const [issueDetails, setIssueDetails] = useState("")
  const [issueSubmitting, setIssueSubmitting] = useState(false)
  const [issueSuccessMsg, setIssueSuccessMsg] = useState("")
  const [issueError, setIssueError] = useState("")

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [roomsRes, bookingsRes, requestsRes, meRes] = await Promise.all([
        api.get("rooms/"),
        api.get("bookings/"),
        api.get("bookings/requests/").catch(() => ({ data: [] })),
        api.get("users/me/").catch(() => ({ data: null })),
      ])

      setRooms(roomsRes.data || [])
      setBookings(bookingsRes.data || [])
      setRequests(requestsRes.data || [])

      if (meRes.data) {
        const u = meRes.data
        setUserData({
          username: u.username,
          email: u.email || "",
          first_name: u.first_name || "",
          last_name: u.last_name || "",
          role: u.role || "Guest",
        })
        setProfileForm({
          email: u.email || "",
          first_name: u.first_name || "",
          last_name: u.last_name || "",
        })
        localStorage.setItem("username", u.username)
        localStorage.setItem("email", u.email || "")
        localStorage.setItem("role", u.role || "Guest")
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("username")
    localStorage.removeItem("email")
    localStorage.removeItem("is_staff")
    localStorage.removeItem("is_superuser")
    localStorage.removeItem("role")
    navigate("/")
  }

  // Active / Upcoming Bookings
  const upcomingBookings = useMemo(() => {
    return bookings.filter((b) => b.status === "pending" || b.status === "confirmed")
  }, [bookings])

  // Past / Previous Bookings
  const previousBookings = useMemo(() => {
    return bookings.filter((b) => b.status === "completed" || b.status === "cancelled")
  }, [bookings])

  const totalSpent = useMemo(() => {
    return bookings
      .filter((b) => b.payment_status === "paid" || b.status === "completed")
      .reduce((acc, b) => acc + parseFloat(b.total_price || 0), 0)
  }, [bookings])

  // Mark Booking as Paid
  const handleMarkAsPaid = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      await api.post(`bookings/${bookingId}/mark-paid/`)
      setPaymentSuccessMsg("Payment submitted! Hotel staff will verify and confirm your booking.")
      await loadData()
      if (activePaymentBooking && activePaymentBooking.id === bookingId) {
        setActivePaymentBooking((prev) =>
          prev ? { ...prev, payment_status: "pending_verification", status: "pending" } : null
        )
      }
      setTimeout(() => {
        setPaymentSuccessMsg("")
      }, 4000)
    } catch (err) {
      console.error("Failed to mark paid:", err)
      alert(err.response?.data?.error || "Failed to submit payment.")
    } finally {
      setActionLoading(null)
    }
  }

  // Cancel Booking
  const handleCancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) return
    try {
      setActionLoading(id)
      await api.post(`bookings/${id}/cancel/`)
      if (selectedBookingModal?.id === id) {
        setSelectedBookingModal(null)
      }
      await loadData()
    } catch (error) {
      console.error("Cancel failed:", error)
      alert(error.response?.data?.error || "Failed to cancel booking.")
    } finally {
      setActionLoading(null)
    }
  }

  // Profile Form Save
  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setProfileError("")
    setProfileSuccess("")
    setProfileUpdating(true)

    try {
      const res = await api.patch("users/me/", {
        email: profileForm.email.trim(),
        first_name: profileForm.first_name.trim(),
        last_name: profileForm.last_name.trim(),
      })

      const updated = res.data.user || res.data
      setUserData((prev) => ({
        ...prev,
        email: updated.email || profileForm.email.trim(),
        first_name: updated.first_name || profileForm.first_name.trim(),
        last_name: updated.last_name || profileForm.last_name.trim(),
      }))
      localStorage.setItem("email", updated.email || profileForm.email.trim())
      setProfileSuccess("Profile updated successfully!")
      setTimeout(() => setProfileSuccess(""), 4000)
    } catch (err) {
      console.error("Profile update failed:", err)
      setProfileError(err.response?.data?.error || "Failed to update profile.")
    } finally {
      setProfileUpdating(false)
    }
  }

  // Submit Room Request
  const handleSubmitIssue = async (e) => {
    e.preventDefault()
    setIssueError("")
    setIssueSuccessMsg("")

    if (!issueRoomNum.trim()) {
      setIssueError("Please enter your room number.")
      return
    }
    if (!issueDetails.trim()) {
      setIssueError("Please specify your request details.")
      return
    }

    setIssueSubmitting(true)
    try {
      await api.post("bookings/requests/", {
        room_number: issueRoomNum.trim(),
        category: issueCategory,
        details: issueDetails.trim(),
      })

      setIssueSuccessMsg("Request submitted! Our hotel concierge has received your ticket.")
      setIssueDetails("")
      await loadData()
      setTimeout(() => setIssueSuccessMsg(""), 4000)
    } catch (err) {
      console.error("Request submission error:", err)
      setIssueError(err.response?.data?.error || "Failed to submit request.")
    } finally {
      setIssueSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#261C18] flex flex-col selection:bg-[#7F1D1D] selection:text-white">
      {/* ── TOP HEADER ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2D4C3] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo href="/dashboard" />

          <div className="flex items-center gap-3">
            <Link
              to="/booking"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs transition"
            >
              <Plus className="w-4 h-4" />
              <span>Book a Room</span>
            </Link>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E2D4C3] text-xs font-bold text-[#7F1D1D] hover:bg-[#FAF7F2] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── DASHBOARD WORKSPACE ── */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Welcome Banner Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#1C1512] via-[#261B16] to-[#36221C] text-white border border-[#C69214]/30 shadow-royal flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/10 text-[#FBBF24] text-2xs font-bold uppercase tracking-wider border border-[#FBBF24]/30">
                Guest Folio Portal
              </span>
              <span className="text-2xs text-[#E8DCCB]/70 font-nepali">
                अतिथि देवो भव:
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif-royal font-bold text-white leading-tight">
              Namaste,{" "}
              <span className="text-[#FBBF24]">
                {userData.first_name ? `${userData.first_name}` : userData.username}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E8DCCB]/80 max-w-xl">
              Welcome back to your private guest dashboard. Manage your upcoming stays, view instant QR payment receipts, or request room assistance.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/booking"
              className="px-5 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#1C1512] font-bold text-xs shadow-md transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Reserve Room</span>
            </Link>
          </div>
        </div>

        {/* ── NAVIGATION TABS ── */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E2D4C3]">
          {[
            { id: "overview", label: "Overview", icon: Sparkles },
            { id: "bookings", label: `Upcoming Stays (${upcomingBookings.length})`, icon: Calendar },
            { id: "history", label: `Stay History (${previousBookings.length})`, icon: Clock },
            { id: "requests", label: `Room Service (${requests.length})`, icon: Coffee },
            { id: "profile", label: "My Profile", icon: User },
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-[#7F1D1D] text-white shadow-xs"
                    : "text-[#5A4B42] hover:bg-[#FAF7F2] hover:text-[#261C18]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* ── TAB 1: OVERVIEW ── */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="p-5 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-1">
                <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">
                  Upcoming Stays
                </span>
                <div className="text-2xl font-bold font-serif-royal text-[#7F1D1D]">
                  {upcomingBookings.length}
                </div>
                <p className="text-2xs text-[#6B5E55]">Active reservations at hotel</p>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-1">
                <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">
                  Completed Stays
                </span>
                <div className="text-2xl font-bold font-serif-royal text-[#7F1D1D]">
                  {previousBookings.length}
                </div>
                <p className="text-2xs text-[#6B5E55]">Past trips with Divine Heritage</p>
              </div>

              <div className="p-5 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-1">
                <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">
                  Total Folio Value
                </span>
                <div className="text-2xl font-bold font-serif-royal text-[#7F1D1D]">
                  रु {totalSpent.toLocaleString()}
                </div>
                <p className="text-2xs text-[#6B5E55]">Direct booking savings applied</p>
              </div>
            </div>

            {/* Next Stay Highlight or Empty state */}
            {upcomingBookings.length > 0 ? (
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D4C3] shadow-royal space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#E8DCCB]">
                  <div className="space-y-0.5">
                    <span className="text-2xs uppercase font-bold text-[#B45309] tracking-wider">
                      Next Confirmed Stay
                    </span>
                    <h3 className="font-serif-royal font-bold text-lg sm:text-xl text-[#7F1D1D]">
                      Your Upcoming Retreat
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                    Booking #{upcomingBookings[0].id}
                  </span>
                </div>

                {/* Booking Hero Summary */}
                {(() => {
                  const b = upcomingBookings[0]
                  const media = getRoomMedia(b)
                  return (
                    <div className="flex flex-col md:flex-row gap-6 items-center">
                      <img
                        src={media.image}
                        alt="Suite"
                        className="w-full md:w-56 h-40 object-cover rounded-2xl border border-[#E2D4C3]"
                      />
                      <div className="flex-1 space-y-3 w-full">
                        <div>
                          <span className="text-2xs uppercase font-bold text-[#B45309] tracking-wider">
                            Room #{b.room_number || b.room} • {b.room_type}
                          </span>
                          <h4 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                            {media.title}
                          </h4>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-[#5A4B42] bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#E2D4C3]">
                          <div>
                            <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Check-In</span>
                            <span className="font-bold text-[#261C18]">{b.check_in}</span>
                          </div>
                          <div>
                            <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Check-Out</span>
                            <span className="font-bold text-[#261C18]">{b.check_out}</span>
                          </div>
                          <div>
                            <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Total</span>
                            <span className="font-bold text-[#7F1D1D] font-serif-royal">
                              रु {parseFloat(b.total_price || 0).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            onClick={() => setSelectedBookingModal(b)}
                            className="px-4 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Full Details & Folio</span>
                          </button>

                          {b.payment_status !== "paid" && (
                            <button
                              onClick={() => setActivePaymentBooking(b)}
                              className="px-4 py-2 rounded-xl bg-[#C69214] hover:bg-[#B45309] text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Nepali QR Pay</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </div>
            ) : (
              <div className="p-8 sm:p-12 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs text-center space-y-4">
                <BedDouble className="w-12 h-12 text-[#B45309] mx-auto opacity-70" />
                <div className="space-y-1">
                  <h3 className="font-serif-royal font-bold text-lg text-[#7F1D1D]">
                    No Active Upcoming Reservations
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B5E55] max-w-md mx-auto">
                    Ready to experience the tranquility of Patan? Reserve your authentic heritage room directly with us.
                  </p>
                </div>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-xs shadow-xs transition"
                >
                  <span>Browse Available Rooms</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 2: UPCOMING BOOKINGS ── */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                  Upcoming Reservations ({upcomingBookings.length})
                </h3>
                <p className="text-xs text-[#6B5E55]">
                  Click on any reservation to view its full receipt, stay specifications, or submit payment.
                </p>
              </div>

              <Link
                to="/booking"
                className="px-4 py-2 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold hover:bg-[#991B1B] transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>New Booking</span>
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <div className="p-12 rounded-3xl bg-white border border-[#E2D4C3] text-center space-y-3">
                <Calendar className="w-10 h-10 text-[#B45309] mx-auto opacity-60" />
                <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
                  No Active Upcoming Stays
                </h4>
                <p className="text-xs text-[#6B5E55]">
                  You have no pending or confirmed bookings at the moment.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingBookings.map((b) => {
                  const media = getRoomMedia(b)
                  const isPaid = b.payment_status === "paid"

                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBookingModal(b)}
                      className="group bg-white rounded-3xl border border-[#E2D4C3] shadow-xs hover:shadow-royal transition-all duration-300 p-5 flex flex-col justify-between space-y-4 cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#7F1D1D] text-white text-2xs font-bold uppercase">
                            Booking #{b.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase ${
                              isPaid
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {isPaid ? "✓ Paid" : "Payment Pending"}
                          </span>
                        </div>

                        <div className="flex gap-4">
                          <img
                            src={media.image}
                            alt="Room"
                            className="w-24 h-20 object-cover rounded-xl border border-[#E2D4C3]"
                          />
                          <div className="space-y-1">
                            <h4 className="font-serif-royal font-bold text-sm text-[#7F1D1D]">
                              {media.title}
                            </h4>
                            <span className="text-2xs text-[#6B5E55] block">
                              Room #{b.room_number || b.room} • {b.room_type}
                            </span>
                            <span className="text-2xs text-[#8C7A6B] block">
                              {b.number_of_guests || 1} Guest(s)
                            </span>
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DCCB] grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-2xs text-[#8C7A6B] block">Check-In</span>
                            <strong className="text-[#261C18]">{b.check_in}</strong>
                          </div>
                          <div>
                            <span className="text-2xs text-[#8C7A6B] block">Check-Out</span>
                            <strong className="text-[#261C18]">{b.check_out}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E8DCCB] flex items-center justify-between">
                        <div>
                          <span className="text-2xs text-[#8C7A6B] block uppercase">Total Due</span>
                          <span className="font-bold text-[#7F1D1D] font-serif-royal text-sm">
                            रु {parseFloat(b.total_price || 0).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {!isPaid && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                setActivePaymentBooking(b)
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#C69214] text-white text-2xs font-bold hover:bg-[#B45309] transition flex items-center gap-1 cursor-pointer"
                            >
                              <QrCode className="w-3 h-3" />
                              <span>QR Pay</span>
                            </button>
                          )}
                          <span className="text-xs text-[#7F1D1D] font-bold group-hover:underline flex items-center gap-1">
                            <span>Details</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: STAY HISTORY ── */}
        {activeTab === "history" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                Stay History & Past Folios ({previousBookings.length})
              </h3>
              <p className="text-xs text-[#6B5E55]">
                Archived records of your previous stays and cancellations.
              </p>
            </div>

            {previousBookings.length === 0 ? (
              <div className="p-12 rounded-3xl bg-white border border-[#E2D4C3] text-center space-y-3">
                <Clock className="w-10 h-10 text-[#B45309] mx-auto opacity-60" />
                <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
                  No Previous Stays Recorded
                </h4>
                <p className="text-xs text-[#6B5E55]">
                  Once you complete a stay with us, your invoices and receipts will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {previousBookings.map((b) => {
                  const media = getRoomMedia(b)
                  const isCompleted = b.status === "completed"

                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBookingModal(b)}
                      className="p-5 rounded-2xl bg-white border border-[#E2D4C3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#7F1D1D]/40 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={media.image}
                          alt="Room"
                          className="w-16 h-16 object-cover rounded-xl border border-[#E2D4C3] shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#7F1D1D]">
                              Booking #{b.id}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-2xs font-bold uppercase ${
                                isCompleted
                                  ? "bg-blue-100 text-blue-900"
                                  : "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {b.status}
                            </span>
                          </div>
                          <h4 className="font-serif-royal font-bold text-sm text-[#261C18]">
                            Room {b.room_number || b.room} ({b.room_type || "Deluxe"})
                          </h4>
                          <span className="text-2xs text-[#6B5E55]">
                            {b.check_in} → {b.check_out} ({b.number_of_guests || 1} Guests)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E8DCCB]">
                        <div className="text-right">
                          <span className="text-2xs text-[#8C7A6B] block">Total</span>
                          <span className="font-bold text-[#7F1D1D] font-serif-royal text-sm">
                            रु {parseFloat(b.total_price || 0).toLocaleString()}
                          </span>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedBookingModal(b)
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F5EFEB] border border-[#E2D4C3] text-xs font-bold text-[#7F1D1D] transition"
                        >
                          View Folio
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: ROOM SERVICE & REQUESTS ── */}
        {activeTab === "requests" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Submit Request Form (5 Cols) */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-5">
              <div className="space-y-1 pb-3 border-b border-[#E8DCCB]">
                <span className="text-2xs uppercase font-bold tracking-wider text-[#B45309]">
                  Concierge Desk
                </span>
                <h3 className="font-serif-royal font-bold text-lg text-[#7F1D1D]">
                  Submit Room Request
                </h3>
                <p className="text-2xs text-[#6B5E55]">
                  Need extra towels, morning tea, or maintenance? Send an instant ticket to our staff.
                </p>
              </div>

              {issueSuccessMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{issueSuccessMsg}</span>
                </div>
              )}

              {issueError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{issueError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitIssue} className="space-y-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Room Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={issueRoomNum}
                    onChange={(e) => setIssueRoomNum(e.target.value)}
                    placeholder="e.g. 101"
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Service Category
                  </label>
                  <select
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  >
                    <option value="room_service">Tea & Room Service</option>
                    <option value="housekeeping">Housekeeping & Fresh Towels</option>
                    <option value="maintenance">Room Issue / Maintenance</option>
                    <option value="plumbing">Plumbing / Hot Water</option>
                    <option value="air_conditioning">AC / Heating Setting</option>
                    <option value="noise">Noise / Disturbance</option>
                    <option value="other">Other Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Details & Notes *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={issueDetails}
                    onChange={(e) => setIssueDetails(e.target.value)}
                    placeholder="e.g. Please bring two cups of Nepali masala tea and extra towels."
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] p-3.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={issueSubmitting}
                  className="w-full py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {issueSubmitting ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send to Hotel Desk</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Request History (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="pb-2">
                <h3 className="font-serif-royal font-bold text-lg text-[#7F1D1D]">
                  Your Active & Past Requests ({requests.length})
                </h3>
              </div>

              {requests.length === 0 ? (
                <div className="p-8 rounded-3xl bg-white border border-[#E2D4C3] text-center space-y-2 text-xs text-[#6B5E55]">
                  <Coffee className="w-8 h-8 text-[#B45309] mx-auto opacity-60" />
                  <p>You haven't submitted any room service tickets yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-2xl bg-white border border-[#E2D4C3] shadow-2xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#7F1D1D]">
                            Room #{req.room_number}
                          </span>
                          <span className="text-2xs text-[#8C7A6B]">
                            • {req.category_display || req.category}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase ${
                            req.status === "resolved"
                              ? "bg-emerald-100 text-emerald-900"
                              : req.status === "in_progress"
                              ? "bg-blue-100 text-blue-900"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="text-xs text-[#4A3E38] leading-relaxed">
                        {req.details}
                      </p>

                      {req.staff_notes && (
                        <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-2xs text-amber-950">
                          <strong>Staff Response:</strong> {req.staff_notes}
                        </div>
                      )}

                      <span className="block text-[10px] text-[#8C7A6B]">
                        Submitted on: {new Date(req.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 5: MY PROFILE & EDIT PROFILE ── */}
        {activeTab === "profile" && (
          <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D4C3] shadow-royal space-y-6">
            <div className="space-y-1 pb-4 border-b border-[#E8DCCB]">
              <span className="text-2xs uppercase font-bold tracking-wider text-[#B45309]">
                Account Settings
              </span>
              <h3 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                Guest Profile
              </h3>
              <p className="text-xs text-[#6B5E55]">
                View and update your contact information for hotel records.
              </p>
            </div>

            {profileSuccess && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Username (System ID)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={userData.username}
                    className="w-full rounded-xl border border-[#E8DCCB] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#8C7A6B] cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Account Role
                  </label>
                  <input
                    type="text"
                    disabled
                    value={userData.role}
                    className="w-full rounded-xl border border-[#E8DCCB] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#8C7A6B] cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.first_name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, first_name: e.target.value })
                    }
                    placeholder="e.g. Anisha"
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.last_name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, last_name: e.target.value })
                    }
                    placeholder="e.g. Shrestha"
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  placeholder="e.g. anisha@example.com"
                  className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={profileUpdating}
                  className="px-6 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {profileUpdating ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* ── INTERACTIVE MODALS ── */}
      <BookingDetailsModal
        booking={selectedBookingModal}
        isOpen={Boolean(selectedBookingModal)}
        onClose={() => setSelectedBookingModal(null)}
        onOpenQR={(b) => setActivePaymentBooking(b)}
        onCancelBooking={handleCancelBooking}
        actionLoading={actionLoading}
      />

      <PaymentQRModal
        booking={activePaymentBooking}
        isOpen={Boolean(activePaymentBooking)}
        onClose={() => setActivePaymentBooking(null)}
        onConfirmPaid={handleMarkAsPaid}
        loading={actionLoading === activePaymentBooking?.id}
      />
    </div>
  )
}