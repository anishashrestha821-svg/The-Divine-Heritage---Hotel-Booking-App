import { Users, BedDouble, ArrowRight, Eye, Check, Sparkles } from "lucide-react"
import { getRoomMedia } from "../services/roomData"

export default function RoomCard({ room, onViewDetails, onBook }) {
  const media = getRoomMedia(room)
  const isAvailable = room.is_available !== false

  const typeBadges = {
    single: { bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200", label: "Single Suite" },
    double: { bg: "bg-amber-50", text: "text-amber-900", border: "border-amber-200", label: "Deluxe Double" },
    deluxe: { bg: "bg-rose-50", text: "text-[#7F1D1D]", border: "border-rose-200", label: "Royal Suite" },
  }
  const badge = typeBadges[room.room_type?.toLowerCase()] || typeBadges.deluxe

  return (
    <div className="group bg-white rounded-2xl border border-[#E2D4C3] shadow-xs hover:shadow-royal-lg transition-all duration-300 overflow-hidden flex flex-col justify-between">
      {/* Image Container */}
      <div className="relative h-60 sm:h-64 overflow-hidden bg-[#1C1512]">
        <img
          src={media.image}
          alt={`Room ${room.room_number}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border} shadow-xs backdrop-blur-sm`}
          >
            {media.nepaliTitle ? `${media.nepaliTitle}` : badge.label}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-2xs font-bold uppercase tracking-wide backdrop-blur-md shadow-xs ${
              isAvailable
                ? "bg-emerald-800/90 text-white border border-emerald-400/30"
                : "bg-stone-800/90 text-stone-200 border border-stone-600/30"
            }`}
          >
            {isAvailable ? "✓ Available" : "Booked"}
          </span>
        </div>

        {/* Bottom Details on Image */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white flex items-end justify-between">
          <div>
            <span className="text-2xs text-[#FBBF24] font-bold uppercase tracking-widest block">
              Room #{room.room_number}
            </span>
            <h3 className="font-serif-royal text-lg sm:text-xl font-bold leading-tight drop-shadow-sm">
              {media.title || `Room ${room.room_number}`}
            </h3>
          </div>
          <div className="text-right">
            <span className="text-2xs text-white/80 uppercase font-semibold block">Nightly</span>
            <span className="text-base sm:text-lg font-bold text-[#FBBF24] font-serif-royal">
              रु {Number(room.price_per_night).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <p className="text-xs text-[#5A4B42] line-clamp-2 leading-relaxed">
            {media.subtitle || media.description}
          </p>

          {/* Quick Specs */}
          <div className="flex items-center gap-4 py-2 border-y border-[#E8DCCB] text-xs text-[#6B5E55]">
            <div className="flex items-center gap-1.5 font-medium">
              <Users className="w-4 h-4 text-[#B45309]" />
              <span>Up to {room.capacity} {room.capacity === 1 ? "Guest" : "Guests"}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <BedDouble className="w-4 h-4 text-[#B45309]" />
              <span>{media.bedType || "Plush Bedding"}</span>
            </div>
          </div>

          {/* Key Inclusions */}
          <div className="space-y-1 pt-1">
            {(media.highlights || []).slice(0, 2).map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-2xs text-[#6B5E55]">
                <Check className="w-3.5 h-3.5 text-[#7F1D1D] shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-[#E8DCCB] flex items-center gap-2">
          <button
            onClick={() => onViewDetails(room)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] hover:bg-[#F5EFEB] text-xs font-bold text-[#7F1D1D] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
          <button
            onClick={() => onBook(room)}
            disabled={!isAvailable}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-xs font-bold text-white shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Book</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
