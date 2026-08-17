import { Link } from "react-router-dom"

export default function Logo({ size = "normal", isDark = false, href = "/" }) {
  const isLarge = size === "large"
  const isSmall = size === "small"

  const content = (
    <div className="flex items-center gap-3 group select-none">
      {/* Traditional Nepali Pagoda Temple Emblem */}
      <div
        className={`${
          isLarge ? "w-12 h-12" : isSmall ? "w-8 h-8" : "w-10 h-10"
        } rounded-xl bg-gradient-to-br from-[#7F1D1D] via-[#8B1E1E] to-[#991B1B] p-1 shadow-md border border-[#D97706]/40 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform duration-300`}
      >
        <svg
          className={`${isLarge ? "w-7 h-7" : isSmall ? "w-4 h-4" : "w-6 h-6"} text-[#FBBF24]`}
          viewBox="0 0 32 32"
          fill="currentColor"
        >
          {/* Top Pinnacle (Gajur) */}
          <path d="M16 2l-2.5 3h5L16 2z" />
          <rect x="15" y="2.5" width="2" height="3" opacity="0.9" />
          {/* Tier 1 Roof */}
          <path d="M16 5.5l-5 3.5h10l-5-3.5z" />
          {/* Tier 2 Roof */}
          <path d="M16 9l-7.5 4h15l-7.5-4z" />
          {/* Tier 3 Roof */}
          <path d="M16 13l-10 4.5h20l-10-4.5z" />
          {/* Temple Base Walls */}
          <rect x="11.5" y="17.5" width="9" height="9" />
          {/* Temple Plinth Steps */}
          <rect x="8" y="26.5" width="16" height="2.5" rx="0.5" />
          {/* Carved Door Arch */}
          <path d="M14.5 21a1.5 1.5 0 0 1 3 0v5.5h-3V21z" fill="#7F1D1D" />
        </svg>
      </div>

      <div>
        <div
          className={`font-serif-royal font-bold tracking-wider leading-tight ${
            isLarge
              ? "text-xl sm:text-2xl"
              : isSmall
              ? "text-sm"
              : "text-base sm:text-lg"
          } ${isDark ? "text-white" : "text-[#7F1D1D]"}`}
        >
          THE DIVINE HERITAGE
        </div>
        <span
          className={`block text-[10px] uppercase font-bold tracking-[0.2em] ${
            isDark ? "text-[#FBBF24]" : "text-[#B45309]"
          }`}
        >
          Hotel & Suites • Patan, Nepal
        </span>
      </div>
    </div>
  )

  if (!href) return content

  return (
    <Link to={href} className="inline-block focus:outline-none">
      {content}
    </Link>
  )
}
