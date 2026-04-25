import nodemailer from "nodemailer"
import { generateCustomerEmailHTML, generateOwnerEmailHTML } from "@/lib/email-templates"
import type { BookingData } from "@/lib/booking-types"

// Create Gmail transporter
function createTransporter() {
  const email = process.env.GMAIL_EMAIL
  const appPassword = process.env.GMAIL_APP_PASSWORD

  console.log("[v0] Gmail config - Email:", email ? email : "MISSING", "Password:", appPassword ? "SET (" + appPassword.length + " chars)" : "MISSING")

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

export async function sendBookingEmails(booking: BookingData, confirmationNumber: string) {
  const transporter = createTransporter()
  
  if (!transporter) {
    console.log("[v0] No transporter - emails not sent")
    return { success: false, error: "Email not configured" }
  }

  const gmailEmail = process.env.GMAIL_EMAIL!
  const results = { customer: false, owner: false, errors: [] as string[] }

  // Send customer confirmation email
  try {
    console.log("[v0] Sending customer email to:", booking.personal.email)
    const customerHtml = generateCustomerEmailHTML(booking, confirmationNumber)
    await transporter.sendMail({
      from: `"Sponge Bro's Auto Detailing" <${gmailEmail}>`,
      to: booking.personal.email,
      subject: `Booking Confirmed - ${confirmationNumber}`,
      html: customerHtml,
    })
    results.customer = true
    console.log("[v0] Customer email SENT successfully to:", booking.personal.email)
  } catch (error: unknown) {
    const err = error as Error
    console.error("[v0] Customer email FAILED:", err.message)
    results.errors.push(`Customer: ${err.message}`)
  }

  // Send owner notification email
  try {
    console.log("[v0] Sending owner email to:", gmailEmail)
    const ownerHtml = generateOwnerEmailHTML(booking, confirmationNumber)
    await transporter.sendMail({
      from: `"Sponge Bro's Booking System" <${gmailEmail}>`,
      to: gmailEmail,
      subject: `New Booking - ${booking.personal.name} - ${confirmationNumber}`,
      html: ownerHtml,
    })
    results.owner = true
    console.log("[v0] Owner email SENT successfully to:", gmailEmail)
  } catch (error: unknown) {
    const err = error as Error
    console.error("[v0] Owner email FAILED:", err.message)
    results.errors.push(`Owner: ${err.message}`)
  }

  return {
    success: results.customer || results.owner,
    customerEmailSent: results.customer,
    ownerEmailSent: results.owner,
    errors: results.errors,
  }
}
