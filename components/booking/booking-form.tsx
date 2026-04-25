"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "./progress-bar"
import { VehicleStep } from "./steps/vehicle-step"
import { ServiceStep } from "./steps/service-step"
import { PackageStep } from "./steps/package-step"
import { AddOnsStep } from "./steps/addons-step"
import { DateTimeStep } from "./steps/datetime-step"
import { LocationStep } from "./steps/location-step"
import { PersonalStep } from "./steps/personal-step"
import { PaymentStep } from "./steps/payment-step"
import { SummaryStep } from "./steps/summary-step"
import { type BookingData } from "@/lib/booking-types"
import { ArrowLeft, ArrowRight, Check, Loader2, UserCheck, X } from "lucide-react"

const STORAGE_KEY = "spongebros_customer_info"

interface SavedCustomerInfo {
  vehicle: BookingData["vehicle"]
  location: BookingData["location"]
  personal: Omit<BookingData["personal"], "notes">
}

const STEPS = [
  "Vehicle",
  "Service",
  "Package",
  "Add-Ons",
  "Date/Time",
  "Location",
  "Contact",
  "Payment",
  "Summary",
]

interface BookingFormProps {
  onComplete: (data: BookingData) => void
}

export function BookingForm({ onComplete }: BookingFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedInfo, setSavedInfo] = useState<SavedCustomerInfo | null>(null)
  const [showSavedInfoBanner, setShowSavedInfoBanner] = useState(false)
  const [stripeCustomerId, setStripeCustomerId] = useState<string | null>(null)
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null)
  const [data, setData] = useState<BookingData>({
    vehicle: { make: "", model: "", year: "", type: "", subType: "" },
    serviceType: "",
    package: "",
    addOns: {
      stainRemoval: false,
      petHair: false,
      sprayWax: false,
    },
    date: null,
    time: "",
    location: { street: "", city: "", state: "", zip: "" },
    personal: { name: "", phone: "", email: "", notes: "" },
  })

  // Check for saved customer info on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as SavedCustomerInfo
        setSavedInfo(parsed)
        setShowSavedInfoBanner(true)
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  // Apply saved customer info
  const applySavedInfo = () => {
    if (savedInfo) {
      setData(prev => ({
        ...prev,
        vehicle: savedInfo.vehicle,
        location: savedInfo.location,
        personal: { ...savedInfo.personal, notes: "" },
      }))
      setShowSavedInfoBanner(false)
    }
  }

  // Save customer info after successful booking
  const saveCustomerInfo = () => {
    try {
      const infoToSave: SavedCustomerInfo = {
        vehicle: data.vehicle,
        location: data.location,
        personal: {
          name: data.personal.name,
          phone: data.personal.phone,
          email: data.personal.email,
        },
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(infoToSave))
    } catch {
      // Ignore localStorage errors
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1: {
        const hasBasicInfo = data.vehicle.make && data.vehicle.model && data.vehicle.year && data.vehicle.type
        // SUV and Truck require subType selection
        if (data.vehicle.type === "SUV" || data.vehicle.type === "Truck") {
          return hasBasicInfo && data.vehicle.subType !== ""
        }
        return hasBasicInfo
      }
      case 2:
        return data.serviceType !== ""
      case 3:
        return data.package !== ""
      case 4:
        return true // Add-ons are optional
      case 5:
        return data.date !== null && data.time !== ""
      case 6:
        return data.location.street && data.location.city && data.location.state && data.location.zip
      case 7:
        return data.personal.name && data.personal.phone && data.personal.email
      case 8:
        return paymentMethodId !== null // Card must be saved
      case 9:
        return true
      default:
        return false
    }
  }

  const handleNext = () => {
    if (currentStep < 9) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleServiceChange = (serviceType: "interior" | "exterior" | "full") => {
    // Reset package when service type changes (exterior uses "regular", others use tiered packages)
    setData({ 
      ...data, 
      serviceType,
      package: serviceType === "exterior" ? "regular" : ""
    })
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      // Submit booking to API and create Google Calendar event
      const response = await fetch("/api/calendar/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          stripeCustomerId,
          paymentMethodId,
        }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Save customer info for future bookings
        saveCustomerInfo()
        // Pass confirmation number to the completion handler
        onComplete({ ...data, confirmationNumber: result.confirmationNumber })
      } else {
        console.error("Booking failed:", result.error)
        // Still complete but without calendar event
        onComplete(data)
      }
    } catch (error) {
      console.error("Error submitting booking:", error)
      onComplete(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <ProgressBar currentStep={currentStep} totalSteps={9} steps={STEPS} />

      {/* Saved Customer Info Banner */}
      {showSavedInfoBanner && savedInfo && (
        <div className="mt-4 mb-4 rounded-xl border border-[#302c2c]/30 bg-[#302c2c] p-4 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00daff]">
                <UserCheck className="h-5 w-5 text-[#1a1a1a]" />
              </div>
              <div>
                <p className="font-semibold text-white">Welcome back, {savedInfo.personal.name}!</p>
                <p className="text-sm text-white/70">Would you like to use your saved information?</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={applySavedInfo}
                className="bg-[#00daff] text-[#1a1a1a] hover:bg-[#00daff]/80"
              >
                Use Saved Info
              </Button>
              <button
                onClick={() => setShowSavedInfoBanner(false)}
                className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
                aria-label="Dismiss"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-[#00daff]/30 bg-[#00daff] p-6 shadow-lg md:p-8">
        {currentStep === 1 && (
          <VehicleStep
            data={data.vehicle}
            onChange={(vehicle) => setData({ ...data, vehicle })}
          />
        )}
        {currentStep === 2 && (
          <ServiceStep
            selected={data.serviceType}
            onChange={handleServiceChange}
          />
        )}
        {currentStep === 3 && (
          <PackageStep
            selected={data.package}
            serviceType={data.serviceType}
            vehicleType={data.vehicle.type}
            vehicleSubType={data.vehicle.subType}
            onChange={(pkg) => setData({ ...data, package: pkg })}
          />
        )}
        {currentStep === 4 && (
          <AddOnsStep
            selected={data.addOns}
            vehicleType={data.vehicle.type}
            vehicleSubType={data.vehicle.subType}
            onChange={(addOns) => setData({ ...data, addOns })}
          />
        )}
        {currentStep === 5 && (
          <DateTimeStep
            date={data.date}
            time={data.time}
            onDateChange={(date) => setData({ ...data, date })}
            onTimeChange={(time) => setData({ ...data, time })}
            serviceType={data.serviceType}
            packageType={data.package}
            vehicleType={data.vehicle.type}
            vehicleSubType={data.vehicle.subType}
          />
        )}
        {currentStep === 6 && (
          <LocationStep
            data={data.location}
            onChange={(location) => setData({ ...data, location })}
          />
        )}
        {currentStep === 7 && (
          <PersonalStep
            data={data.personal}
            onChange={(personal) => setData({ ...data, personal })}
          />
        )}
        {currentStep === 8 && (
          <PaymentStep
            customerEmail={data.personal.email}
            customerName={data.personal.name}
            onCardSaved={(customerId, pmId) => {
              setStripeCustomerId(customerId)
              setPaymentMethodId(pmId)
            }}
            isCardSaved={paymentMethodId !== null}
          />
        )}
        {currentStep === 9 && <SummaryStep data={data} />}

        <div className="mt-8 flex items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="gap-2 border-[#302c2c] bg-[#302c2c] text-white hover:bg-[#302c2c]/80"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {currentStep < 9 ? (
            <Button onClick={handleNext} disabled={!canProceed()} className="gap-2 bg-[#302c2c] text-white hover:bg-[#302c2c]/80">
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2 bg-[#302c2c] px-8 text-white hover:bg-[#302c2c]/80"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Confirm Booking
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
