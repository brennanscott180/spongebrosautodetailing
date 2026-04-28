"use client"

import { 
  type BookingData, 
  SERVICE_TYPES, 
  calculatePrice, 
  getPackagePrice, 
  getAddonPrice,
  getVehicleDisplayName
} from "@/lib/booking-types"
import { format } from "date-fns"
import { Car, Sparkles, Package, MapPin, User, Calendar, DollarSign } from "lucide-react"

interface SummaryStepProps {
  data: BookingData
}

const PACKAGE_LABELS: Record<string, string> = {
  maintenance: "Maintenance",
  premium: "Premium",
  vip: "VIP",
  regular: "Regular",
}

export function SummaryStep({ data }: SummaryStepProps) {
  const selectedService = SERVICE_TYPES.find((s) => s.id === data.serviceType)
  const packageLabel = PACKAGE_LABELS[data.package] || data.package
  const vehicleDisplayName = getVehicleDisplayName(data.vehicle.type, data.vehicle.subType)
  
  const packagePrice = getPackagePrice(
    data.serviceType, 
    data.package, 
    data.vehicle.type, 
    data.vehicle.subType
  )
  
  const addonPrice = getAddonPrice(data.vehicle.type, data.vehicle.subType)
  
  const totalPrice = calculatePrice(
    data.serviceType,
    data.package,
    data.vehicle.type,
    data.vehicle.subType,
    data.addOns
  )

  const selectedAddOns = [
    data.addOns.stainRemoval && { label: "Stain Removal", price: addonPrice },
    data.addOns.petHair && { label: "Pet Hair Removal", price: addonPrice },
    data.addOns.sprayWax && { label: "Spray Wax", price: addonPrice },
  ].filter(Boolean) as { label: string; price: number }[]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <DollarSign className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Booking Summary</h2>
          <p className="text-[#1a1a1a]/70">Review your appointment details</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Vehicle Info */}
        <div className="rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#302c2c]">
              <Car className="h-5 w-5 text-[#00daff]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Vehicle</h3>
          </div>
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium text-[#1a1a1a]">
              {data.vehicle.year} {data.vehicle.make} {data.vehicle.model}
            </p>
            <p className="text-[#1a1a1a]/70">{vehicleDisplayName}</p>
          </div>
        </div>

        {/* Service & Package */}
        <div className="rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#302c2c]">
              <Sparkles className="h-5 w-5 text-[#00daff]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Service</h3>
          </div>
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium text-[#1a1a1a]">{selectedService?.label}</p>
            <p className="text-[#1a1a1a]/70">{packageLabel} Package</p>
          </div>
        </div>

        {/* Date & Time */}
        <div className="rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#302c2c]">
              <Calendar className="h-5 w-5 text-[#00daff]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Appointment</h3>
          </div>
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium text-[#1a1a1a]">
              {data.date ? format(data.date, "EEEE, MMMM d, yyyy") : "Not selected"}
            </p>
            <p className="text-[#1a1a1a]/70">{data.time || "Not selected"}</p>
          </div>
        </div>

        {/* Location */}
        <div className="rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#302c2c]">
              <MapPin className="h-5 w-5 text-[#00daff]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Location</h3>
          </div>
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium text-[#1a1a1a]">{data.location.street}</p>
            <p className="text-[#1a1a1a]/70">
              {data.location.city}, {data.location.state} {data.location.zip}
            </p>
          </div>
        </div>

        {/* Contact */}
        <div className="rounded-xl border border-[#302c2c]/30 bg-[#302c2c]/10 p-5 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#302c2c]">
              <User className="h-5 w-5 text-[#00daff]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">Contact</h3>
          </div>
          <div className="mt-4 grid gap-2 text-sm md:grid-cols-3">
            <div>
              <p className="text-[#1a1a1a]/70">Name</p>
              <p className="font-medium text-[#1a1a1a]">{data.personal.name}</p>
            </div>
            <div>
              <p className="text-[#1a1a1a]/70">Phone</p>
              <p className="font-medium text-[#1a1a1a]">{data.personal.phone}</p>
            </div>
            <div>
              <p className="text-[#1a1a1a]/70">Email</p>
              <p className="font-medium text-[#1a1a1a]">{data.personal.email}</p>
            </div>
          </div>
          {data.personal.notes && (
            <div className="mt-4 text-sm">
              <p className="text-[#1a1a1a]/70">Notes</p>
              <p className="font-medium text-[#1a1a1a]">{data.personal.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="rounded-xl border border-[#302c2c] bg-[#302c2c] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00daff]">
            <Package className="h-5 w-5 text-[#1a1a1a]" />
          </div>
          <h3 className="text-lg font-semibold text-white">Price Breakdown</h3>
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/70">
              {packageLabel} Package ({selectedService?.label})
            </span>
            <span className="font-medium text-white">${packagePrice}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/70">Vehicle Type ({vehicleDisplayName})</span>
            <span className="font-medium text-white">Included</span>
          </div>
          {selectedAddOns.map((addon) => (
            <div key={addon.label} className="flex items-center justify-between text-sm">
              <span className="text-white/70">{addon.label}</span>
              <span className="font-medium text-white">+${addon.price}</span>
            </div>
          ))}
          <div className="border-t border-white/20 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-white">Total</span>
              <span className="text-2xl font-bold text-[#00daff]">${totalPrice}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
