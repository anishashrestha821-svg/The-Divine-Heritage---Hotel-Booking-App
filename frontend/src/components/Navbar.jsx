import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Phone, MapPin, Menu, X, BedDouble, Calendar, ArrowRight, User } from "lucide-react"
import Logo from "./Logo"
import { HOTEL_INFO } from "../services/roomData"

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const token = localStorage.getItem("token")
  const isStaff = localStorage.getItem("is_staff") === "true"

  return (
    <>
      {/* TOP ANNOUNCEMENT / GREETING BAR */}
      <div className="bg-[#7F1D1D] text-[#FAF7F2] text-xs py-2 px-4 border-b border-[#D97706]/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#FBBF24] font-nepali">अतिथि देवो भव:</span>
            <span className="text-[#FAF7F2]/80 hidden sm:inline">
              | Authentic Newari Heritage in Historic Patan
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <a
              href={`tel:${HOTEL_INFO.phone}`}
              className="flex items-center gap-1.5 hover:text-[#FBBF24] transition text-[#FAF7F2]/90"
            >
              <Phone className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span className="hidden xs:inline">{HOTEL_INFO.phone}</span>
            </a>
            <span className="hidden md:flex items-center gap-1.5 text-[#FAF7F2]/80">
              <MapPin className="w-3.5 h-3.5 text-[#FBBF24]" /> Patan Heritage Corridor
            </span>
          </div>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2D4C3] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Logo href="/" />

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#4A3E38]">
            <a href="#about" className="hover:text-[#7F1D1D] transition">
              About
            </a>
            <a href="#rooms" className="hover:text-[#7F1D1D] transition">
              Rooms & Suites
            </a>
            <a href="#heritage" className="hover:text-[#7F1D1D] transition">
              Heritage Craft
            </a>
            <a href="#facilities" className="hover:text-[#7F1D1D] transition">
              Facilities
            </a>
            <a href="#gallery" className="hover:text-[#7F1D1D] transition">
              Gallery
            </a>
            <a href="#contact" className="hover:text-[#7F1D1D] transition">
              Contact
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            {token ? (
              <Link
                to={isStaff ? "/staff-dashboard" : "/dashboard"}
                className="text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl bg-[#7F1D1D] text-white hover:bg-[#991B1B] shadow-xs transition flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                <span>{isStaff ? "Staff Portal" : "My Dashboard"}</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl text-[#7F1D1D] hover:bg-[#F5EFEB] border border-[#E2D4C3] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/booking"
                  className="text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl bg-[#7F1D1D] text-white hover:bg-[#991B1B] shadow-md hover:shadow-lg transition flex items-center gap-2"
                >
                  <span>Book Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center gap-2">
            <Link
              to="/booking"
              className="text-xs font-bold px-3 py-2 rounded-lg bg-[#7F1D1D] text-white"
            >
              Book
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl border border-[#E2D4C3] text-[#7F1D1D] hover:bg-[#F5EFEB] transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden bg-white border-b border-[#E2D4C3] px-5 py-6 space-y-4 animate-in slide-in-from-top">
            <nav className="flex flex-col space-y-3 text-sm font-semibold text-[#4A3E38]">
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                About The Hotel
              </a>
              <a
                href="#rooms"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                Rooms & Suites
              </a>
              <a
                href="#heritage"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                Nepalese Heritage Craft
              </a>
              <a
                href="#facilities"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                Hotel Facilities
              </a>
              <a
                href="#gallery"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                Photo Gallery
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#7F1D1D]"
              >
                Location & Contact
              </a>
            </nav>

            <div className="pt-3 border-t border-[#E2D4C3] flex flex-col gap-2.5">
              {token ? (
                <Link
                  to={isStaff ? "/staff-dashboard" : "/dashboard"}
                  className="w-full text-center text-xs font-bold py-3 rounded-xl bg-[#7F1D1D] text-white"
                >
                  {isStaff ? "Go to Staff Portal" : "Go to My Dashboard"}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full text-center text-xs font-bold py-2.5 rounded-xl border border-[#E2D4C3] text-[#7F1D1D]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/booking"
                    className="w-full text-center text-xs font-bold py-3 rounded-xl bg-[#7F1D1D] text-white shadow-xs"
                  >
                    Reserve a Room
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  )
}
