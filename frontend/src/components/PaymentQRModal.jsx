import { useState } from "react"
import { X, QrCode, CheckCircle2, Copy, Check, AlertCircle, ShieldCheck, Phone } from "lucide-react"
import { HOTEL_INFO } from "../services/roomData"

export default function PaymentQRModal({ booking, isOpen, onClose, onConfirmPaid, loading }) {
  const [copied, setCopied] = useState(false)

  if (!isOpen || !booking) return null

  const reference = booking.payment_reference || `DH-PAY-${booking.id}`
  const qrImage = booking.qr_code_base64 || (booking.qr_code_file ? `http://127.0.0.1:8000/media/${booking.qr_code_file}` : null)
  const isPaid = booking.payment_status === "paid"
  const isPendingVerification = booking.payment_status === "pending_verification"

  const copyReference = () => {
    navigator.clipboard.writeText(reference)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#7F1D1D] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#FBBF24]" />
            <div>
              <h3 className="font-serif-royal font-bold text-base sm:text-lg">
                Nepali QR Digital Payment
              </h3>
              <span className="text-2xs text-[#FAF7F2]/80 font-nepali">
                Fonepay • eSewa • Khalti • Mobile Banking
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-[#261C18]">
          {/* Status Alert if already submitted or paid */}
          {isPaid ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 text-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="block text-sm">Payment Verified & Confirmed</strong>
                <span>This booking is fully paid and confirmed by hotel reception.</span>
              </div>
            </div>
          ) : isPendingVerification ? (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3 text-xs">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <strong className="block text-sm">Payment Verification in Progress</strong>
                <span>You have submitted your payment. Hotel staff is verifying the transaction reference.</span>
              </div>
            </div>
          ) : null}

          {/* Amount & Reference Card */}
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] text-center space-y-2">
            <span className="text-2xs uppercase font-bold tracking-widest text-[#B45309]">
              Total Due for Booking #{booking.id}
            </span>
            <div className="text-2xl sm:text-3xl font-serif-royal font-bold text-[#7F1D1D]">
              रु {parseFloat(booking.total_price || 0).toLocaleString()}
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="text-2xs text-[#6B5E55]">Txn Ref:</span>
              <code className="text-xs font-mono font-bold text-[#261C18] bg-white px-2.5 py-1 rounded-md border border-[#E2D4C3]">
                {reference}
              </code>
              <button
                onClick={copyReference}
                className="p-1 text-[#7F1D1D] hover:bg-white rounded transition cursor-pointer"
                title="Copy reference code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* QR Code Presentation */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white border-2 border-dashed border-[#E2D4C3]">
            {qrImage ? (
              <img
                src={qrImage}
                alt="Booking Payment QR"
                className="w-52 h-52 object-contain rounded-xl shadow-xs border border-[#E2D4C3]"
              />
            ) : (
              <div className="w-52 h-52 rounded-xl bg-[#FAF7F2] flex flex-col items-center justify-center text-[#8C7A6B] gap-2">
                <QrCode className="w-12 h-12 text-[#7F1D1D]" />
                <span className="text-xs">Scan & Pay via Mobile App</span>
              </div>
            )}
            <p className="text-2xs text-[#6B5E55] text-center mt-3 max-w-xs">
              Open eSewa, Khalti, or any Nepal bank mobile app, scan the QR code above, and paste reference <strong className="text-[#7F1D1D]">{reference}</strong> in the remarks.
            </p>
          </div>

          {/* Support Helpline */}
          <div className="flex items-center justify-between text-2xs text-[#6B5E55] pt-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7F1D1D]" /> 100% Secure Nepal Gateway
            </span>
            <a href={`tel:${HOTEL_INFO.phone}`} className="text-[#7F1D1D] font-bold hover:underline flex items-center gap-1">
              <Phone className="w-3 h-3" /> Reception Helpline
            </a>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-t border-[#E2D4C3] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#E2D4C3] text-xs font-bold text-[#6B5E55] hover:bg-[#E8DCCB]/40 transition cursor-pointer"
          >
            Close
          </button>
          {!isPaid && !isPendingVerification && (
            <button
              onClick={() => onConfirmPaid(booking.id)}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-xs font-bold text-white shadow-xs transition flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <span>Submitting...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>I Have Completed Payment</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
