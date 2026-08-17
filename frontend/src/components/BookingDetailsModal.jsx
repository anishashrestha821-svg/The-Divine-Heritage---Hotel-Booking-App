import { useState } from "react"
import jsPDF from "jspdf"
import {
  X,
  Calendar,
  Users,
  BedDouble,
  CreditCard,
  QrCode,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Phone,
  Mail
} from "lucide-react"
import { getRoomMedia, HOTEL_INFO } from "../services/roomData"

export default function BookingDetailsModal({
  booking,
  isOpen,
  onClose,
  onOpenQR,
  onCancelBooking,
  actionLoading,
}) {
  if (!isOpen || !booking) return null

  const room = booking.room_details || {}
  const media = getRoomMedia(booking)
  const username = localStorage.getItem("username") || "Guest"
  const userEmail = localStorage.getItem("email") || ""

  const statusStyles = {
    confirmed: { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200", icon: CheckCircle2, label: "Confirmed" },
    pending: { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200", icon: Clock, label: "Pending Verification" },
    completed: { bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200", icon: CheckCircle2, label: "Completed" },
    cancelled: { bg: "bg-rose-50", text: "text-rose-800", border: "border-rose-200", icon: XCircle, label: "Cancelled" },
  }
  const statusInfo = statusStyles[booking.status] || statusStyles.pending
  const StatusIcon = statusInfo.icon

  const paymentStyles = {
    paid: { bg: "bg-emerald-100", text: "text-emerald-900", label: "✓ Paid" },
    pending_verification: { bg: "bg-amber-100", text: "text-amber-900", label: "⏳ Pending Review" },
    unpaid: { bg: "bg-rose-100", text: "text-rose-900", label: "✗ Unpaid" },
  }
  const paymentInfo = paymentStyles[booking.payment_status] || paymentStyles.unpaid

  // Generate and download PDF Receipt
  const handleDownloadPDF = () => {
    const doc = new jsPDF()

    // Top Header Banner
    doc.setFillColor(127, 29, 29)
    doc.rect(0, 0, 210, 30, "F")

    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    doc.setTextColor(255, 255, 255)
    doc.text("THE DIVINE HERITAGE", 105, 14, { align: "center" })

    doc.setFontSize(9)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(251, 191, 36)
    doc.text("Hotel & Suites • Patan Heritage Corridor, Lalitpur, Nepal", 105, 22, { align: "center" })

    // Receipt Title
    doc.setTextColor(40, 40, 40)
    doc.setFontSize(15)
    doc.setFont("helvetica", "bold")
    doc.text("OFFICIAL BOOKING RECEIPT & FOLIO", 105, 42, { align: "center" })

    doc.setDrawColor(226, 212, 195)
    doc.line(20, 46, 190, 46)

    // Meta Grid
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(100, 100, 100)
    doc.text(`Booking Reference: #${booking.id}`, 20, 56)
    doc.text(`Issue Date: ${new Date().toLocaleDateString()}`, 140, 56)
    doc.text(`Payment Reference: ${booking.payment_reference || "N/A"}`, 20, 63)
    doc.text(`Status: ${booking.status.toUpperCase()}`, 140, 63)

    // Guest Info Section
    doc.setFillColor(250, 247, 242)
    doc.rect(20, 70, 170, 24, "F")

    doc.setFont("helvetica", "bold")
    doc.setTextColor(127, 29, 29)
    doc.text("GUEST INFORMATION", 25, 78)

    doc.setFont("helvetica", "normal")
    doc.setTextColor(40, 40, 40)
    doc.text(`Guest Name: ${booking.guest_username || username}`, 25, 87)
    if (booking.guest_email || userEmail) {
      doc.text(`Email: ${booking.guest_email || userEmail}`, 110, 87)
    }

    // Reservation Details Section
    doc.setFont("helvetica", "bold")
    doc.setTextColor(127, 29, 29)
    doc.text("RESERVATION SPECIFICATIONS", 20, 106)

    doc.setFont("helvetica", "normal")
    doc.setTextColor(40, 40, 40)
    doc.text(`Room: Room ${booking.room_number || (room.room_number || "Suite")} (${booking.room_type || room.room_type || "Deluxe"})`, 20, 114)
    doc.text(`Stay Period: ${booking.check_in}  to  ${booking.check_out} (${booking.nights || 1} night/s)`, 20, 121)
    doc.text(`Guests Accommodated: ${booking.number_of_guests || 1} guest(s)`, 20, 128)

    // Charges Table
    doc.setDrawColor(127, 29, 29)
    doc.setLineWidth(0.5)
    doc.line(20, 136, 190, 136)

    doc.setFont("helvetica", "bold")
    doc.setTextColor(127, 29, 29)
    doc.text("Item / Description", 25, 143)
    doc.text("Amount (NPR)", 155, 143)

    doc.setDrawColor(200, 200, 200)
    doc.line(20, 146, 190, 146)

    let y = 155
    doc.setFont("helvetica", "normal")
    doc.setTextColor(50, 50, 50)

    let facTotal = 0
    if (booking.facility_details && booking.facility_details.length > 0) {
      booking.facility_details.forEach((f) => (facTotal += parseFloat(f.price)))
    }
    const roomTotal = parseFloat(booking.total_price || 0) - facTotal

    doc.text(`Room Rate (${booking.nights || 1} Night/s)`, 25, y)
    doc.text(`Rs. ${roomTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 155, y)
    y += 8

    if (booking.facility_details && booking.facility_details.length > 0) {
      booking.facility_details.forEach((fac) => {
        doc.text(`Amenity: ${fac.name}`, 25, y)
        doc.text(`Rs. ${parseFloat(fac.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 155, y)
        y += 7
      })
    }

    doc.line(20, y + 2, 190, y + 2)
    y += 10

    // Grand Total
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.setTextColor(127, 29, 29)
    doc.text("TOTAL AMOUNT DUE / PAID:", 25, y)
    doc.text(`NPR ${parseFloat(booking.total_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 145, y)

    // Footer
    doc.setFontSize(8)
    doc.setFont("helvetica", "italic")
    doc.setTextColor(120, 120, 120)
    doc.text("Thank you for choosing The Divine Heritage. Namaste & Welcome!", 105, 270, { align: "center" })

    doc.save(`Divine_Heritage_Receipt_Booking_${booking.id}.pdf`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg overflow-hidden flex flex-col max-h-[90vh] my-8">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-b border-[#E2D4C3] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-full bg-[#7F1D1D] text-white text-2xs font-bold uppercase tracking-wider">
              Booking #{booking.id}
            </span>
            <div>
              <h3 className="font-serif-royal font-bold text-base sm:text-lg text-[#7F1D1D]">
                Reservation Details
              </h3>
              <span className="text-2xs text-[#6B5E55]">The Divine Heritage Hotel • Patan</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B5E55] hover:text-[#261C18] hover:bg-[#E8DCCB]/60 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3]">
            <div className="flex items-center gap-2">
              <span className="text-2xs uppercase font-bold tracking-wider text-[#8C7A6B]">Status:</span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusInfo.bg} ${statusInfo.text} border ${statusInfo.border}`}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{statusInfo.label}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-2xs uppercase font-bold tracking-wider text-[#8C7A6B]">Payment:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${paymentInfo.bg} ${paymentInfo.text}`}
              >
                {paymentInfo.label}
              </span>
            </div>
          </div>

          {/* Room Summary Card */}
          <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-white border border-[#E2D4C3] shadow-xs">
            <img
              src={media.image}
              alt="Room"
              className="w-full sm:w-36 h-28 object-cover rounded-xl border border-[#E2D4C3]"
            />
            <div className="flex-1 space-y-1.5">
              <span className="text-2xs uppercase font-bold tracking-wider text-[#B45309]">
                Room {booking.room_number || (room.room_number || "Suite")} • {booking.room_type || room.room_type || "Deluxe"}
              </span>
              <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
                {media.title}
              </h4>
              <div className="flex items-center gap-4 text-xs text-[#6B5E55] pt-1">
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#7F1D1D]" />
                  <span>{booking.number_of_guests || 1} Guests</span>
                </div>
                <div className="flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5 text-[#7F1D1D]" />
                  <span>{media.bedType || "Standard"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stay Timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] text-xs">
            <div>
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Check-In Date</span>
              <span className="font-bold text-[#261C18] text-sm">{booking.check_in}</span>
              <span className="text-2xs text-[#6B5E55] block">From 2:00 PM</span>
            </div>
            <div>
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Check-Out Date</span>
              <span className="font-bold text-[#261C18] text-sm">{booking.check_out}</span>
              <span className="text-2xs text-[#6B5E55] block">By 12:00 PM</span>
            </div>
            <div>
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Total Duration</span>
              <span className="font-bold text-[#7F1D1D] text-sm">{booking.nights || 1} Night(s)</span>
              <span className="text-2xs text-[#6B5E55] block">Stay</span>
            </div>
          </div>

          {/* Selected Amenities if any */}
          {booking.facility_details && booking.facility_details.length > 0 && (
            <div className="space-y-2">
              <h5 className="font-serif-royal font-bold text-xs uppercase tracking-wider text-[#7F1D1D]">
                Included Amenities & Extras
              </h5>
              <div className="flex flex-wrap gap-2">
                {booking.facility_details.map((fac) => (
                  <span
                    key={fac.id}
                    className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold"
                  >
                    + {fac.name} (रु {Number(fac.price).toLocaleString()})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pricing Folio Breakdown */}
          <div className="p-4 rounded-2xl bg-white border border-[#E2D4C3] space-y-2 text-xs">
            <h5 className="font-serif-royal font-bold text-xs uppercase tracking-wider text-[#7F1D1D] pb-1 border-b border-[#E8DCCB]">
              Charges Breakdown
            </h5>
            <div className="flex justify-between text-[#6B5E55]">
              <span>Room Rate ({booking.nights || 1} Night/s)</span>
              <span>
                रु{" "}
                {(
                  parseFloat(booking.total_price || 0) -
                  (booking.facility_details?.reduce((acc, f) => acc + parseFloat(f.price), 0) || 0)
                ).toLocaleString()}
              </span>
            </div>
            {booking.facility_details && booking.facility_details.length > 0 && (
              <div className="flex justify-between text-[#6B5E55]">
                <span>Selected Amenities</span>
                <span>
                  + रु{" "}
                  {booking.facility_details
                    .reduce((acc, f) => acc + parseFloat(f.price), 0)
                    .toLocaleString()}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-[#E8DCCB] flex justify-between items-center text-sm font-bold text-[#7F1D1D]">
              <span>Total Price</span>
              <span className="text-base font-serif-royal">
                रु {parseFloat(booking.total_price || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-t border-[#E2D4C3] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {booking.status !== "cancelled" && booking.status !== "completed" && (
              <button
                onClick={() => {
                  onCancelBooking(booking.id)
                }}
                disabled={actionLoading === booking.id}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 transition cursor-pointer disabled:opacity-50"
              >
                Cancel Stay
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {booking.payment_status !== "paid" && (
              <button
                onClick={() => {
                  onClose()
                  onOpenQR(booking)
                }}
                className="px-4 py-2 rounded-xl bg-[#C69214] hover:bg-[#B45309] text-xs font-bold text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Nepali QR Pay</span>
              </button>
            )}

            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-xs font-bold text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Folio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
