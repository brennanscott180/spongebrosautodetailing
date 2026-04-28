"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { VEHICLE_TYPES, SUV_SUBTYPES, TRUCK_SUBTYPES, type VehicleInfo, type VehicleSubType } from "@/lib/booking-types"
import { Car } from "lucide-react"

interface VehicleStepProps {
  data: VehicleInfo
  onChange: (data: VehicleInfo) => void
}

export function VehicleStep({ data, onChange }: VehicleStepProps) {
  const updateField = (field: keyof VehicleInfo, value: string) => {
    if (field === "type") {
      // Reset subType when vehicle type changes
      const needsSubType = value === "SUV" || value === "Truck"
      onChange({ ...data, type: value, subType: needsSubType ? "" : "" })
    } else {
      onChange({ ...data, [field]: value })
    }
  }

  const showSubTypeSelector = data.type === "SUV" || data.type === "Truck"
  const subTypeOptions = data.type === "SUV" ? SUV_SUBTYPES : TRUCK_SUBTYPES

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <Car className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Vehicle Information</h2>
          <p className="text-[#1a1a1a]/70">Tell us about your vehicle</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="make" className="text-[#1a1a1a] font-medium">Vehicle Make</Label>
          <Input
            id="make"
            placeholder="e.g., Toyota, Honda, BMW"
            value={data.make}
            onChange={(e) => updateField("make", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="model" className="text-[#1a1a1a] font-medium">Vehicle Model</Label>
          <Input
            id="model"
            placeholder="e.g., Camry, Civic, 3 Series"
            value={data.model}
            onChange={(e) => updateField("model", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="year" className="text-[#1a1a1a] font-medium">Vehicle Year</Label>
          <Input
            id="year"
            type="number"
            placeholder="e.g., 2023"
            value={data.year}
            onChange={(e) => updateField("year", e.target.value)}
            min="1900"
            max={new Date().getFullYear() + 1}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type" className="text-[#1a1a1a] font-medium">Vehicle Type</Label>
          <Select value={data.type} onValueChange={(value) => updateField("type", value)}>
            <SelectTrigger id="type">
              <SelectValue placeholder="Select vehicle type" />
            </SelectTrigger>
            <SelectContent>
              {VEHICLE_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {showSubTypeSelector && (
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="subType" className="text-[#1a1a1a] font-medium">
              {data.type === "SUV" ? "SUV Configuration" : "Truck Configuration"}
            </Label>
            <Select 
              value={data.subType} 
              onValueChange={(value) => onChange({ ...data, subType: value as VehicleSubType })}
            >
              <SelectTrigger id="subType">
                <SelectValue placeholder={`Select ${data.type.toLowerCase()} type`} />
              </SelectTrigger>
              <SelectContent>
                {subTypeOptions.map((subType) => (
                  <SelectItem key={subType.id} value={subType.id}>
                    {subType.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  )
}
