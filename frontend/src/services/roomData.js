// The Divine Heritage Hotel Information, Media & Amenities

export const HOTEL_INFO = {
  name: "The Divine Heritage",
  shortName: "Divine Heritage",
  tagline: "Timeless Sanctuary in Patan Heritage Corridor",
  nepaliTagline: "अतिथि देवो भव: • ललितपुर, नेपाल",
  location: "Patan Heritage Corridor, Lalitpur, Kathmandu Valley, Nepal",
  phone: "+977-1-5542890",
  mobile: "+977-9801234567",
  email: "reservations@thedivineheritage.com",
  inquiryEmail: "namaste@thedivineheritage.com",
  checkInTime: "2:00 PM",
  checkOutTime: "12:00 PM",
  established: "1988",
  description:
    "The Divine Heritage offers a tranquil boutique sanctuary in the historic core of Patan, Lalitpur. Designed in harmony with classical Newari courtyard architecture, handmade terracotta bricks, and hand-carved peacock woodworks, we welcome you to experience authentic Nepalese royalty and warmth.",
  aboutDetailed:
    "Nestled merely 400 meters from the UNESCO World Heritage site of Patan Durbar Square, The Divine Heritage bridges four centuries of Malla-era artistry with contemporary boutique comforts. Each room is handcrafted by master woodworkers and stone sculptors from the valley, offering an intimate Himalayan escape amidst tranquil courtyards, herbal tea gardens, and rooftop mountain vistas.",
}

export const ROOM_ASSETS = {
  single: {
    title: "Heritage Single Suite",
    nepaliTitle: "एकल हेरिटेज कक्ष",
    subtitle: "Artisan haven with exposed red brickwork, hand-carved wood motifs, and peaceful courtyard views.",
    description: "Designed for solo travelers, writers, and cultural explorers seeking peace and authentic boutique charm. Features a plush queen bed, handcrafted Newari wooden study desk, warm brass lighting, and a modern rainfall shower with organic herbal amenities.",
    bedType: "1 Queen Bed (Handmade Teak Frame)",
    size: "24 m² / 258 sq ft",
    view: "Tranquil Inner Courtyard & Herbal Garden",
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
    ],
    highlights: [
      "High-speed Fiber WiFi (100 Mbps)",
      "Organic Himalayan Herbal Toiletries",
      "En-suite Rainfall Shower & Hot Water 24/7",
      "Complimentary Morning Nepali Ilam Tea",
      "Handcrafted Wooden Work Desk",
      "Electronic In-Room Safe",
    ],
  },
  double: {
    title: "Deluxe Heritage Double",
    nepaliTitle: "डिलक्स हेरिटेज युगल कक्ष",
    subtitle: "Spacious boutique haven with traditional lattice windows, hand-woven linens, and private seating area.",
    description: "An elegant sanctum for couples and traveling partners. Imbued with hand-chiseled Malla-style windows (Jhyāl), rich terracotta flooring, custom brass fixtures, and a plush seating nook. Includes a 4K smart TV and artisan coffee/tea station.",
    bedType: "1 King Bed or 2 Twin Beds",
    size: "36 m² / 387 sq ft",
    view: "Historic Patan Alleyways & Garden Patio",
    images: [
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
    ],
    highlights: [
      "Traditional Hand-Carved Peacock Window",
      "Silent Dual Climate Control (AC & Heater)",
      "4K Ultra-HD Smart TV with Streaming",
      "French Press with Organic Nepali Coffee & Tea",
      "Plush Bathrobes & Himalayan Herbal Bath Salts",
      "Minibar & Refrigerator",
    ],
  },
  deluxe: {
    title: "Royal Heritage Suite",
    nepaliTitle: "शाही हेरिटेज सुइट",
    subtitle: "Our premier luxury penthouse suite featuring private terrace, panoramic mountain vistas, and deep-soaking tub.",
    description: "The pinnacle of Nepalese boutique hospitality. Occupying the uppermost tier, this expansive suite offers private balcony views extending toward the Himalayas and historic Patan rooftops. Featuring a separate living lounge, deep copper soaking bath, and dedicated butler concierge service.",
    bedType: "1 Royal Emperor King Bed",
    size: "54 m² / 580 sq ft",
    view: "Panoramic Himalayan Mountains & Patan Temples",
    images: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=1200&q=80",
    ],
    highlights: [
      "Private Scenic Rooftop Balcony with Mountain Vistas",
      "Separate Living Lounge with Newari Daybed",
      "Deep Soaking Artisan Bathtub & Rain Shower",
      "Dedicated 24/7 Room Concierge & Butler Service",
      "Complimentary Evening Sunset Wine & Canapés",
      "Premium Bluetooth Sound System & 55\" Smart TV",
    ],
  },
}

export const HOTEL_AMENITIES = [
  {
    id: "courtyard",
    icon: "🏛️",
    title: "Chowk Courtyard & Tea Garden",
    subtitle: "Stone-paved Newari courtyard for relaxation and reading",
    desc: "A peaceful central quadrangle shaded by temple trees, offering complimentary afternoon Nepali masala tea and traditional sweets.",
  },
  {
    id: "dining",
    icon: "🍲",
    title: "The Malla Heritage Dining",
    subtitle: "Authentic Newari feasts & Himalayan organic cuisine",
    desc: "Savor chef-curated Newari samay baji sets, Himalayan trout, and farm-to-table organic Himalayan mountain produce.",
  },
  {
    id: "rooftop",
    icon: "🏔️",
    title: "Himalayan Sunrise Terrace",
    subtitle: "Unobstructed view of Langtang & Ganesh Himal ranges",
    desc: "Catch mesmerizing dawn reflections over Kathmandu Valley while sipping freshly brewed specialty single-origin tea.",
  },
  {
    id: "spa",
    icon: "🌿",
    title: "Ayurvedic Herbal Sanctuary",
    subtitle: "Ancient therapeutic massage & singing bowl sessions",
    desc: "Traditional body rejuvenation using cold-pressed mustard oil, wild Himalayan herbs, and Tibetan singing bowl sound baths.",
  },
  {
    id: "shuttle",
    icon: "🚗",
    title: "Tribhuvan Airport Shuttle",
    subtitle: "Seamless 20-minute direct private transfers",
    desc: "Comfortable private airport pick-up and drop-off service directly between Kathmandu Airport (KTM) and the hotel.",
  },
  {
    id: "curator",
    icon: "🎨",
    title: "Cultural Concierge & Walking Tours",
    subtitle: "Curated heritage walks through hidden Patan courtyards",
    desc: "Guided explorations through ancient metal-casting alleys, secret monastery courtyards (Bahas and Bahis), and local artisan studios.",
  },
]

export const HERITAGE_FEATURES = [
  {
    title: "Master Woodcarvings",
    nepali: "काष्ठकला",
    description: "Every pillar, beam, and lattice window is hand-chiseled by local Newari artisans carrying on ancestral traditions.",
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Handmade Dachi Appa Bricks",
    nepali: "दाचि अप्पा",
    description: "Traditional terracotta brickwork that regulates interior temperatures naturally across all four Himalayan seasons.",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Newari Brass & Metal Craft",
    nepali: "धातु कला",
    description: "Lamps, water vessels, and door hardware cast in local Patan metal workshops using the thousand-year-old lost wax method.",
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80",
  },
]

export const GALLERY_ITEMS = [
  {
    title: "Historic Courtyard Sanctuary",
    category: "Architecture",
    src: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Royal Heritage Suite",
    category: "Suites",
    src: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Deluxe Bedroom & Artisan Wood",
    category: "Rooms",
    src: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Traditional Heritage Balcony View",
    category: "Views",
    src: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Newari Hospitality & Tea Service",
    category: "Dining",
    src: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Evening Lamp Illumination in Courtyard",
    category: "Ambiance",
    src: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
  },
]

export const TESTIMONIALS = [
  {
    guest: "Elena Rostova",
    country: "Switzerland",
    review: "An absolute masterclass in heritage restoration. Waking up to the morning bells of Patan and sipping tea in the brick courtyard was the highlight of our Nepal journey.",
    room: "Royal Heritage Suite",
    rating: 5,
  },
  {
    guest: "Rajiv & Meera Sharma",
    country: "India",
    review: "The staff treats you like family (Athithi Devo Bhava is truly felt here). The rooms are spotless, warm, and authentic. Seamless payment via Nepali QR code made checking in effortless.",
    room: "Deluxe Heritage Double",
    rating: 5,
  },
  {
    guest: "Marcus Vance",
    country: "United Kingdom",
    review: "Much better than generic chain hotels. The intricate woodwork in our room was breathtaking. Walking distance to Patan Durbar Square. Will return next autumn without hesitation.",
    room: "Heritage Single Suite",
    rating: 5,
  },
]

export const getRoomMedia = (roomOrType, index = 0) => {
  const roomType = typeof roomOrType === 'object' && roomOrType ? roomOrType.room_type : roomOrType
  const customImage = typeof roomOrType === 'object' && roomOrType && roomOrType.image_url ? roomOrType.image_url.trim() : null

  const typeKey = (roomType || "deluxe").toLowerCase()
  const matched = ROOM_ASSETS[typeKey] || ROOM_ASSETS.deluxe
  const imageList = matched.images || []
  const fallback = imageList[index % imageList.length] || imageList[0]

  return {
    ...matched,
    image: customImage || fallback,
    images: customImage ? [customImage, ...imageList] : imageList,
  }
}
