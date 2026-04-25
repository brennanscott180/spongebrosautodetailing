"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { BookingForm } from "@/components/booking/booking-form"
import { Confirmation } from "@/components/booking/confirmation"
import { BubblesBackground } from "@/components/bubbles-background"
import { type BookingData } from "@/lib/booking-types"

export default function HomePage() {
  const [bookingComplete, setBookingComplete] = useState(false)
  const [completedData, setCompletedData] = useState<BookingData | null>(null)

  const handleComplete = (data: BookingData) => {
    setCompletedData(data)
    setBookingComplete(true)
  }

  const handleNewBooking = () => {
    setBookingComplete(false)
    setCompletedData(null)
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <BubblesBackground />
      <Header />
      <main className="relative z-10 flex-1 px-4 py-8 md:py-12">
        <div className="mx-auto max-w-7xl">
          {!bookingComplete ? (
            <>
              <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Book Your Detail
                </h1>
                <p className="mt-2 text-white/70">
                  Schedule your professional car detailing service in just a few steps
                </p>
              </div>
              <BookingForm onComplete={handleComplete} />
            </>
          ) : completedData ? (
            <Confirmation data={completedData} onNewBooking={handleNewBooking} />
          ) : null}
        </div>
      </main>
      <footer className="relative z-10 border-t border-[#00daff]/20 bg-[#302c2c] py-6">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/spongebros_autodetailing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3838] text-white/70 transition-colors hover:bg-[#00daff] hover:text-[#1a1a1a]"
                aria-label="Instagram"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61575194498498"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3838] text-white/70 transition-colors hover:bg-[#00daff] hover:text-[#1a1a1a]"
                aria-label="Facebook"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@spongebrosautodetailing"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3d3838] text-white/70 transition-colors hover:bg-[#00daff] hover:text-[#1a1a1a]"
                aria-label="TikTok"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
                </svg>
              </a>
            </div>
            <p className="text-center text-sm text-white/60">
              &copy;&nbsp;{new Date().getFullYear()}&nbsp;Sponge Bro&apos;s Auto Detailing. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
