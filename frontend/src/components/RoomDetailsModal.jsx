import { useState } from "react"
import { X, Users, BedDouble, Check, ArrowRight, ShieldCheck, MapPin, Maximize2 } from "lucide-react"
import { getRoomMedia, HOTEL_INFO } from "../services/roomData"

export default function RoomDetailsModal({ room, isOpen, onClose, onBook }) {
  const [selectedImgIdx, setSelectedImgIdx] = useState(0)

  if (!isOpen || !room) return null

  const media = getRoomMedia(room)
  const images = media.images || [media.image]
  const isAvailable = room.is_available !== false

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header Bar */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-b border-[#E2D4C3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#7F1D1D] text-white text-2xs font-bold uppercase tracking-wider">
              Room #{room.room_number}
            </span>
            <h3 className="font-serif-royal font-bold text-lg sm:text-xl text-[#7F1D1D]">
              {media.title || `Room ${room.room_number}`}
            </h3>
            {media.nepaliTitle && (
              <span className="hidden sm:inline text-xs text-[#B45309] font-nepali">
                ({media.nepaliTitle})
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5E55] hover:text-[#261C18] hover:bg-[#E8DCCB]/60 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-6">
          {/* Main Gallery Visual */}
          <div className="space-y-3">
            <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden bg-[#1C1512] border border-[#E2D4C3]">
              <img
                src={images[selectedImgIdx] || media.image}
                alt={media.title}
                className="w-full h-full object-cover transition duration-300"
              />
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
                Photo {selectedImgIdx + 1} of {images.length}
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIdx(idx)}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                      selectedImgIdx === idx
                        ? "border-[#7F1D1D] ring-2 ring-[#7F1D1D]/30"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Key Specs Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3] text-xs">
            <div className="space-y-0.5">
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">Capacity</span>
              <div className="font-bold text-[#261C18] flex items-center gap-1">
                <Users className="w-4 h-4 text-[#7F1D1D]" />
                <span>{room.capacity} {room.capacity === 1 ? "Guest" : "Guests"} max</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">Bed Setup</span>
              <div className="font-bold text-[#261C18] flex items-center gap-1">
                <BedDouble className="w-4 h-4 text-[#7F1D1D]" />
                <span className="truncate">{media.bedType || "Standard"}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">Suite Size</span>
              <div className="font-bold text-[#261C18]">
                <span>{media.size || "32 m² / 345 sq ft"}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="text-2xs text-[#8C7A6B] uppercase font-bold tracking-wider">Nightly Rate</span>
              <div className="font-bold text-[#7F1D1D] text-sm font-serif-royal">
                रु {Number(room.price_per_night).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
              About This Heritage Suite
            </h4>
            <p className="text-xs sm:text-sm text-[#5A4B42] leading-relaxed">
              {media.description || media.subtitle}
            </p>
          </div>

          {/* Highlights & Inclusions */}
          <div className="space-y-3">
            <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
              Suite Amenities & Heritage Features
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(media.highlights || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DCCB] text-xs text-[#4A3E38]"
                >
                  <div className="w-5 h-5 rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 font-bold" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hotel Policies Note */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-[#7F1D1D]">
              <ShieldCheck className="w-4 h-4" />
              <span>Divine Heritage Reservation Guarantee</span>
            </div>
            <p className="text-2xs text-[#6B5E55] leading-relaxed">
              Check-in from 2:00 PM • Check-out by 12:00 PM • Free cancellation up to 48 hours prior to arrival. Includes complimentary morning Nepali herbal tea and high-speed Wi-Fi.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-t border-[#E2D4C3] flex items-center justify-between gap-4">
          <div>
            <span className="text-2xs text-[#8C7A6B] uppercase font-bold block">Rate Per Night</span>
            <div className="text-lg sm:text-xl font-bold font-serif-royal text-[#7F1D1D]">
              रु {Number(room.price_per_night).toLocaleString()}{" "}
              <span className="text-xs font-normal text-[#6B5E55]">/ night</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E2D4C3] text-xs font-bold text-[#6B5E55] hover:bg-[#E8DCCB]/40 transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose()
                onBook(room)
              }}
              disabled={!isAvailable}
              className="px-6 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-xs font-bold text-white shadow-md transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>Proceed to Book</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
