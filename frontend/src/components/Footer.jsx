import { MapPin, Phone, Mail, Clock, Heart, ShieldCheck } from "lucide-react"
import Logo from "./Logo"
import { HOTEL_INFO } from "../services/roomData"

export default function Footer() {
  return (
    <footer className="bg-[#181210] text-[#E8DCCB] border-t border-[#C69214]/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Heritage */}
          <div className="space-y-4">
            <Logo size="normal" isDark={true} href="/" />
            <p className="text-xs text-[#E8DCCB]/80 leading-relaxed pt-2">
              {HOTEL_INFO.description}
            </p>
            <div className="flex items-center gap-2 pt-2 text-[#FBBF24] text-xs font-nepali font-semibold">
              <span>{HOTEL_INFO.nepaliTagline}</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif-royal text-sm font-bold text-white uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-[#E8DCCB]/80">
              <li>
                <a href="#about" className="hover:text-[#FBBF24] transition">
                  About Divine Heritage
                </a>
              </li>
              <li>
                <a href="#rooms" className="hover:text-[#FBBF24] transition">
                  Heritage Rooms & Suites
                </a>
              </li>
              <li>
                <a href="#heritage" className="hover:text-[#FBBF24] transition">
                  Newari Art & Architecture
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-[#FBBF24] transition">
                  Hotel Facilities & Spa
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#FBBF24] transition">
                  Photo Gallery
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Arrival */}
          <div className="space-y-3">
            <h4 className="font-serif-royal text-sm font-bold text-white uppercase tracking-wider">
              Contact & Location
            </h4>
            <div className="space-y-2.5 text-xs text-[#E8DCCB]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <span>{HOTEL_INFO.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <a href={`tel:${HOTEL_INFO.phone}`} className="hover:text-[#FBBF24] transition">
                  {HOTEL_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <a href={`mailto:${HOTEL_INFO.email}`} className="hover:text-[#FBBF24] transition">
                  {HOTEL_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5 pt-1 text-[11px] text-[#FBBF24]/90">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Check-in: {HOTEL_INFO.checkInTime} | Check-out: {HOTEL_INFO.checkOutTime}</span>
              </div>
            </div>
          </div>

          {/* Column 4: Heritage Assurance */}
          <div className="space-y-3">
            <h4 className="font-serif-royal text-sm font-bold text-white uppercase tracking-wider">
              Authentic Hospitality
            </h4>
            <div className="p-4 rounded-xl bg-white/5 border border-[#C69214]/25 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#FBBF24] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Official Direct Booking</span>
              </div>
              <p className="text-[11px] text-[#E8DCCB]/75 leading-relaxed">
                Guaranteed lowest rates, instant QR confirmation, complimentary morning tea, and personalized concierge.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DCCB]/60">
          <div>
            © {new Date().getFullYear()} {HOTEL_INFO.name}. All rights reserved. Lalitpur, Nepal.
          </div>
          <div className="flex items-center gap-2">
            <span>Handcrafted with traditional Nepalese care</span>
            <span className="text-[#FBBF24]">✦</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
