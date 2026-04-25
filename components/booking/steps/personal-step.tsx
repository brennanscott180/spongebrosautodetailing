"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { User } from "lucide-react"

interface PersonalData {
  name: string
  phone: string
  email: string
  notes: string
}

interface PersonalStepProps {
  data: PersonalData
  onChange: (data: PersonalData) => void
}

export function PersonalStep({ data, onChange }: PersonalStepProps) {
  const updateField = (field: keyof PersonalData, value: string) => {
    onChange({ ...data, [field]: value })
  }

  // Format phone number as user types: (___) ___-____
  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "")
    
    // Limit to 10 digits
    const limitedDigits = digits.slice(0, 10)
    
    // Format based on how many digits we have
    if (limitedDigits.length === 0) return ""
    if (limitedDigits.length <= 3) return `(${limitedDigits}`
    if (limitedDigits.length <= 6) return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`
    return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value)
    updateField("phone", formatted)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]">
          <User className="h-6 w-6 text-[#00daff]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Personal Information</h2>
          <p className="text-[#1a1a1a]/70">How can we contact you?</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-[#1a1a1a] font-medium">Full Name</Label>
          <Input
            id="name"
            placeholder="John Doe"
            value={data.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-[#1a1a1a] font-medium">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(___) ___-____"
              value={data.phone}
              onChange={handlePhoneChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#1a1a1a] font-medium">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={data.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes" className="text-[#1a1a1a] font-medium">Additional Notes (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Any special instructions or requests..."
            value={data.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            rows={4}
          />
        </div>
      </div>
    </div>
  )
}
