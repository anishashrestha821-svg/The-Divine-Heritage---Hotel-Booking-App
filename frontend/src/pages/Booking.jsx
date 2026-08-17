import { useEffect, useState, useCallback, useMemo } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import {
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ArrowRight,
  ArrowLeft,
  BedDouble,
  ShieldCheck,
  Check,
  Clock,
  Sparkles,
  MapPin,
  Eye,
  User,
  LogIn
} from "lucide-react"
import api from "../services/api"
import Logo from "../components/Logo"
import RoomDetailsModal from "../components/RoomDetailsModal"
import PaymentQRModal from "../components/PaymentQRModal"
import { HOTEL_INFO, getRoomMedia } from "../services/roomData"

export default function Booking() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const token = localStorage.getItem("token")
  const isStaff = localStorage.getItem("is_staff") === "true"
  const username = localStorage.getItem("username") || "Guest"
  const userEmail = localStorage.getItem("email") || ""

  const [rooms, setRooms] = useState([])
  const [facilities, setFacilities] = useState([])
  const [dataLoading, setDataLoading] = useState(true)

  // Selection states
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "")
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "")
  const [guests, setGuests] = useState(Number(searchParams.get("guests")) || 1)
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [roomTypeFilter, setRoomTypeFilter] = useState("all")

  // Modals & Confirmation States
  const [selectedRoomDetailsModal, setSelectedRoomDetailsModal] = useState(null)
  const [createdBooking, setCreatedBooking] = useState(null)
  const [showQRModal, setShowQRModal] = useState(false)
  const [showAuthRequiredModal, setShowAuthRequiredModal] = useState(false)
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState("")

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [qrActionLoading, setQrActionLoading] = useState(false)

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], [])

  const fetchData = useCallback(async () => {
    try {
      setDataLoading(true)
      const [roomsRes, facRes] = await Promise.all([
        api.get("rooms/"),
        api.get("facilities/"),
      ])
      const roomList = roomsRes.data || []
      setRooms(roomList)
      setFacilities(facRes.data || [])

      // Check if room param was provided
      const roomIdParam = searchParams.get("room")
      if (roomIdParam && roomList.length > 0) {
        const matched = roomList.find((r) => String(r.id) === String(roomIdParam))
        if (matched) {
          setSelectedRoom(matched)
        }
      } else if (roomList.length > 0 && !selectedRoom) {
        const availableFirst = roomList.find((r) => r.is_available) || roomList[0]
        setSelectedRoom(availableFirst)
      }
    } catch (err) {
      console.error("Error loading booking options:", err)
    } finally {
      setDataLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredRooms = useMemo(() => {
    if (roomTypeFilter === "all") return rooms
    return rooms.filter((r) => r.room_type?.toLowerCase() === roomTypeFilter.toLowerCase())
  }, [rooms, roomTypeFilter])

  const calculatedNights = useMemo(() => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = end.getTime() - start.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays > 0 ? diffDays : 0
  }, [checkIn, checkOut])

  const calculatedTotal = useMemo(() => {
    if (!selectedRoom || calculatedNights <= 0) return "0.00"
    let total = calculatedNights * Number(selectedRoom.price_per_night)

    selectedFacilities.forEach((facId) => {
      const fac = facilities.find((f) => f.id === facId)
      if (fac) {
        total += Number(fac.price)
      }
    })

    return total.toFixed(2)
  }, [selectedRoom, calculatedNights, selectedFacilities, facilities])

  const toggleFacility = (facId) => {
    setSelectedFacilities((prev) =>
      prev.includes(facId) ? prev.filter((id) => id !== facId) : [...prev, facId]
    )
  }

  const handleCreateBooking = async (e) => {
    e.preventDefault()
    setError("")

    if (!selectedRoom) {
      setError("Please select a room to reserve.")
      return
    }

    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.")
      return
    }

    if (calculatedNights <= 0) {
      setError("Check-out date must be after check-in date.")
      return
    }

    if (guests > selectedRoom.capacity) {
      setError(
        `Selected room maximum capacity is ${selectedRoom.capacity} guest(s). Please reduce guest count or choose a larger suite.`
      )
      return
    }

    // If user is not logged in, prompt them to sign in or create an account
    if (!token) {
      setShowAuthRequiredModal(true)
      return
    }

    setLoading(true)

    try {
      const payload = {
        room: selectedRoom.id,
        check_in: checkIn,
        check_out: checkOut,
        number_of_guests: Number(guests),
        facilities: selectedFacilities,
      }

      const res = await api.post("bookings/", payload)
      setCreatedBooking(res.data)
    } catch (err) {
      console.error("Booking error:", err)
      if (err.response?.data?.error) {
        setError(err.response.data.error)
      } else if (err.response?.data?.non_field_errors) {
        setError(err.response.data.non_field_errors.join(" "))
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data)
      } else if (err.response?.data) {
        const firstKey = Object.keys(err.response.data)[0]
        const val = err.response.data[firstKey]
        setError(`${firstKey}: ${Array.isArray(val) ? val.join(", ") : String(val)}`)
      } else {
        setError("Failed to create reservation. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsPaid = async (bookingId) => {
    try {
      setQrActionLoading(true)
      await api.post(`bookings/${bookingId}/mark-paid/`)
      setPaymentSuccessMsg("Payment verified! Hotel reception will confirm your stay.")
      if (createdBooking && createdBooking.id === bookingId) {
        setCreatedBooking((prev) =>
          prev ? { ...prev, payment_status: "pending_verification", status: "pending" } : null
        )
      }
      setTimeout(() => {
        setPaymentSuccessMsg("")
      }, 4000)
    } catch (err) {
      console.error("Failed to mark paid:", err)
      alert(err.response?.data?.error || "Failed to submit payment verification.")
    } finally {
      setQrActionLoading(false)
    }
  }

  const selectedMedia = selectedRoom ? getRoomMedia(selectedRoom) : null

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#261C18] flex flex-col selection:bg-[#7F1D1D] selection:text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2D4C3] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo href={token ? "/dashboard" : "/"} />

          <div className="flex items-center gap-3">
            {token ? (
              <Link
                to="/dashboard"
                className="text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl text-[#7F1D1D] hover:bg-[#FAF7F2] border border-[#E2D4C3] transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>My Dashboard</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/"
                  className="text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl text-[#6B5E55] hover:text-[#261C18] transition flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
                <Link
                  to="/login"
                  className="text-xs sm:text-sm font-bold px-4 py-2 rounded-xl bg-[#7F1D1D] text-white hover:bg-[#991B1B] shadow-xs transition flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full space-y-8">
        {/* Page Title */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-2xs uppercase font-bold tracking-[0.25em] text-[#B45309]">
              Direct Reservation
            </span>
            <span className="text-2xs text-[#8C7A6B] font-nepali">
              • अतिथि देवो भव:
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D]">
            Reserve Your Heritage Stay
          </h1>
          <p className="text-xs sm:text-sm text-[#5A4B42]">
            Book directly with {HOTEL_INFO.name} for guaranteed best rates, instant Nepali QR payment, and complimentary morning herbal tea.
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ── 2-COLUMN BOOKING WORKFLOW ── */}
        <form onSubmit={handleCreateBooking} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Room Selection & Stay Details */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Select Room */}
            <div className="p-6 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8DCCB]">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#7F1D1D] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h3 className="font-serif-royal font-bold text-base sm:text-lg text-[#7F1D1D]">
                    Choose Your Suite
                  </h3>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-1 p-1 rounded-xl bg-[#FAF7F2] border border-[#E2D4C3]">
                  {["all", "single", "double", "deluxe"].map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setRoomTypeFilter(t)}
                      className={`px-3 py-1 rounded-lg text-2xs font-bold uppercase transition cursor-pointer ${
                        roomTypeFilter === t
                          ? "bg-[#7F1D1D] text-white"
                          : "text-[#6B5E55] hover:text-[#261C18]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Room Cards Selector */}
              {dataLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-44 rounded-2xl bg-[#FAF7F2] animate-pulse border border-[#E2D4C3]" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredRooms.map((room) => {
                    const media = getRoomMedia(room)
                    const isSelected = selectedRoom?.id === room.id
                    const isAvailable = room.is_available !== false

                    return (
                      <div
                        key={room.id}
                        onClick={() => isAvailable && setSelectedRoom(room)}
                        className={`group relative rounded-2xl border-2 transition-all p-4 flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? "border-[#7F1D1D] bg-[#FAF7F2] ring-2 ring-[#7F1D1D]/20 shadow-md"
                            : "border-[#E2D4C3] bg-white hover:border-[#B45309]/50 shadow-xs"
                        } ${!isAvailable ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="space-y-3">
                          <div className="relative h-32 rounded-xl overflow-hidden bg-[#1C1512]">
                            <img
                              src={media.image}
                              alt={media.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-2xs font-bold uppercase">
                              #{room.room_number} • {room.room_type}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedRoomDetailsModal(room)
                              }}
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 hover:bg-white text-[#7F1D1D] transition shadow-xs cursor-pointer"
                              title="View Full Room Specs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div>
                            <div className="flex items-center justify-between">
                              <h4 className="font-serif-royal font-bold text-sm text-[#7F1D1D]">
                                {media.title}
                              </h4>
                              {isSelected && (
                                <span className="w-5 h-5 rounded-full bg-[#7F1D1D] text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3 font-bold" />
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-2xs text-[#6B5E55] pt-1">
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3 text-[#B45309]" /> Max {room.capacity}
                              </span>
                              <span className="flex items-center gap-1">
                                <BedDouble className="w-3 h-3 text-[#B45309]" /> {media.bedType?.split("(")[0]}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#E8DCCB] mt-3 flex items-center justify-between text-xs">
                          <span className="text-2xs text-[#8C7A6B] uppercase font-bold">Rate</span>
                          <span className="font-bold text-[#7F1D1D] font-serif-royal">
                            रु {Number(room.price_per_night).toLocaleString()} / night
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Step 2: Stay Dates & Guests */}
            <div className="p-6 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DCCB]">
                <span className="w-6 h-6 rounded-full bg-[#7F1D1D] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h3 className="font-serif-royal font-bold text-base sm:text-lg text-[#7F1D1D]">
                  Dates & Party Size
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Check-In Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                  <span className="block text-2xs text-[#8C7A6B] mt-1">Check-in: 2:00 PM</span>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Check-Out Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={checkIn || todayStr}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                  <span className="block text-2xs text-[#8C7A6B] mt-1">Check-out: 12:00 PM</span>
                </div>

                <div>
                  <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                    Number of Guests *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedRoom ? selectedRoom.capacity : 4}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                  />
                  <span className="block text-2xs text-[#8C7A6B] mt-1">
                    Max: {selectedRoom ? selectedRoom.capacity : 1} guest(s)
                  </span>
                </div>
              </div>
            </div>

            {/* Step 3: Optional Facilities & Amenities */}
            {facilities.length > 0 && (
              <div className="p-6 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8DCCB]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#7F1D1D] text-white text-xs font-bold flex items-center justify-center">
                      3
                    </span>
                    <h3 className="font-serif-royal font-bold text-base sm:text-lg text-[#7F1D1D]">
                      Enhance Your Experience (Optional)
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {facilities.map((fac) => {
                    const isChecked = selectedFacilities.includes(fac.id)
                    return (
                      <label
                        key={fac.id}
                        className={`flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer ${
                          isChecked
                            ? "bg-amber-50/70 border-[#C69214] ring-1 ring-[#C69214]"
                            : "bg-[#FAF7F2] border-[#E2D4C3] hover:border-[#B45309]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleFacility(fac.id)}
                            className="rounded border-[#C69214] text-[#7F1D1D] focus:ring-[#7F1D1D] cursor-pointer"
                          />
                          <span className="text-xs font-bold text-[#261C18]">{fac.name}</span>
                        </div>
                        <span className="text-xs font-bold text-[#7F1D1D] font-serif-royal">
                          + रु {Number(fac.price).toLocaleString()}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Sticky Booking Folio Summary */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D4C3] shadow-royal-lg space-y-6">
              <div className="space-y-1 pb-4 border-b border-[#E8DCCB]">
                <span className="text-2xs uppercase font-bold tracking-wider text-[#B45309]">
                  Reservation Summary
                </span>
                <h3 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                  Booking Folio
                </h3>
              </div>

              {/* Selected Suite Preview */}
              {selectedRoom && selectedMedia ? (
                <div className="flex gap-4 p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3]">
                  <img
                    src={selectedMedia.image}
                    alt="Suite"
                    className="w-24 h-20 object-cover rounded-xl border border-[#E2D4C3]"
                  />
                  <div className="flex-1 space-y-1">
                    <span className="text-2xs uppercase font-bold text-[#B45309] block">
                      Room #{selectedRoom.room_number} • {selectedRoom.room_type}
                    </span>
                    <h4 className="font-serif-royal font-bold text-xs sm:text-sm text-[#7F1D1D]">
                      {selectedMedia.title}
                    </h4>
                    <span className="text-2xs text-[#6B5E55] block">
                      Up to {selectedRoom.capacity} Guests
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 text-center">
                  Please select a room above
                </div>
              )}

              {/* Dates & Nights Breakdown */}
              <div className="space-y-2.5 text-xs text-[#5A4B42]">
                <div className="flex justify-between py-1 border-b border-[#FAF7F2]">
                  <span>Check-In</span>
                  <strong className="text-[#261C18]">{checkIn || "Select date"}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#FAF7F2]">
                  <span>Check-Out</span>
                  <strong className="text-[#261C18]">{checkOut || "Select date"}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#FAF7F2]">
                  <span>Duration</span>
                  <strong className="text-[#7F1D1D]">{calculatedNights} Night(s)</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#FAF7F2]">
                  <span>Guests</span>
                  <strong className="text-[#261C18]">{guests} Guest(s)</strong>
                </div>
              </div>

              {/* Price Calculation Table */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] space-y-2.5 text-xs">
                <div className="flex justify-between text-[#6B5E55]">
                  <span>
                    Room Rate ({calculatedNights} × रु{" "}
                    {selectedRoom ? Number(selectedRoom.price_per_night).toLocaleString() : 0})
                  </span>
                  <span>
                    रु{" "}
                    {selectedRoom && calculatedNights > 0
                      ? (calculatedNights * Number(selectedRoom.price_per_night)).toLocaleString()
                      : "0"}
                  </span>
                </div>

                {selectedFacilities.map((facId) => {
                  const fac = facilities.find((f) => f.id === facId)
                  if (!fac) return null
                  return (
                    <div key={fac.id} className="flex justify-between text-[#6B5E55]">
                      <span>+ {fac.name}</span>
                      <span>रु {Number(fac.price).toLocaleString()}</span>
                    </div>
                  )
                })}

                <div className="pt-3 border-t border-[#E8DCCB] flex justify-between items-center text-sm font-bold text-[#7F1D1D]">
                  <span>Total Amount Due</span>
                  <span className="text-lg font-serif-royal">
                    रु {parseFloat(calculatedTotal).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Booking Confirmation CTA */}
              <button
                type="submit"
                disabled={loading || !selectedRoom || calculatedNights <= 0}
                className="w-full py-3.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <span>Processing Reservation...</span>
                ) : (
                  <>
                    <span>Confirm & Proceed to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-[11px] text-[#6B5E55] text-center space-y-1">
                <p className="flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7F1D1D]" /> Free cancellation up to 48h prior
                </p>
                <p className="text-2xs text-[#8C7A6B]">
                  Payment supported via Fonepay, eSewa, Khalti, or at Front Desk
                </p>
              </div>
            </div>
          </div>
        </form>
      </main>

      {/* ── AUTH REQUIRED MODAL (If user is not logged in when confirming) ── */}
      {showAuthRequiredModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg overflow-hidden flex flex-col p-6 sm:p-8 space-y-6 text-center">
            <div className="w-14 h-14 rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D] flex items-center justify-center mx-auto shadow-xs">
              <User className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <span className="text-2xs uppercase font-bold tracking-widest text-[#B45309]">
                Account Required
              </span>
              <h3 className="font-serif-royal font-bold text-xl text-[#7F1D1D]">
                Sign In to Complete Booking
              </h3>
              <p className="text-xs text-[#5A4B42] leading-relaxed">
                Please sign in with your credentials or create a new guest account to secure your reservation folio.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] text-xs space-y-1 text-[#6B5E55]">
              <div className="flex justify-between font-bold text-[#261C18]">
                <span>Selected:</span>
                <span>Room #{selectedRoom?.room_number} ({selectedRoom?.room_type})</span>
              </div>
              <div className="flex justify-between">
                <span>Stay:</span>
                <span>{checkIn} to {checkOut} ({calculatedNights} nights)</span>
              </div>
              <div className="flex justify-between font-bold text-[#7F1D1D]">
                <span>Total:</span>
                <span>रु {parseFloat(calculatedTotal).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                to="/login"
                className="w-full py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Account</span>
              </Link>
              <Link
                to="/register"
                className="w-full py-2.5 rounded-xl border border-[#E2D4C3] hover:bg-[#FAF7F2] text-[#7F1D1D] text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <span>Create New Account</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowAuthRequiredModal(false)}
                className="text-2xs text-[#8C7A6B] hover:text-[#261C18] pt-1 cursor-pointer"
              >
                Cancel & Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── BOOKING CONFIRMATION SUCCESS MODAL ── */}
      {createdBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg overflow-hidden flex flex-col p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-2xs uppercase font-bold tracking-widest text-[#B45309] block">
                Reservation Confirmed
              </span>
              <h3 className="font-serif-royal font-bold text-2xl text-[#7F1D1D]">
                Booking #{createdBooking.id}
              </h3>
              <p className="text-xs text-[#5A4B42]">
                Thank you for reserving with {HOTEL_INFO.name}. Your booking details are summarized below.
              </p>
            </div>

            {/* Quick Summary Box */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] space-y-2 text-xs text-[#5A4B42]">
              <div className="flex justify-between py-1 border-b border-[#E8DCCB]">
                <span>Room</span>
                <strong className="text-[#261C18]">
                  Room {createdBooking.room_number || createdBooking.room} ({createdBooking.room_type || "Deluxe"})
                </strong>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E8DCCB]">
                <span>Stay Dates</span>
                <strong className="text-[#261C18]">
                  {createdBooking.check_in} to {createdBooking.check_out}
                </strong>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E8DCCB]">
                <span>Total Amount</span>
                <strong className="text-[#7F1D1D] font-serif-royal text-sm">
                  रु {parseFloat(createdBooking.total_price || 0).toLocaleString()}
                </strong>
              </div>
              <div className="flex justify-between py-1">
                <span>Status</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-2xs font-bold">
                  {createdBooking.status ? createdBooking.status.toUpperCase() : "PENDING"}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => setShowQRModal(true)}
                className="flex-1 py-3 rounded-xl bg-[#C69214] hover:bg-[#B45309] text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Pay via Nepali QR</span>
              </button>

              <button
                onClick={() => navigate("/dashboard")}
                className="flex-1 py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Details Modal if clicked info */}
      <RoomDetailsModal
        room={selectedRoomDetailsModal}
        isOpen={Boolean(selectedRoomDetailsModal)}
        onClose={() => setSelectedRoomDetailsModal(null)}
        onBook={(r) => {
          setSelectedRoom(r)
          setSelectedRoomDetailsModal(null)
        }}
      />

      {/* Payment QR Modal */}
      <PaymentQRModal
        booking={createdBooking}
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        onConfirmPaid={handleMarkAsPaid}
        loading={qrActionLoading}
      />
    </div>
  )
}