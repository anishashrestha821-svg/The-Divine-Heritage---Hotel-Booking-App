import { useEffect, useState, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import {
  ShieldCheck,
  Building2,
  Users,
  BedDouble,
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  LogOut,
  Calendar,
  Wrench,
  Sparkles,
  Filter,
  DollarSign,
  QrCode,
  Eye,
  Check,
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon
} from "lucide-react"
import api from "../services/api"
import Logo from "../components/Logo"
import { HOTEL_INFO, getRoomMedia } from "../services/roomData"

function StaffDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem("token")
  const isStaff = localStorage.getItem("is_staff") === "true"
  const isSuperUser = localStorage.getItem("is_superuser") === "true"
  const storedRole = localStorage.getItem("role")
  const username = localStorage.getItem("username") || "Staff"

  const [activeTab, setActiveTab] = useState("requests") // "requests" | "bookings" | "rooms"

  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [facilities, setFacilities] = useState([])
  const [roomRequests, setRoomRequests] = useState([])
  const [loading, setLoading] = useState(true)

  // Payment Verification Modal State
  const [paymentModalBooking, setPaymentModalBooking] = useState(null)

  // Add / Edit Room Modal State
  const [roomModalOpen, setRoomModalOpen] = useState(false)
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [roomForm, setRoomForm] = useState({
    room_number: "",
    room_type: "deluxe",
    price_per_night: "",
    capacity: 2,
    is_available: true,
    image_url: "",
  })
  const [roomSaving, setRoomSaving] = useState(false)
  const [roomFormError, setRoomFormError] = useState("")

  // Add / Edit Facility Modal State
  const [facilityModalOpen, setFacilityModalOpen] = useState(false)
  const [editingFacilityId, setEditingFacilityId] = useState(null)
  const [facilityForm, setFacilityForm] = useState({
    name: "",
    price: "",
  })
  const [facilitySaving, setFacilitySaving] = useState(false)
  const [facilityFormError, setFacilityFormError] = useState("")

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [requestFilter, setRequestFilter] = useState("all")
  const [actionLoading, setActionLoading] = useState(null)
  const [notification, setNotification] = useState("")

  const loadStaffData = useCallback(async () => {
    try {
      setLoading(true)
      const [bookingsRes, roomsRes, requestsRes, facilitiesRes] = await Promise.all([
        api.get("bookings/"),
        api.get("rooms/"),
        api.get("bookings/requests/").catch(() => ({ data: [] })),
        api.get("facilities/"),
      ])
      setBookings(bookingsRes.data || [])
      setRooms(roomsRes.data || [])
      setRoomRequests(requestsRes.data || [])
      setFacilities(facilitiesRes.data || [])
    } catch (err) {
      console.error("Failed to load staff data:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }
    if (!isStaff && !isSuperUser) {
      alert("Access restricted to Hotel Staff members.")
      navigate("/dashboard")
      return
    }
    loadStaffData()
  }, [token, isStaff, isSuperUser, navigate, loadStaffData])

  const showToast = (msg) => {
    setNotification(msg)
    setTimeout(() => {
      setNotification("")
    }, 3500)
  }

  const updateBookingStatus = async (bookingId, newStatus, newPaymentStatus) => {
    try {
      setActionLoading(bookingId)
      const payload = { status: newStatus }
      if (newPaymentStatus) {
        payload.payment_status = newPaymentStatus
      } else if (newStatus === "confirmed") {
        payload.payment_status = "paid"
      }

      await api.patch(`bookings/${bookingId}/`, payload)
      showToast(`Booking #${bookingId} updated: Status = ${newStatus.toUpperCase()}`)
      await loadStaffData()
      if (paymentModalBooking && paymentModalBooking.id === bookingId) {
        setPaymentModalBooking((prev) =>
          prev ? { ...prev, status: newStatus, payment_status: payload.payment_status || prev.payment_status } : null
        )
      }
    } catch (err) {
      console.error("Failed to update booking:", err)
      alert(err.response?.data?.error || "Failed to update booking status.")
    } finally {
      setActionLoading(null)
    }
  }

  const updateRequestStatus = async (requestId, newStatus, notes = "") => {
    try {
      setActionLoading(`req-${requestId}`)
      await api.patch(`bookings/requests/${requestId}/`, {
        status: newStatus,
        staff_notes: notes || undefined,
      })
      showToast(`Request #${requestId} marked as ${newStatus.toUpperCase()}!`)
      await loadStaffData()
    } catch (err) {
      console.error("Failed to update request:", err)
      alert(err.response?.data?.error || "Failed to update room request.")
    } finally {
      setActionLoading(null)
    }
  }

  // Room Management Actions
  const handleOpenAddRoom = () => {
    setEditingRoomId(null)
    setRoomForm({
      room_number: "",
      room_type: "deluxe",
      price_per_night: "6500",
      capacity: 2,
      is_available: true,
      image_url: "",
    })
    setRoomFormError("")
    setRoomModalOpen(true)
  }

  const handleOpenEditRoom = (room) => {
    setEditingRoomId(room.id)
    setRoomForm({
      room_number: room.room_number,
      room_type: room.room_type,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      is_available: room.is_available,
      image_url: room.image_url || "",
    })
    setRoomFormError("")
    setRoomModalOpen(true)
  }

  const handleSaveRoom = async (e) => {
    e.preventDefault()
    setRoomFormError("")
    setRoomSaving(true)

    try {
      const payload = {
        room_number: String(roomForm.room_number).trim(),
        room_type: roomForm.room_type,
        price_per_night: parseFloat(roomForm.price_per_night),
        capacity: parseInt(roomForm.capacity, 10),
        is_available: Boolean(roomForm.is_available),
        image_url: roomForm.image_url.trim(),
      }

      if (editingRoomId) {
        await api.patch(`rooms/${editingRoomId}/`, payload)
        showToast(`Room #${payload.room_number} updated successfully!`)
      } else {
        await api.post("rooms/", payload)
        showToast(`New Room #${payload.room_number} added with image!`)
      }

      setRoomModalOpen(false)
      await loadStaffData()
    } catch (err) {
      console.error("Failed to save room:", err)
      setRoomFormError(err.response?.data?.error || "Failed to save room. Please check input values.")
    } finally {
      setRoomSaving(false)
    }
  }

  const handleDeleteRoom = async (roomId, roomNum) => {
    if (!window.confirm(`Are you sure you want to delete Room #${roomNum}?`)) return
    try {
      setActionLoading(`del-${roomId}`)
      await api.delete(`rooms/${roomId}/`)
      showToast(`Room #${roomNum} deleted.`)
      await loadStaffData()
    } catch (err) {
      console.error("Failed to delete room:", err)
      alert("Failed to delete room. It might be linked to active bookings.")
    } finally {
      setActionLoading(null)
    }
  }

  // Facility Management Actions
  const handleOpenAddFacility = () => {
    setEditingFacilityId(null)
    setFacilityForm({ name: "", price: "" })
    setFacilityFormError("")
    setFacilityModalOpen(true)
  }

  const handleOpenEditFacility = (facility) => {
    setEditingFacilityId(facility.id)
    setFacilityForm({ name: facility.name, price: facility.price })
    setFacilityFormError("")
    setFacilityModalOpen(true)
  }

  const handleSaveFacility = async (e) => {
    e.preventDefault()
    setFacilityFormError("")
    setFacilitySaving(true)
    try {
      const payload = {
        name: facilityForm.name.trim(),
        price: parseFloat(facilityForm.price)
      }
      await api.post("facilities/", payload)
      showToast(`Facility "${payload.name}" saved successfully!`)
      setFacilityModalOpen(false)
      await loadStaffData()
    } catch (err) {
      console.error("Failed to save facility:", err)
      setFacilityFormError(err.response?.data?.error || "Failed to save facility. Check input values.")
    } finally {
      setFacilitySaving(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("username")
    localStorage.removeItem("email")
    localStorage.removeItem("is_staff")
    localStorage.removeItem("is_superuser")
    localStorage.removeItem("role")
    navigate("/login")
  }

  // Key Hotel Metrics
  const metrics = useMemo(() => {
    const totalBookings = bookings.length
    const confirmedStays = bookings.filter((b) => b.status === "confirmed" || b.status === "completed").length
    const pendingVerifications = bookings.filter((b) => b.payment_status === "pending_verification" || b.status === "pending").length

    const totalGuests = bookings.reduce((sum, b) => sum + (Number(b.number_of_guests) || 1), 0)

    const totalRevenue = bookings
      .filter((b) => b.status === "confirmed" || b.status === "completed" || b.payment_status === "paid")
      .reduce((sum, b) => sum + parseFloat(b.total_price || 0), 0)

    const totalRooms = rooms.length
    const availableRooms = rooms.filter((r) => r.is_available).length
    const occupiedRooms = totalRooms - availableRooms
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0

    const pendingIssuesCount = roomRequests.filter((r) => r.status === "pending").length

    return {
      totalBookings,
      confirmedStays,
      pendingVerifications,
      totalGuests,
      totalRevenue,
      totalRooms,
      availableRooms,
      occupancyRate,
      pendingIssuesCount,
    }
  }, [bookings, rooms, roomRequests])

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        !q ||
        String(b.id).includes(q) ||
        (b.user_username || "").toLowerCase().includes(q) ||
        String(b.room_number || "").toLowerCase().includes(q) ||
        (b.payment_reference || "").toLowerCase().includes(q)

      const matchesStatus = statusFilter === "all" || b.status?.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesStatus
    })
  }, [bookings, searchQuery, statusFilter])

  // Filtered Room Requests
  const filteredRequests = useMemo(() => {
    return roomRequests.filter((r) => {
      if (requestFilter === "all") return true
      return r.status?.toLowerCase() === requestFilter.toLowerCase()
    })
  }, [roomRequests, requestFilter])

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#261C18]">
      {/* TOAST */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 bg-[#16A34A] text-white px-5 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span>{notification}</span>
        </div>
      )}

      {/* PROFESSIONAL STAFF HEADER */}
      <header className="sticky top-0 z-40 bg-[#1C1512] text-white border-b border-[#D97706]/30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Logo size="normal" isDark={true} href="/staff-dashboard" />

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#FBBF24] bg-[#2A211D] px-3 py-1.5 rounded-full border border-[#FBBF24]/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Staff: {username}</span>
            </div>

            <button
              onClick={logout}
              className="text-xs font-semibold px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 transition cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* HOTEL STATS & OVERVIEW PANEL */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Management Dashboard
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif-royal font-bold text-[#7F1D1D]">
                {HOTEL_INFO.name} Overview
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-[#E2D4C3] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-2xs uppercase font-bold tracking-wider">Total Revenue</span>
                <CreditCard className="w-4 h-4 text-[#7F1D1D]" />
              </div>
              <h3 className="text-2xl font-serif-royal font-bold text-[#7F1D1D]">
                रु {metrics.totalRevenue.toLocaleString()}
              </h3>
              <span className="text-2xs text-[#16A34A] font-semibold">Verified Payments (NPR)</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E2D4C3] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-2xs uppercase font-bold tracking-wider">Total Guests</span>
                <Users className="w-4 h-4 text-[#7F1D1D]" />
              </div>
              <h3 className="text-2xl font-serif-royal font-bold text-[#261C18]">
                {metrics.totalGuests} Guests
              </h3>
              <span className="text-2xs text-[#6B5E55]">Across {metrics.totalBookings} Reservations</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E2D4C3] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-2xs uppercase font-bold tracking-wider">Available Rooms</span>
                <BedDouble className="w-4 h-4 text-[#7F1D1D]" />
              </div>
              <h3 className="text-2xl font-serif-royal font-bold text-[#261C18]">
                {metrics.availableRooms} <span className="text-sm font-normal text-[#8C7A6B]">/ {metrics.totalRooms}</span>
              </h3>
              <span className="text-2xs text-emerald-700 font-semibold">{metrics.occupancyRate}% Occupancy</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E2D4C3] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-2xs uppercase font-bold tracking-wider">Room Issues</span>
                <Wrench className="w-4 h-4 text-[#D97706]" />
              </div>
              <h3 className="text-2xl font-serif-royal font-bold text-[#D97706]">
                {metrics.pendingIssuesCount} Pending
              </h3>
              <span className="text-2xs text-[#D97706] font-semibold">Needs Staff Attention</span>
            </div>
          </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex border-b border-[#E2D4C3] gap-4 text-xs sm:text-sm font-bold">
          <button
            onClick={() => setActiveTab("requests")}
            className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "requests"
                ? "border-[#7F1D1D] text-[#7F1D1D]"
                : "border-transparent text-[#6B5E55] hover:text-[#261C18]"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Room Requests & Issues</span>
            {metrics.pendingIssuesCount > 0 && (
              <span className="bg-[#D97706] text-white text-2xs px-2 py-0.5 rounded-full">
                {metrics.pendingIssuesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("bookings")}
            className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "bookings"
                ? "border-[#7F1D1D] text-[#7F1D1D]"
                : "border-transparent text-[#6B5E55] hover:text-[#261C18]"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Reservations & Payments ({bookings.length})</span>
            {metrics.pendingVerifications > 0 && (
              <span className="bg-amber-500 text-white text-2xs px-2 py-0.5 rounded-full">
                {metrics.pendingVerifications} review
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("rooms")}
            className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "rooms"
                ? "border-[#7F1D1D] text-[#7F1D1D]"
                : "border-transparent text-[#6B5E55] hover:text-[#261C18]"
            }`}
          >
            <BedDouble className="w-4 h-4" />
            <span>Rooms Grid ({rooms.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("facilities")}
            className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === "facilities"
                ? "border-[#7F1D1D] text-[#7F1D1D]"
                : "border-transparent text-[#6B5E55] hover:text-[#261C18]"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Facilities ({facilities.length})</span>
          </button>
        </div>

        {/* TAB 1: GUEST ROOM REQUESTS & ISSUES */}
        {activeTab === "requests" && (
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E2D4C3] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2D4C3]">
              <div>
                <h2 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                  Guest Room Requests & Issues
                </h2>
                <p className="text-xs text-[#6B5E55] mt-0.5">
                  Live feed of room issues submitted by guests. Mark in progress or resolved to notify the guest.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {["all", "pending", "in_progress", "resolved"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setRequestFilter(st)}
                    className={`text-2xs font-bold px-3 py-1.5 rounded-lg capitalize transition cursor-pointer ${
                      requestFilter === st
                        ? "bg-[#7F1D1D] text-white"
                        : "bg-[#FAF7F2] text-[#6B5E55] hover:bg-[#EAE1D5]"
                    }`}
                  >
                    {st.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-[#8C7A6B]">
                Loading room requests...
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8C7A6B]">
                No room requests found under current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((req) => {
                  const isPending = req.status === "pending"
                  const isInProgress = req.status === "in_progress"
                  const isResolved = req.status === "resolved"

                  return (
                    <div
                      key={req.id}
                      className={`p-5 rounded-2xl border transition ${
                        isPending
                          ? "bg-amber-50/60 border-amber-300"
                          : isInProgress
                          ? "bg-blue-50/60 border-blue-300"
                          : "bg-[#FAF7F2] border-[#E2D4C3]"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#7F1D1D] text-white">
                              Room #{req.room_number}
                            </span>
                            <span className="text-xs font-bold text-[#261C18]">
                              {req.category_display || req.category}
                            </span>
                            <span className="text-2xs text-[#8C7A6B]">
                              • Guest: <strong>{req.guest_username || "Guest"}</strong>
                            </span>
                            <span className="text-2xs text-[#8C7A6B]">
                              ({new Date(req.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                            </span>
                          </div>

                          <p className="text-xs text-[#261C18] leading-relaxed">
                            {req.details}
                          </p>

                          {req.staff_notes && (
                            <p className="text-2xs text-[#16A34A] font-semibold">
                              ✓ Resolution Note: {req.staff_notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          {isPending && (
                            <button
                              onClick={() => updateRequestStatus(req.id, "in_progress")}
                              disabled={actionLoading === `req-${req.id}`}
                              className="text-2xs font-bold px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer shadow-xs"
                            >
                              Assign / In Progress
                            </button>
                          )}

                          {!isResolved && (
                            <button
                              onClick={() => {
                                const note = window.prompt("Resolution Note for Guest (optional):", "Fixed and checked by housekeeping")
                                updateRequestStatus(req.id, "resolved", note || "Resolved")
                              }}
                              disabled={actionLoading === `req-${req.id}`}
                              className="text-2xs font-bold px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white transition cursor-pointer shadow-xs"
                            >
                              ✓ Mark Resolved / Fixed
                            </button>
                          )}

                          {isResolved && (
                            <span className="text-2xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                              ✓ Fixed & Resolved
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: RESERVATIONS & PAYMENTS */}
        {activeTab === "bookings" && (
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E2D4C3] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2D4C3]">
              <div>
                <h2 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                  Reservations & Payment Approvals
                </h2>
                <p className="text-xs text-[#6B5E55] mt-0.5">
                  Click on the <strong>Payment Status</strong> badge to check transaction codes and confirm bookings.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Search guest or room..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] text-xs text-[#261C18] outline-none w-48"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] text-xs text-[#261C18] outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8C7A6B]">
                No bookings found matching current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2D4C3] bg-[#FAF7F2] text-[#6B5E55] uppercase font-bold text-2xs">
                      <th className="py-3 px-4">Ref</th>
                      <th className="py-3 px-4">Guest</th>
                      <th className="py-3 px-4">Room</th>
                      <th className="py-3 px-4">Stay Dates</th>
                      <th className="py-3 px-4">Amount (रु)</th>
                      <th className="py-3 px-4">Payment Status</th>
                      <th className="py-3 px-4">Booking Status</th>
                      <th className="py-3 px-4 text-right">Staff Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2D4C3]/60">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF7F2]/80 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#7F1D1D]">
                          #{b.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-[#261C18] block">{b.user_username || "Guest"}</span>
                          <span className="text-2xs text-[#8C7A6B]">{b.number_of_guests} Guest(s)</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-[#261C18] block">Room {b.room_number || b.room}</span>
                          <span className="text-2xs text-[#8C7A6B] capitalize">{b.room_type}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span>{b.check_in}</span>
                          <span className="text-2xs text-[#8C7A6B] block">to {b.check_out}</span>
                          {b.facility_details && b.facility_details.length > 0 && (
                            <div className="mt-1 pt-1 border-t border-[#E2D4C3]/50">
                              <span className="text-2xs font-bold text-[#D97706] block mb-0.5">Amenities:</span>
                              <div className="flex flex-wrap gap-1">
                                {b.facility_details.map(fac => (
                                  <span key={fac.id} className="text-[9px] bg-[#FAF7F2] border border-[#E2D4C3] text-[#5A4B42] px-1.5 py-0.5 rounded">
                                    {fac.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#7F1D1D]">
                          रु {parseFloat(b.total_price || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => setPaymentModalBooking(b)}
                            className={`text-2xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 cursor-pointer transition ${
                              b.payment_status === "paid"
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                                : b.payment_status === "pending_verification"
                                ? "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 animate-pulse"
                                : "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100"
                            }`}
                            title="Click to check payment verification details and transaction code"
                          >
                            <CreditCard className="w-3 h-3" />
                            <span>
                              {b.payment_status === "paid"
                                ? "Paid & Verified"
                                : b.payment_status === "pending_verification"
                                ? "Pending Review (Check)"
                                : "Unpaid"}
                            </span>
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-2xs font-bold px-2.5 py-0.5 rounded-full ${
                              b.status === "confirmed"
                                ? "bg-emerald-600 text-white"
                                : b.status === "pending"
                                ? "bg-amber-500 text-white"
                                : b.status === "completed"
                                ? "bg-sky-600 text-white"
                                : "bg-rose-600 text-white"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {b.status === "pending" && (
                              <button
                                onClick={() => setPaymentModalBooking(b)}
                                className="px-3 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-2xs font-bold shadow-xs cursor-pointer flex items-center gap-1"
                                title="Review Payment & Confirm Booking"
                              >
                                <span>✓ Confirm Stay</span>
                              </button>
                            )}

                            {b.status === "confirmed" && (
                              <button
                                onClick={() => updateBookingStatus(b.id, "completed")}
                                disabled={actionLoading === b.id}
                                className="px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-2xs font-bold shadow-xs cursor-pointer"
                              >
                                Check-Out
                              </button>
                            )}

                            {b.status !== "cancelled" && b.status !== "completed" && (
                              <button
                                onClick={() => updateBookingStatus(b.id, "cancelled")}
                                disabled={actionLoading === b.id}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-2xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 3: ROOMS GRID (WITH ADD ROOM & IMAGE URL) */}
        {activeTab === "rooms" && (
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E2D4C3] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2D4C3]">
              <div>
                <h2 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                  Hotel Rooms & Inventory Management
                </h2>
                <p className="text-xs text-[#6B5E55] mt-0.5">
                  Manage hotel room listings, upload/paste custom room images, and update live rates
                </p>
              </div>

              <button
                onClick={handleOpenAddRoom}
                className="px-4 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add New Room</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {rooms.map((room, idx) => {
                const meta = getRoomMedia(room, idx)
                return (
                  <div
                    key={room.id}
                    className="p-4 rounded-2xl border border-[#E2D4C3] bg-[#FAF7F2] space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-32 rounded-xl overflow-hidden">
                        <img src={meta.image} alt="" className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 bg-[#1C1512]/80 text-[#FBBF24] text-2xs font-bold px-2 py-0.5 rounded">
                          Room #{room.room_number}
                        </div>
                        {room.image_url && (
                          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-2xs px-2 py-0.5 rounded">
                            Custom Image ✓
                          </div>
                        )}
                      </div>
                      <div className="pt-2">
                        <h4 className="font-bold text-xs text-[#261C18]">{meta.title}</h4>
                        <span className="text-2xs text-[#6B5E55] capitalize">{room.room_type} • Max {room.capacity} Guests</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#E8DCCB]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#7F1D1D]">
                          रु {parseFloat(room.price_per_night || 0).toLocaleString()}
                        </span>
                        <span
                          className={`text-2xs font-bold px-2 py-0.5 rounded-full ${
                            room.is_available ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {room.is_available ? "Available" : "Occupied"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 pt-1">
                        <button
                          onClick={() => handleOpenEditRoom(room)}
                          className="flex-1 py-1 rounded-lg bg-white border border-[#E2D4C3] text-2xs font-bold text-[#5A4B42] hover:bg-[#FAF7F2] transition cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit / Photo</span>
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.id, room.room_number)}
                          disabled={actionLoading === `del-${room.id}`}
                          className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-2xs transition cursor-pointer"
                          title="Delete room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* FACILITIES TAB */}
        {activeTab === "facilities" && (
          <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E2D4C3] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2D4C3]">
              <div>
                <h2 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                  Hotel Facilities & Amenities
                </h2>
                <p className="text-xs text-[#6B5E55] mt-0.5">
                  Add extra amenities guests can select during booking (e.g. Swimming Pool, Spa). Each has an extra charge.
                </p>
              </div>
              <button
                onClick={handleOpenAddFacility}
                className="px-4 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Facility</span>
              </button>
            </div>

            {facilities.length === 0 ? (
              <div className="py-12 text-center text-[#8C7A6B] space-y-2">
                <Sparkles className="w-10 h-10 mx-auto text-[#E2D4C3]" />
                <p className="text-sm">No facilities added yet.</p>
                <p className="text-xs">Add amenities like Swimming Pool, Spa, Gym etc. Guests can select these during booking.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="p-4 rounded-2xl border border-[#E2D4C3] bg-[#FAF7F2] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#7F1D1D]/10 text-[#7F1D1D] flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#261C18]">{fac.name}</h4>
                        <span className="text-xs text-[#B45309] font-semibold">
                          + रु {parseFloat(fac.price || 0).toLocaleString()} / stay
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenEditFacility(fac)}
                      className="w-full py-1.5 rounded-lg bg-white border border-[#E2D4C3] text-2xs font-bold text-[#5A4B42] hover:bg-[#FAF7F2] transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* CHECK PAYMENT STATUS & VERIFICATION MODAL */}
      {paymentModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-lg border border-[#E2D4C3] relative space-y-5">
            <button
              onClick={() => setPaymentModalBooking(null)}
              className="absolute top-5 right-5 text-[#8C7A6B] hover:text-[#261C18] p-2 rounded-xl hover:bg-[#FAF7F2] transition cursor-pointer"
            >
              ✕
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-[#E2D4C3]">
              <div className="w-10 h-10 rounded-xl bg-[#7F1D1D]/10 text-[#7F1D1D] flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xs uppercase font-bold text-[#B45309]">Staff Verification</span>
                <h3 className="text-lg font-serif-royal font-bold text-[#7F1D1D]">
                  Payment Status: Booking #{paymentModalBooking.id}
                </h3>
              </div>
            </div>

            {/* Status Highlight Box */}
            <div
              className={`p-4 rounded-2xl border text-xs flex items-center justify-between ${
                paymentModalBooking.payment_status === "paid"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : paymentModalBooking.payment_status === "pending_verification"
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-rose-50 border-rose-300 text-rose-900"
              }`}
            >
              <div>
                <span className="text-2xs font-bold uppercase tracking-wider block opacity-75">
                  Current Payment Status
                </span>
                <strong className="text-sm font-bold block mt-0.5">
                  {paymentModalBooking.payment_status === "paid"
                    ? "✓ Paid & Verified (भुक्तानी प्रमाणित)"
                    : paymentModalBooking.payment_status === "pending_verification"
                    ? "⏳ Customer Marked as Paid (जाँच बाँकी)"
                    : "⚠️ Unpaid (भुक्तानी बाँकी)"}
                </strong>
              </div>
              <span
                className={`text-2xs font-bold px-2.5 py-1 rounded-full uppercase ${
                  paymentModalBooking.payment_status === "paid"
                    ? "bg-emerald-600 text-white"
                    : paymentModalBooking.payment_status === "pending_verification"
                    ? "bg-amber-500 text-white"
                    : "bg-rose-600 text-white"
                }`}
              >
                {paymentModalBooking.payment_status}
              </span>
            </div>

            {/* Detailed Info Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF7F2] p-4 rounded-2xl border border-[#E8DCCB]">
              <div>
                <span className="text-2xs text-[#8C7A6B] block font-bold uppercase">Guest</span>
                <span className="font-bold text-[#261C18]">{paymentModalBooking.user_username || "Guest"}</span>
              </div>
              <div>
                <span className="text-2xs text-[#8C7A6B] block font-bold uppercase">Room</span>
                <span className="font-bold text-[#261C18]">
                  Room {paymentModalBooking.room_number || paymentModalBooking.room} ({paymentModalBooking.room_type})
                </span>
              </div>
              <div>
                <span className="text-2xs text-[#8C7A6B] block font-bold uppercase">Stay Dates</span>
                <span className="text-[#261C18]">{paymentModalBooking.check_in} → {paymentModalBooking.check_out}</span>
              </div>
              <div>
                <span className="text-2xs text-[#8C7A6B] block font-bold uppercase">Total Amount Due</span>
                <strong className="text-[#7F1D1D] text-sm font-serif-royal">
                  रु {parseFloat(paymentModalBooking.total_price || 0).toLocaleString()}
                </strong>
              </div>
            </div>

            {/* Transaction Ref & Merchant Verification */}
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#E2D4C3] text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[#8C7A6B] font-bold uppercase text-2xs">Transaction Code / Ref:</span>
                <span className="font-mono text-xs bg-white px-3 py-1 rounded-lg border border-[#E2D4C3] font-black text-[#7F1D1D] tracking-wide">
                  {paymentModalBooking.payment_reference || `DH-PAY-${paymentModalBooking.id}`}
                </span>
              </div>
              <p className="text-2xs text-[#6B5E55] pt-1.5 border-t border-[#E8DCCB]">
                💡 <em>Verify this Reference Code and NPR Amount in your Fonepay / eSewa Merchant statement before confirming.</em>
              </p>
            </div>

            {/* Action Buttons & Confirmed State */}
            <div className="space-y-2 pt-2 border-t border-[#E2D4C3]">
              {paymentModalBooking.payment_status !== "paid" ? (
                <button
                  onClick={() => {
                    updateBookingStatus(paymentModalBooking.id, "confirmed", "paid")
                  }}
                  disabled={actionLoading === paymentModalBooking.id}
                  className="w-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-xs transition cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {actionLoading === paymentModalBooking.id
                      ? "Verifying Payment..."
                      : `✓ Confirm Payment & Approve Booking (Ref: ${paymentModalBooking.payment_reference || `DH-PAY-${paymentModalBooking.id}`})`}
                  </span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs space-y-1.5 text-left">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Payment Confirmed & Verified!</span>
                  </div>
                  <div className="flex justify-between text-2xs pt-1 border-t border-emerald-200/80">
                    <span className="text-emerald-800">Confirmed Txn Code:</span>
                    <strong className="font-mono text-emerald-950">{paymentModalBooking.payment_reference || `DH-PAY-${paymentModalBooking.id}`}</strong>
                  </div>
                  <div className="flex justify-between text-2xs">
                    <span className="text-emerald-800">Confirmed Amount:</span>
                    <strong className="text-emerald-950">रु {parseFloat(paymentModalBooking.total_price || 0).toLocaleString()}</strong>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {paymentModalBooking.payment_status === "pending_verification" && (
                  <button
                    onClick={() => {
                      updateBookingStatus(paymentModalBooking.id, "pending", "unpaid")
                    }}
                    disabled={actionLoading === paymentModalBooking.id}
                    className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold py-2 rounded-xl text-xs transition cursor-pointer"
                  >
                    Mark as Unpaid (Reject)
                  </button>
                )}
                <button
                  onClick={() => setPaymentModalBooking(null)}
                  className="flex-1 bg-[#FAF7F2] hover:bg-[#EAE1D5] text-[#6B5E55] font-semibold py-2 rounded-xl text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT ROOM MODAL WITH IMAGE URL */}
      {roomModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-lg border border-[#E2D4C3] relative space-y-4 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setRoomModalOpen(false)}
              className="absolute top-5 right-5 text-[#8C7A6B] hover:text-[#261C18] p-2 rounded-xl hover:bg-[#FAF7F2] transition cursor-pointer"
            >
              ✕
            </button>

            <div className="pb-3 border-b border-[#E2D4C3]">
              <span className="text-2xs uppercase font-bold text-[#B45309]">Room Inventory</span>
              <h3 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                {editingRoomId ? `Edit Room #${roomForm.room_number}` : "Add New Hotel Room"}
              </h3>
            </div>

            {roomFormError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{roomFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveRoom} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Room Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 401"
                    value={roomForm.room_number}
                    onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                    required
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Room Type
                  </label>
                  <select
                    value={roomForm.room_type}
                    onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] font-medium"
                  >
                    <option value="single">Single Haven</option>
                    <option value="double">Double Chamber</option>
                    <option value="deluxe">Royal Heritage Suite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Rate per Night (रु)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="e.g. 6500"
                    value={roomForm.price_per_night}
                    onChange={(e) => setRoomForm({ ...roomForm, price_per_night: e.target.value })}
                    required
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Capacity (Guests)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                    required
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D]"
                  />
                </div>
              </div>

              {/* ROOM IMAGE URL FIELD & PREVIEW */}
              <div className="space-y-2 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E2D4C3]">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
                  Room Image URL (कोठाको तस्बिर लिङ्क)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or paste image URL"
                  value={roomForm.image_url}
                  onChange={(e) => setRoomForm({ ...roomForm, image_url: e.target.value })}
                  className="w-full rounded-xl border border-[#E2D4C3] bg-white px-3.5 py-2 text-xs text-[#261C18] outline-none focus:border-[#7F1D1D]"
                />

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-2xs text-[#8C7A6B]">Sample Presets:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setRoomForm({
                        ...roomForm,
                        image_url:
                          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80",
                      })
                    }
                    className="text-2xs font-semibold px-2 py-0.5 rounded bg-white border border-[#E2D4C3] hover:bg-[#EAE1D5] cursor-pointer"
                  >
                    Suite Photo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRoomForm({
                        ...roomForm,
                        image_url:
                          "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80",
                      })
                    }
                    className="text-2xs font-semibold px-2 py-0.5 rounded bg-white border border-[#E2D4C3] hover:bg-[#EAE1D5] cursor-pointer"
                  >
                    Double Photo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRoomForm({
                        ...roomForm,
                        image_url:
                          "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80",
                      })
                    }
                    className="text-2xs font-semibold px-2 py-0.5 rounded bg-white border border-[#E2D4C3] hover:bg-[#EAE1D5] cursor-pointer"
                  >
                    Single Photo
                  </button>
                </div>

                {/* Live Image Preview */}
                {roomForm.image_url && (
                  <div className="mt-2 rounded-xl overflow-hidden h-32 border border-[#E2D4C3] relative">
                    <img
                      src={roomForm.image_url}
                      alt="Room Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
                      }}
                    />
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-2xs px-2 py-0.5 rounded">
                      Live Image Preview ✓
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="roomAvailable"
                  checked={roomForm.is_available}
                  onChange={(e) => setRoomForm({ ...roomForm, is_available: e.target.checked })}
                  className="rounded text-[#7F1D1D] focus:ring-[#7F1D1D]"
                />
                <label htmlFor="roomAvailable" className="font-semibold text-xs text-[#261C18] cursor-pointer">
                  Room is Available for Booking (सुलभ / खाली)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2D4C3]">
                <button
                  type="button"
                  onClick={() => setRoomModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B5E55] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={roomSaving}
                  className="px-5 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] disabled:opacity-60 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                >
                  {roomSaving ? "Saving..." : editingRoomId ? "Update Room" : "Add Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ADD FACILITY MODAL */}
      {facilityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-md border border-[#E2D4C3] relative space-y-4">
            <button
              onClick={() => setFacilityModalOpen(false)}
              className="absolute top-5 right-5 text-[#8C7A6B] hover:text-[#261C18] p-2 rounded-xl hover:bg-[#FAF7F2] transition cursor-pointer"
            >
              ✕
            </button>
            <div className="pb-3 border-b border-[#E2D4C3]">
              <span className="text-2xs uppercase font-bold text-[#B45309]">Amenities</span>
              <h3 className="text-xl font-serif-royal font-bold text-[#7F1D1D]">
                {editingFacilityId ? "Edit Facility" : "Add New Facility"}
              </h3>
            </div>

            {facilityFormError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{facilityFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveFacility} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Facility Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Swimming Pool, Spa, Gym"
                  value={facilityForm.name}
                  onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#261C18] outline-none focus:border-[#7F1D1D]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                  Extra Charge per Stay (रु)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 500"
                  value={facilityForm.price}
                  onChange={(e) => setFacilityForm({ ...facilityForm, price: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#261C18] outline-none focus:border-[#7F1D1D]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2D4C3]">
                <button
                  type="button"
                  onClick={() => setFacilityModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B5E55] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={facilitySaving}
                  className="px-5 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] disabled:opacity-60 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                >
                  {facilitySaving ? "Saving..." : editingFacilityId ? "Update Facility" : "Add Facility"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffDashboard
