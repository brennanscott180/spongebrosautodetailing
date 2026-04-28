"use client"

import Image from "next/image"
import { Phone, MapPin, Droplets } from "lucide-react"

export function Header() {
  return (
    <header className="relative z-10 border-b border-[#00daff]/20 bg-[#302c2c]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        {/* Logo and Name */}
        <div className="flex items-center gap-4">
          <Image
            src="/logo.svg"
            alt="Sponge Bro's Auto Detailing"
            width={280}
            height={150}
            className="h-20 w-auto md:h-24 lg:h-28"
            priority
          />
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-white md:text-2xl lg:text-3xl">
              Sponge Bro&apos;s
            </h1>
            <p className="text-sm text-[#00daff] md:text-base">Auto Detailing</p>
          </div>
        </div>

        {/* Center tagline - hidden on mobile */}
        <div className="hidden lg:flex items-center gap-2 text-white/60">
          <Droplets className="h-5 w-5 text-[#00daff]" />
          <span className="text-sm font-medium">Mobile Detailing Service</span>
          <span className="text-[#00daff]">|</span>
          <span className="text-sm">Madisonville, KY</span>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col items-end gap-1">
          <a
            href="tel:+12706194745"
            className="flex items-center gap-2 rounded-full bg-[#00daff] px-4 py-2 text-sm font-semibold text-[#1a1a1a] transition-all hover:bg-[#00daff]/80"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline">(270) 619-4745</span>
            <span className="sm:hidden">Call</span>
          </a>
          <div className="hidden md:flex items-center gap-3 mt-1">
            <a
              href="https://www.instagram.com/spongebros_autodetailing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 transition-colors hover:text-[#00daff]"
              aria-label="Instagram"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
              </svg>
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61575194498498"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 transition-colors hover:text-[#00daff]"
              aria-label="Facebook"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a
              href="https://www.tiktok.com/@spongebrosautodetailing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 transition-colors hover:text-[#00daff]"
              aria-label="TikTok"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
