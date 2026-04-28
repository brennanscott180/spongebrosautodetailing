"use client"

import { cn } from "@/lib/utils"
import { getAddonPrice, type VehicleSubType } from "@/lib/booking-types"
import { Plus, Eraser, Dog, Droplets } from "lucide-react"

interface AddOnsStepProps {
  selected: {
    stainRemoval: boolean
    petHair: boolean
    sprayWax: boolean
  }
  vehicleType: string
  vehicleSubType: VehicleSubType
  onChange: (addOns: { stainRemoval: boolean; petHair: boolean; sprayWax: boolean }) => void
}

const ADD_ON_CONFIG = [
  { 
    id: "stainRemoval" as const, 
    label: "Stain Removal", 
    description: "Deep cleaning treatment for stubborn stains",
    Icon: Eraser 
  },
  { 
    id: "petHair" as const, 
    label: "Pet Hair Removal", 
    description: "Thorough removal of pet hair from all surfaces",
    Icon: Dog 
  },
  { 
    id: "sprayWax" as const, 
    label: "Spray Wax", 
    description: "Added protection and shine for your exterior",
    Icon: Droplets 
  },
]

export function AddOnsStep({ selected, vehicleType, vehicleSubType, onChange }: AddOnsStepProps) {
  const addonPrice = getAddonPrice(vehicleType, vehicleSubType)

  const toggleAddOn = (id: keyof typeof selected) => {
    onChange({ ...selected, [id]: !selected[id] })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <Plus className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Add-Ons</h2>
          <p className="text-[#1a1a1a]/70">Enhance your detail with optional services</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {ADD_ON_CONFIG.map((addon) => {
          const Icon = addon.Icon
          const isSelected = selected[addon.id]

          return (
            <button
              key={addon.id}
              onClick={() => toggleAddOn(addon.id)}
              className={cn(
                "group flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all duration-200",
                isSelected
                  ? "border-[#302c2c] bg-[#302c2c] shadow-md"
                  : "border-[#302c2c]/30 bg-[#302c2c]/10 hover:border-[#302c2c] hover:shadow-md"
              )}
            >
              <div
                className={cn(
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-colors",
                  isSelected ? "bg-[#00daff] text-[#1a1a1a]" : "bg-[#302c2c]/20 text-[#302c2c] group-hover:bg-[#00daff]/20 group-hover:text-[#1a1a1a]"
                )}
              >
                <Icon className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <h3 className={cn("text-lg font-semibold", isSelected ? "text-white" : "text-[#1a1a1a]")}>{addon.label}</h3>
                <p className={cn("mt-1 text-xs", isSelected ? "text-white/70" : "text-[#1a1a1a]/70")}>{addon.description}</p>
                <p className={cn("mt-2 text-lg font-bold", isSelected ? "text-[#00daff]" : "text-[#302c2c]")}>+${addonPrice}</p>
              </div>
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-md border-2 transition-all",
                  isSelected ? "border-[#00daff] bg-[#00daff] text-[#1a1a1a]" : "border-[#302c2c]/50"
                )}
              >
                {isSelected && (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <p className="text-center text-sm text-[#1a1a1a]/70">
        Add-ons are optional. Skip this step if you don&apos;t need any extras.
      </p>
    </div>
  )
}
