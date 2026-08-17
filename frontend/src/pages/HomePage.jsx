import { useEffect, useState, useMemo } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  MapPin,
  Phone,
  Mail,
  Calendar,
  Users,
  ArrowRight,
  ShieldCheck,
  Star,
  BedDouble,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Eye,
  Heart,
  Clock,
  Coffee
} from "lucide-react"
import api from "../services/api"
import Navbar from "../components/Navbar"
import Footer from "../components/Footer"
import RoomCard from "../components/RoomCard"
import RoomDetailsModal from "../components/RoomDetailsModal"
import {
  HOTEL_INFO,
  HOTEL_AMENITIES,
  HERITAGE_FEATURES,
  GALLERY_ITEMS,
  TESTIMONIALS,
  getRoomMedia
} from "../services/roomData"

export default function HomePage() {
  const navigate = useNavigate()

  const [rooms, setRooms] = useState([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [activeCategory, setActiveCategory] = useState("all")
  const [selectedRoomForDetails, setSelectedRoomForDetails] = useState(null)

  // Quick Availability Search Bar State
  const [searchCheckIn, setSearchCheckIn] = useState("")
  const [searchCheckOut, setSearchCheckOut] = useState("")
  const [searchGuests, setSearchGuests] = useState(2)

  // Gallery Filter State
  const [galleryFilter, setGalleryFilter] = useState("All")

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoadingRooms(true)
        const res = await api.get("rooms/")
        setRooms(res.data || [])
      } catch (err) {
        console.error("Failed to load rooms:", err)
      } finally {
        setLoadingRooms(false)
      }
    }
    fetchRooms()
  }, [])

  const filteredRooms = useMemo(() => {
    if (activeCategory === "all") return rooms
    return rooms.filter((r) => r.room_type?.toLowerCase() === activeCategory.toLowerCase())
  }, [rooms, activeCategory])

  const filteredGallery = useMemo(() => {
    if (galleryFilter === "All") return GALLERY_ITEMS
    return GALLERY_ITEMS.filter((item) => item.category === galleryFilter)
  }, [galleryFilter])

  const handleQuickSearch = (e) => {
    e.preventDefault()
    let query = `?guests=${searchGuests}`
    if (searchCheckIn) query += `&checkIn=${searchCheckIn}`
    if (searchCheckOut) query += `&checkOut=${searchCheckOut}`
    navigate(`/booking${query}`)
  }

  const handleBookRoom = (room) => {
    navigate(`/booking?room=${room.id}`)
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#261C18] flex flex-col selection:bg-[#7F1D1D] selection:text-white">
      <Navbar />

      {/* ── 1. HERO SECTION ── */}
      <section className="relative min-h-[85vh] sm:min-h-[90vh] bg-[#1C1512] text-white flex items-center overflow-hidden">
        {/* Background Atmospheric Heritage Photo */}
        <div className="absolute inset-0 opacity-45">
          <img
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2000&q=80"
            alt="The Divine Heritage Palace"
            className="w-full h-full object-cover scale-105 animate-in fade-in duration-1000"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#181210] via-[#181210]/85 to-[#181210]/60" />
        <div className="absolute inset-0 bg-radial from-transparent to-black/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full">
          <div className="max-w-2xl space-y-6">
            {/* Nepali Greeting Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-[#C69214]/40 backdrop-blur-md text-[#FBBF24] text-xs font-semibold">
              <span className="font-nepali text-sm font-bold">अतिथि देवो भव:</span>
              <span className="text-white/60">•</span>
              <span>Boutique Sanctuary in Patan Heritage Corridor</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif-royal font-bold tracking-tight text-white leading-tight">
              Where Centuries of <span className="text-[#FBBF24]">Newari Artistry</span> Meet Timeless Comfort
            </h1>

            <p className="text-sm sm:text-base text-[#E8DCCB] leading-relaxed">
              Step into an intimate sanctuary crafted with handmade terracotta bricks, master woodcarvings, and tranquil courtyards — merely minutes from Patan Durbar Square.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/booking"
                className="px-7 py-3.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center gap-2 border border-[#C69214]/30"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#rooms"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-sm border border-white/20 transition flex items-center gap-2"
              >
                <span>Explore Rooms</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. QUICK AVAILABILITY SEARCH BAR ── */}
      <section className="relative z-20 -mt-10 sm:-mt-12 max-w-6xl mx-auto px-4 w-full">
        <div className="bg-white rounded-3xl border border-[#E2D4C3] shadow-royal-lg p-5 sm:p-6 backdrop-blur-md">
          <form onSubmit={handleQuickSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                Check-In Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={searchCheckIn}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setSearchCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                Check-Out Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={searchCheckOut}
                  min={searchCheckIn || new Date().toISOString().split("T")[0]}
                  onChange={(e) => setSearchCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-2xs font-bold uppercase tracking-wider text-[#6B5E55] mb-1.5">
                Guests
              </label>
              <select
                value={searchGuests}
                onChange={(e) => setSearchGuests(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E2D4C3] bg-[#FAF7F2] px-3.5 py-2.5 text-xs sm:text-sm text-[#261C18] outline-none focus:border-[#7F1D1D] transition"
              >
                <option value={1}>1 Guest (Solo Traveler)</option>
                <option value={2}>2 Guests (Couple / Pair)</option>
                <option value={3}>3 Guests (Triple / Family)</option>
                <option value={4}>4+ Guests (Group Suite)</option>
              </select>
            </div>

            <div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Check Availability</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── 3. ABOUT & HERITAGE PHILOSOPHY ── */}
      <section id="about" className="py-20 sm:py-28 bg-[#FAF7F2] border-b border-[#E2D4C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Atmospheric Image Collage */}
            <div className="relative">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-royal-lg border border-[#E2D4C3] bg-[#1C1512]">
                <img
                  src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80"
                  alt="Historic Courtyard of Divine Heritage"
                  className="w-full h-80 sm:h-96 object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -right-4 sm:-right-8 z-20 w-48 sm:w-60 rounded-2xl overflow-hidden shadow-royal border-4 border-white bg-[#1C1512] hidden xs:block">
                <img
                  src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80"
                  alt="Carved Peacock Window"
                  className="w-full h-36 sm:h-44 object-cover"
                />
              </div>
              <div className="absolute -top-6 -left-6 z-0 w-24 h-24 rounded-full bg-[#D97706]/10 blur-xl" />
            </div>

            {/* Right: Story Text */}
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
                  The Heritage Legacy
                </span>
                <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D] leading-tight">
                  A Tranquil Oasis in Kathmandu Valley's Living Museum
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-[#5A4B42] leading-relaxed">
                {HOTEL_INFO.aboutDetailed}
              </p>

              {/* 3 Value Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-[#E2D4C3] space-y-1 shadow-2xs">
                  <span className="text-lg">🏛️</span>
                  <h4 className="font-serif-royal font-bold text-xs text-[#7F1D1D]">
                    UNESCO Proximity
                  </h4>
                  <p className="text-2xs text-[#6B5E55]">400m from Patan Durbar Square</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E2D4C3] space-y-1 shadow-2xs">
                  <span className="text-lg">🪔</span>
                  <h4 className="font-serif-royal font-bold text-xs text-[#7F1D1D]">
                    Authentic Craft
                  </h4>
                  <p className="text-2xs text-[#6B5E55]">Hand-carved wood & terracotta</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#E2D4C3] space-y-1 shadow-2xs">
                  <span className="text-lg">💳</span>
                  <h4 className="font-serif-royal font-bold text-xs text-[#7F1D1D]">
                    Seamless QR Pay
                  </h4>
                  <p className="text-2xs text-[#6B5E55]">Fonepay, eSewa & Khalti ready</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. FEATURED ROOMS & SUITES ── */}
      <section id="rooms" className="py-20 sm:py-28 bg-white border-b border-[#E2D4C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
                Accommodations
              </span>
              <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D]">
                Handcrafted Rooms & Royal Suites
              </h2>
              <p className="text-xs sm:text-sm text-[#6B5E55] max-w-xl">
                Each room is distinctively decorated with traditional Malla woodwork, plush bedding, and modern luxury comforts.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#FAF7F2] border border-[#E2D4C3]">
              {[
                { id: "all", label: "All Suites" },
                { id: "single", label: "Single" },
                { id: "double", label: "Deluxe Double" },
                { id: "deluxe", label: "Royal Suite" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeCategory === tab.id
                      ? "bg-[#7F1D1D] text-white shadow-xs"
                      : "text-[#6B5E55] hover:text-[#261C18]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rooms Grid */}
          {loadingRooms ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-[#FAF7F2] animate-pulse border border-[#E2D4C3]" />
              ))}
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#FAF7F2] border border-[#E2D4C3] text-center space-y-3">
              <BedDouble className="w-10 h-10 text-[#B45309] mx-auto opacity-60" />
              <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
                No Rooms Found in this Category
              </h4>
              <p className="text-xs text-[#6B5E55]">
                Please choose another category or check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onViewDetails={(r) => setSelectedRoomForDetails(r)}
                  onBook={(r) => handleBookRoom(r)}
                />
              ))}
            </div>
          )}

          {/* Bottom Direct CTA */}
          <div className="pt-4 text-center">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-xs sm:text-sm shadow-md transition"
            >
              <span>View All Availability & Live Rates</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 5. NEPALESE HERITAGE CRAFT & ARCHITECTURE ── */}
      <section id="heritage" className="py-20 sm:py-28 bg-[#181210] text-[#FAF7F2] border-b border-[#C69214]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#FBBF24] block">
              Living Craftsmanship
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-white leading-tight">
              Preserving Authentic Newari Artistry
            </h2>
            <p className="text-xs sm:text-sm text-[#E8DCCB]/80 leading-relaxed">
              Every detail at The Divine Heritage celebrates the four hundred year-old heritage of the Kathmandu Valley master craftsmen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HERITAGE_FEATURES.map((feat, idx) => (
              <div
                key={idx}
                className="group rounded-3xl bg-white/5 border border-[#C69214]/25 overflow-hidden hover:border-[#FBBF24]/60 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="h-52 overflow-hidden">
                  <img
                    src={feat.image}
                    alt={feat.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-royal font-bold text-lg text-white">
                      {feat.title}
                    </h3>
                    <span className="text-xs font-nepali font-bold text-[#FBBF24]">
                      {feat.nepali}
                    </span>
                  </div>
                  <p className="text-xs text-[#E8DCCB]/75 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. HOTEL FACILITIES & AMENITIES ── */}
      <section id="facilities" className="py-20 sm:py-28 bg-[#FAF7F2] border-b border-[#E2D4C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
              Hotel Amenities
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D]">
              Thoughtful Comforts for Discerning Guests
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5E55]">
              Enjoy tranquil garden courtyards, authentic organic dining, and panoramic Himalayan sunrise vistas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOTEL_AMENITIES.map((amenity) => (
              <div
                key={amenity.id}
                className="p-6 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs hover:shadow-royal transition space-y-3"
              >
                <div className="text-3xl">{amenity.icon}</div>
                <h4 className="font-serif-royal font-bold text-base text-[#7F1D1D]">
                  {amenity.title}
                </h4>
                <span className="block text-2xs uppercase font-bold text-[#B45309]">
                  {amenity.subtitle}
                </span>
                <p className="text-xs text-[#5A4B42] leading-relaxed">
                  {amenity.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. CURATED GALLERY ── */}
      <section id="gallery" className="py-20 sm:py-28 bg-white border-b border-[#E2D4C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
                Visual Journey
              </span>
              <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D]">
                Moments at Divine Heritage
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {["All", "Architecture", "Suites", "Dining", "Views"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setGalleryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    galleryFilter === cat
                      ? "bg-[#7F1D1D] text-white"
                      : "bg-[#FAF7F2] text-[#6B5E55] hover:bg-[#E8DCCB]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item, idx) => (
              <div
                key={idx}
                className="group relative h-64 sm:h-72 rounded-3xl overflow-hidden bg-[#1C1512] border border-[#E2D4C3]"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <div>
                    <span className="text-2xs text-[#FBBF24] uppercase font-bold tracking-widest block">
                      {item.category}
                    </span>
                    <h4 className="font-serif-royal text-base font-bold text-white">
                      {item.title}
                    </h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. GUEST TESTIMONIALS ── */}
      <section className="py-20 sm:py-28 bg-[#FAF7F2] border-b border-[#E2D4C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
              Guest Impressions
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif-royal font-bold text-[#7F1D1D]">
              Cherished Words from Travelers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-white border border-[#E2D4C3] shadow-xs flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex gap-1 text-[#F59E0B]">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-[#5A4B42] leading-relaxed italic">
                    "{t.review}"
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E8DCCB] flex items-center justify-between">
                  <div>
                    <h5 className="font-serif-royal font-bold text-xs text-[#7F1D1D]">
                      {t.guest}
                    </h5>
                    <span className="text-2xs text-[#8C7A6B]">{t.country}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E2D4C3] text-2xs text-[#B45309] font-semibold">
                    {t.room}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 9. LOCATION & DIRECT CONTACT ── */}
      <section id="contact" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#FAF7F2] border border-[#E2D4C3] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-2xs font-bold uppercase tracking-[0.25em] text-[#B45309] block">
                  Find Us
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif-royal font-bold text-[#7F1D1D]">
                  Visit The Divine Heritage
                </h3>
                <p className="text-xs sm:text-sm text-[#5A4B42] leading-relaxed">
                  Located in the tranquil Patan Heritage Corridor, just a 5-minute stroll to Patan Durbar Square, Krishna Mandir, and ancient metalworking alleyways.
                </p>
              </div>

              <div className="space-y-3 text-xs text-[#4A3E38]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#7F1D1D] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#261C18]">Address:</strong>
                    <span>{HOTEL_INFO.location}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#7F1D1D] shrink-0" />
                  <div>
                    <strong className="block text-[#261C18]">Reception:</strong>
                    <a href={`tel:${HOTEL_INFO.phone}`} className="hover:text-[#7F1D1D] transition">
                      {HOTEL_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#7F1D1D] shrink-0" />
                  <div>
                    <strong className="block text-[#261C18]">Reservations:</strong>
                    <a href={`mailto:${HOTEL_INFO.email}`} className="hover:text-[#7F1D1D] transition">
                      {HOTEL_INFO.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#991B1B] text-white font-bold text-xs shadow-md transition"
                >
                  <span>Book Directly Online</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Direct Assistance Card */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E2D4C3] shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-2xs uppercase font-bold text-[#B45309] tracking-wider">
                  Guest Inquiries & Concierge
                </span>
                <h4 className="font-serif-royal font-bold text-lg text-[#7F1D1D]">
                  Need Personalized Travel Arrangements?
                </h4>
                <p className="text-xs text-[#5A4B42] leading-relaxed">
                  Our front-desk concierge is happy to arrange airport pick-up, private cultural walking tours, or custom Himalayan honeymoon packages.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DCCB] space-y-1.5 text-xs text-[#6B5E55]">
                <div className="font-bold text-[#7F1D1D] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reception Desk Hours</span>
                </div>
                <span>Available 24 hours daily with English & Nepali speaking staff.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Room Details Modal */}
      <RoomDetailsModal
        room={selectedRoomForDetails}
        isOpen={Boolean(selectedRoomForDetails)}
        onClose={() => setSelectedRoomForDetails(null)}
        onBook={(r) => handleBookRoom(r)}
      />

      <Footer />
    </div>
  )
}
