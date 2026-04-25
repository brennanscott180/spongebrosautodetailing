"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin } from "lucide-react"

interface LocationData {
  street: string
  city: string
  state: string
  zip: string
}

interface LocationStepProps {
  data: LocationData
  onChange: (data: LocationData) => void
}

export function LocationStep({ data, onChange }: LocationStepProps) {
  const updateField = (field: keyof LocationData, value: string) => {
    onChange({ ...data, [field]: value })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <MapPin className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Service Location</h2>
          <p className="text-[#1a1a1a]/70">Where should we detail your vehicle?</p>
        </div>
      </div>

      <div className="rounded-lg border border-[#302c2c]/30 bg-[#302c2c]/10 p-4">
        <p className="text-sm font-medium text-[#1a1a1a]">
          Currently only servicing the Madisonville area.
        </p>
        <p className="mt-1 text-sm text-[#1a1a1a]/70">
          Please ensure access to a power outlet and water hose at the service location.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="street" className="text-[#1a1a1a] font-medium">Street Address</Label>
          <Input
            id="street"
            placeholder="123 Main Street"
            value={data.street}
            onChange={(e) => updateField("street", e.target.value)}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="city" className="text-[#1a1a1a] font-medium">City</Label>
            <Input
              id="city"
              placeholder="City"
              value={data.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state" className="text-[#1a1a1a] font-medium">State</Label>
            <Input
              id="state"
              placeholder="State"
              value={data.state}
              onChange={(e) => updateField("state", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="zip" className="text-[#1a1a1a] font-medium">ZIP Code</Label>
            <Input
              id="zip"
              placeholder="12345"
              value={data.zip}
              onChange={(e) => updateField("zip", e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
