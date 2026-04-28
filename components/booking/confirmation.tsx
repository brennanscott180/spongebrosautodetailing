"use client"

import { 
  type BookingData, 
  SERVICE_TYPES, 
  calculatePrice, 
  getVehicleDisplayName 
} from "@/lib/booking-types"
import { format } from "date-fns"
import { CheckCircle, Calendar, MapPin, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ConfirmationProps {
  data: BookingData
  onNewBooking: () => void
}

const PACKAGE_LABELS: Record<string, string> = {
  maintenance: "Maintenance",
  premium: "Premium",
  vip: "VIP",
  regular: "Regular",
}

export function Confirmation({ data, onNewBooking }: ConfirmationProps) {
  const selectedService = SERVICE_TYPES.find((s) => s.id === data.serviceType)
  const packageLabel = PACKAGE_LABELS[data.package] || data.package
  const vehicleDisplayName = getVehicleDisplayName(data.vehicle.type, data.vehicle.subType)
  
  const totalPrice = calculatePrice(
    data.serviceType,
    data.package,
    data.vehicle.type,
    data.vehicle.subType,
    data.addOns
  )
  const confirmationNumber = data.confirmationNumber || `SB-${Date.now().toString(36).toUpperCase()}`

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="rounded-2xl border border-[#00daff]/30 bg-[#00daff] p-8 text-center shadow-lg">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#302c2c]">
          <CheckCircle className="h-12 w-12 text-[#00daff]" />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-[#1a1a1a]">Booking Confirmed!</h1>
        <p className="mt-2 text-[#1a1a1a]/70">
          Thank you for choosing Sponge Bro&apos;s Auto Detailing
        </p>

        <div className="mt-6 rounded-xl bg-[#302c2c] p-4">
          <p className="text-sm text-white/70">Confirmation Number</p>
          <p className="mt-1 text-2xl font-bold tracking-wider text-[#00daff]">{confirmationNumber}</p>
        </div>

        <div className="mt-8 grid gap-4 text-left md:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#302c2c]">
              <Calendar className="h-5 w-5 text-[#00daff]" />
            </div>
            <div>
              <p className="text-sm text-[#1a1a1a]/70">Appointment</p>
              <p className="font-semibold text-[#1a1a1a]">
                {data.date ? format(data.date, "EEEE, MMMM d") : ""}
              </p>
              <p className="text-sm text-[#1a1a1a]">{data.time}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#302c2c]">
              <MapPin className="h-5 w-5 text-[#00daff]" />
            </div>
            <div>
              <p className="text-sm text-[#1a1a1a]/70">Location</p>
              <p className="font-semibold text-[#1a1a1a]">{data.location.street}</p>
              <p className="text-sm text-[#1a1a1a]">
                {data.location.city}, {data.location.state}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#302c2c] bg-[#302c2c] p-5">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-sm text-white/70">Service</p>
              <p className="font-semibold text-white">
                {selectedService?.label} - {packageLabel}
              </p>
              <p className="text-sm text-white/70">
                {data.vehicle.year} {data.vehicle.make} {data.vehicle.model} ({vehicleDisplayName})
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-white/70">Total</p>
              <p className="text-2xl font-bold text-[#00daff]">${totalPrice}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#302c2c]/10 p-4 text-sm text-[#1a1a1a]">
          <Mail className="h-4 w-4" />
          <span>A confirmation email has been sent to {data.personal.email}</span>
        </div>

        <div className="mt-8">
          <Button onClick={onNewBooking} className="gap-2 bg-[#302c2c] text-white hover:bg-[#302c2c]/80">
            Book Another Appointment
          </Button>
        </div>
      </div>
    </div>
  )
}
