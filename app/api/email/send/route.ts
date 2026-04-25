import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { generateCustomerEmailHTML, generateOwnerEmailHTML } from "@/lib/email-templates"
import type { BookingData } from "@/lib/booking-types"

// Create Gmail transporter
function createTransporter() {
  const email = process.env.GMAIL_EMAIL
  const appPassword = process.env.GMAIL_APP_PASSWORD

  console.log("[v0] Gmail config check - Email:", email ? "SET" : "MISSING", "Password:", appPassword ? "SET (length: " + appPassword.length + ")" : "MISSING")

  if (!email || !appPassword) {
    console.log("[v0] Gmail not configured - missing GMAIL_EMAIL or GMAIL_APP_PASSWORD")
    return null
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: email,
      pass: appPassword,
    },
  })
}

export async function POST(request: Request) {
  try {
    const { booking, confirmationNumber } = await request.json() as { 
      booking: BookingData
      confirmationNumber: string 
    }

    const transporter = createTransporter()
    
    if (!transporter) {
      return NextResponse.json({
        success: false,
        error: "Email not configured - missing Gmail credentials",
      })
    }

    const gmailEmail = process.env.GMAIL_EMAIL!
    const results = { customer: false, owner: false }

    // Send customer confirmation email
    try {
      const customerHtml = generateCustomerEmailHTML(booking, confirmationNumber)
      await transporter.sendMail({
        from: `"Sponge Bro's Auto Detailing" <${gmailEmail}>`,
        to: booking.personal.email,
        subject: `Booking Confirmed - ${confirmationNumber}`,
        html: customerHtml,
      })
      results.customer = true
      console.log("[v0] Customer email sent to:", booking.personal.email)
    } catch (error: unknown) {
      const err = error as Error
      console.error("[v0] Failed to send customer email:", err.message, err.stack)
    }

    // Send owner notification email
    try {
      const ownerHtml = generateOwnerEmailHTML(booking, confirmationNumber)
      await transporter.sendMail({
        from: `"Sponge Bro's Booking System" <${gmailEmail}>`,
        to: gmailEmail, // Send to yourself
        subject: `New Booking - ${booking.personal.name} - ${confirmationNumber}`,
        html: ownerHtml,
      })
      results.owner = true
      console.log("[v0] Owner email sent to:", gmailEmail)
    } catch (error: unknown) {
      const err = error as Error
      console.error("[v0] Failed to send owner email:", err.message, err.stack)
    }

    return NextResponse.json({
      success: results.customer || results.owner,
      customerEmailSent: results.customer,
      ownerEmailSent: results.owner,
    })
  } catch (error) {
    console.error("[v0] Email API error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to send emails" },
      { status: 500 }
    )
  }
}
