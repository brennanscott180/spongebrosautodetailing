"use client"

import { cn } from "@/lib/utils"
import { 
  getPackagePrice, 
  type VehicleSubType,
  EXTERIOR_PRICES,
  getPricingVehicleType 
} from "@/lib/booking-types"
import { Package, Star, Crown, Sparkles } from "lucide-react"

interface PackageStepProps {
  selected: string
  serviceType: string
  vehicleType: string
  vehicleSubType: VehicleSubType
  onChange: (pkg: "maintenance" | "premium" | "vip" | "regular") => void
}

const PACKAGE_ICONS = {
  maintenance: Package,
  premium: Star,
  vip: Crown,
  regular: Sparkles,
}

export function PackageStep({ selected, serviceType, vehicleType, vehicleSubType, onChange }: PackageStepProps) {
  // For exterior service, only show "Regular" package
  if (serviceType === "exterior") {
    const pricingType = getPricingVehicleType(vehicleType, vehicleSubType)
    const price = EXTERIOR_PRICES[pricingType] || 50
    const isSelected = selected === "regular"

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
            <Package className="h-6 w-6 text-[#00daff]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1a1a1a]">Exterior Wash Package</h2>
            <p className="text-[#1a1a1a]/70">Our standard exterior wash service</p>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={() => onChange("regular")}
            className={cn(
              "group relative flex w-full max-w-md flex-col rounded-xl border-2 p-6 text-left transition-all duration-200",
              isSelected
                ? "border-[#302c2c] bg-[#302c2c] shadow-lg"
                : "border-[#302c2c]/30 bg-[#302c2c]/10 hover:border-[#302c2c] hover:shadow-md"
            )}
          >
            <div className="flex items-center justify-between">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                  isSelected ? "bg-[#00daff] text-[#1a1a1a]" : "bg-[#302c2c]/20 text-[#302c2c]"
                )}
              >
                <Sparkles className="h-6 w-6" />
              </div>
              {isSelected && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00daff] text-[#1a1a1a]">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            <h3 className={cn("mt-4 text-xl font-bold", isSelected ? "text-white" : "text-[#1a1a1a]")}>Regular Wash</h3>
            <p className={cn("mt-2 flex-1 text-sm", isSelected ? "text-white/70" : "text-[#1a1a1a]/70")}>
              Complete professional exterior wash including hand wash, wheel cleaning, and tire shine.
            </p>
            <div className={cn("mt-4 text-2xl font-bold", isSelected ? "text-[#00daff]" : "text-[#302c2c]")}>${price}</div>
          </button>
        </div>
      </div>
    )
  }

  // For interior and full detail, show 3 packages
  const packages = [
    {
      id: "maintenance" as const,
      label: "Maintenance",
      description: "A quick professional refresh to address visible dirt and maintain your vehicle's cleanliness.",
    },
    {
      id: "premium" as const,
      label: "Premium",
      description: "Our standard thorough detail. A comprehensive clean that covers all the essentials.",
      popular: true,
    },
    {
      id: "vip" as const,
      label: "VIP",
      description: "The complete makeover. Deep restoration and meticulous attention to every detail.",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <Package className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Package Selection</h2>
          <p className="text-[#1a1a1a]/70">Select your detailing package</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {packages.map((pkg) => {
          const Icon = PACKAGE_ICONS[pkg.id]
          const isSelected = selected === pkg.id
          const price = getPackagePrice(serviceType, pkg.id, vehicleType, vehicleSubType)

          return (
            <button
              key={pkg.id}
              onClick={() => onChange(pkg.id)}
              className={cn(
                "group relative flex flex-col rounded-xl border-2 p-6 text-left transition-all duration-200",
                isSelected
                  ? "border-[#302c2c] bg-[#302c2c] shadow-lg"
                  : "border-[#302c2c]/30 bg-[#302c2c]/10 hover:border-[#302c2c] hover:shadow-md",
                pkg.popular && "ring-2 ring-[#302c2c] ring-offset-2 ring-offset-[#00daff]"
              )}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#302c2c] px-3 py-1 text-xs font-semibold text-white">
                  Most Popular
                </div>
              )}
              <div className="flex items-center justify-between">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                    isSelected ? "bg-[#00daff] text-[#1a1a1a]" : "bg-[#302c2c]/20 text-[#302c2c]"
                  )}
                >
                  <Icon className="h-6 w-6" />
                </div>
                {isSelected && (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00daff] text-[#1a1a1a]">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
              <h3 className={cn("mt-4 text-xl font-bold", isSelected ? "text-white" : "text-[#1a1a1a]")}>{pkg.label}</h3>
              <p className={cn("mt-2 flex-1 text-sm", isSelected ? "text-white/70" : "text-[#1a1a1a]/70")}>{pkg.description}</p>
              <div className={cn("mt-4 text-2xl font-bold", isSelected ? "text-[#00daff]" : "text-[#302c2c]")}>${price}</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
