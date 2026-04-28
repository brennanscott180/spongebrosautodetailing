"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { cn } from "@/lib/utils"
import { getTimeSlotsForDate } from "@/lib/booking-types"
import { Calendar, Clock, Loader2 } from "lucide-react"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"

interface DateTimeStepProps {
  date: Date | null
  time: string
  onDateChange: (date: Date | null) => void
  onTimeChange: (time: string) => void
  serviceType: string
  packageType: string
  vehicleType: string
  vehicleSubType: string
}

export function DateTimeStep({ 
  date, 
  time, 
  onDateChange, 
  onTimeChange,
  serviceType,
  packageType,
  vehicleType,
  vehicleSubType 
}: DateTimeStepProps) {
  const [busySlots, setBusySlots] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isConfigured, setIsConfigured] = useState(true)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Fetch availability when date or booking details change
  useEffect(() => {
    if (!date) {
      setBusySlots([])
      return
    }

    const fetchAvailability = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({
          date: date.toISOString(),
          serviceType: serviceType || "full",
          package: packageType || "maintenance",
          vehicleType: vehicleType || "Sedan",
          vehicleSubType: vehicleSubType || "",
        })
        const response = await fetch(`/api/calendar/availability?${params}`)
        const data = await response.json()
        setBusySlots(data.busySlots || [])
        setIsConfigured(data.configured !== false)
      } catch (error) {
        console.error("Failed to fetch availability:", error)
        setBusySlots([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchAvailability()
  }, [date, serviceType, packageType, vehicleType, vehicleSubType])

  // Clear time selection if the selected time becomes unavailable
  const handleTimeChange = useCallback((slot: string) => {
    if (!busySlots.includes(slot)) {
      onTimeChange(slot)
    }
  }, [busySlots, onTimeChange])

  useEffect(() => {
    if (time && busySlots.includes(time)) {
      onTimeChange("")
    }
  }, [busySlots, time, onTimeChange])

  // Get time slots based on selected date (Sunday has different hours)
  const timeSlots = useMemo(() => {
    if (!date) return []
    return getTimeSlotsForDate(date)
  }, [date])

  const availableSlots = timeSlots.filter(slot => !busySlots.includes(slot))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <Calendar className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Date & Time</h2>
          <p className="text-[#1a1a1a]/70">Select your preferred appointment</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-[#1a1a1a]">
            <Calendar className="h-5 w-5 text-[#302c2c]" />
            Select Date
          </h3>
          <div className="flex justify-center rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-4">
            <CalendarComponent
              mode="single"
              selected={date || undefined}
              onSelect={(d) => onDateChange(d || null)}
              disabled={(d) => d < today}
              className="rounded-md"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-[#1a1a1a]">
            <Clock className="h-5 w-5 text-[#302c2c]" />
            Select Time
            {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#302c2c]" />}
          </h3>
          
          {!isConfigured && date && (
            <p className="text-xs text-[#1a1a1a]/60 italic">
              Calendar not connected - all times shown as available
            </p>
          )}
          
          <div className="grid grid-cols-3 gap-3">
            {timeSlots.length > 0 ? (
              timeSlots.map((slot) => {
                const isUnavailable = busySlots.includes(slot)
                const isSelected = time === slot
                
                return (
                  <button
                    key={slot}
                    onClick={() => handleTimeChange(slot)}
                    disabled={isUnavailable || isLoading}
                    className={cn(
                      "rounded-lg border-2 px-3 py-3 text-sm font-medium transition-all duration-200",
                      isSelected
                        ? "border-[#302c2c] bg-[#302c2c] text-white"
                        : isUnavailable
                          ? "cursor-not-allowed border-red-400/50 bg-red-500/20 text-red-600 line-through opacity-60"
                          : "border-[#302c2c]/30 bg-[#302c2c]/10 text-[#1a1a1a] hover:border-[#302c2c] hover:bg-[#302c2c]/20"
                    )}
                  >
                    {slot}
                  </button>
                )
              })
            ) : (
              <p className="col-span-3 text-center text-sm text-[#1a1a1a]/60">
                Select a date to see available times
              </p>
            )}
          </div>

          {date && availableSlots.length === 0 && !isLoading && (
            <p className="mt-2 rounded-lg bg-red-500/20 p-3 text-center text-sm text-red-600">
              No available times on this date. Please select another day.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
