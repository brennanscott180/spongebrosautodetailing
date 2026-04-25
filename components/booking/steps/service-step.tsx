"use client"

import { cn } from "@/lib/utils"
import { SERVICE_TYPES } from "@/lib/booking-types"
import { Sparkles, Car, Layers } from "lucide-react"

interface ServiceStepProps {
  selected: string
  onChange: (service: "interior" | "exterior" | "full") => void
}

const SERVICE_ICONS = {
  interior: Sparkles,
  exterior: Car,
  full: Layers,
}

export function ServiceStep({ selected, onChange }: ServiceStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <Sparkles className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Service Type</h2>
          <p className="text-[#1a1a1a]/70">Choose your detailing service</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {SERVICE_TYPES.map((service) => {
          const Icon = SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS]
          const isSelected = selected === service.id

          return (
            <button
              key={service.id}
              onClick={() => onChange(service.id as "interior" | "exterior" | "full")}
              className={cn(
                "group relative flex flex-col items-center gap-4 rounded-xl border-2 p-6 text-center transition-all duration-200",
                isSelected
                  ? "border-[#302c2c] bg-[#302c2c] shadow-lg"
                  : "border-[#302c2c]/30 bg-[#302c2c]/10 hover:border-[#302c2c] hover:shadow-md"
              )}
            >
              <div
                className={cn(
                  "flex h-16 w-16 items-center justify-center rounded-full transition-colors",
                  isSelected ? "bg-[#00daff] text-[#1a1a1a]" : "bg-[#302c2c]/20 text-[#302c2c] group-hover:bg-[#00daff]/20 group-hover:text-[#1a1a1a]"
                )}
              >
                <Icon className="h-8 w-8" />
              </div>
              <div>
                <h3 className={cn("text-lg font-semibold", isSelected ? "text-white" : "text-[#1a1a1a]")}>{service.label}</h3>
                <p className={cn("mt-1 text-sm", isSelected ? "text-white/70" : "text-[#1a1a1a]/70")}>{service.description}</p>
              </div>
              {isSelected && (
                <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#00daff] text-[#1a1a1a]">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
