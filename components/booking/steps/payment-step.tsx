"use client"

import { useState, useEffect } from "react"
import { loadStripe } from "@stripe/stripe-js"
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js"
import { CreditCard, Shield, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PaymentStepProps {
  customerEmail: string
  customerName: string
  onCardSaved: (customerId: string, paymentMethodId: string) => void
  isCardSaved: boolean
}

function CardForm({ onCardSaved }: { onCardSaved: (paymentMethodId: string) => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setIsProcessing(true)
    setError(null)

    const { error: submitError, setupIntent } = await stripe.confirmSetup({
      elements,
      confirmParams: {
        return_url: window.location.href,
      },
      redirect: "if_required",
    })

    if (submitError) {
      setError(submitError.message || "An error occurred")
      setIsProcessing(false)
      return
    }

    if (setupIntent && setupIntent.payment_method) {
      onCardSaved(setupIntent.payment_method as string)
    }

    setIsProcessing(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: "tabs",
        }}
      />
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-500/20 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-[#302c2c] text-white hover:bg-[#302c2c]/80"
      >
        {isProcessing ? "Saving..." : "Save Card"}
      </Button>
    </form>
  )
}

export function PaymentStep({
  customerEmail,
  customerName,
  onCardSaved,
  isCardSaved,
}: PaymentStepProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!customerEmail || !customerName) {
      setIsLoading(false)
      return
    }

    const createSetupIntent = async () => {
      try {
        const response = await fetch("/api/stripe/setup-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerEmail, customerName }),
        })

        const data = await response.json()

        if (data.error) {
          setError(data.error)
        } else {
          setClientSecret(data.clientSecret)
          setCustomerId(data.customerId)
        }
      } catch {
        setError("Failed to initialize payment form")
      } finally {
        setIsLoading(false)
      }
    }

    createSetupIntent()
  }, [customerEmail, customerName])

  const handleCardSaved = (paymentMethodId: string) => {
    if (customerId) {
      onCardSaved(customerId, paymentMethodId)
    }
  }

  if (isCardSaved) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/20">
            <CreditCard className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1a1a1a]">Card Saved</h2>
            <p className="text-[#1a1a1a]/70">Your card is on file for cancellation protection</p>
          </div>
        </div>
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">
          <div className="flex items-center gap-2 text-green-700">
            <Shield className="h-5 w-5" />
            <span className="font-medium">Card successfully saved</span>
          </div>
          <p className="mt-2 text-sm text-green-600">
            Your card will only be charged if you cancel within 24 hours of your appointment.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302c2c]/10">
          <CreditCard className="h-6 w-6 text-[#302c2c]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1a1a1a]">Cancellation Protection</h2>
          <p className="text-[#1a1a1a]/70">Add a card to hold your appointment</p>
        </div>
      </div>

      <div className="rounded-lg border border-[#302c2c]/30 bg-[#302c2c]/10 p-4">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 text-[#302c2c]" />
          <div>
            <p className="font-medium text-[#1a1a1a]">Why do we need your card?</p>
            <p className="mt-1 text-sm text-[#1a1a1a]/70">
              To protect our time, we require a card on file. You will <strong>not</strong> be charged now. 
              A $25 cancellation fee will only be charged if you cancel within 24 hours of your appointment.
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#302c2c]/20 border-t-[#302c2c]" />
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 rounded-lg bg-red-500/20 p-4 text-red-700">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      ) : clientSecret ? (
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#302c2c",
                colorBackground: "#ffffff",
                colorText: "#1a1a1a",
                borderRadius: "8px",
              },
            },
          }}
        >
          <CardForm onCardSaved={handleCardSaved} />
        </Elements>
      ) : (
        <div className="text-center text-[#1a1a1a]/70">
          Please complete your contact information first.
        </div>
      )}
    </div>
  )
}
