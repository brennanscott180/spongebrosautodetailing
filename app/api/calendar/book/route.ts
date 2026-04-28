import { google } from "googleapis"
import { NextResponse } from "next/server"
import { getServiceDuration } from "@/lib/booking-types"
import { sendBookingEmails } from "@/lib/send-email"

// Initialize Google Calendar API with write access
function getCalendarClient() {
  let privateKey = process.env.GOOGLE_PRIVATE_KEY
  
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !privateKey || !process.env.GOOGLE_CALENDAR_ID) {
    console.log("[v0] Missing calendar credentials for booking")
    return null
  }

  // Handle different formats of the private key
  privateKey = privateKey.replace(/\\n/g, "\n")
  
  // If key was JSON-stringified, parse it
  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    try {
      privateKey = JSON.parse(privateKey)
    } catch {
      // Not JSON, continue with the key as-is
    }
  }

  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar.events"],
    })

    return google.calendar({ version: "v3", auth })
  } catch (error) {
    console.error("[v0] Error creating calendar client for booking:", error)
    return null
  }
}

export async function POST(request: Request) {
  try {
    const booking = await request.json()
    
    const calendar = getCalendarClient()
    
    // Generate a booking confirmation number
    const confirmationNumber = `SB${Date.now().toString(36).toUpperCase()}`
    
    if (!calendar) {
      console.log("[v0] Google Calendar not configured, skipping event creation")
      
      // Still send confirmation emails even without calendar
      try {
        const emailResult = await sendBookingEmails(booking, confirmationNumber)
        console.log("[v0] Email result (no calendar):", emailResult)
      } catch (emailError) {
        console.error("[v0] Failed to send emails:", emailError)
      }
      
      return NextResponse.json({ 
        success: true, 
        confirmationNumber,
        calendarEventCreated: false,
        message: "Booking confirmed (calendar not configured)"
      })
    }

    // Parse the booking date and time in Central timezone
    const bookingDate = new Date(booking.date)
    const [time, period] = booking.time.split(" ")
    let [hours, minutes] = time.split(":").map(Number)
    
    if (period === "PM" && hours !== 12) {
      hours += 12
    } else if (period === "AM" && hours === 12) {
      hours = 0
    }
    
    // Create date string in Central timezone format
    const year = bookingDate.getFullYear()
    const month = String(bookingDate.getMonth() + 1).padStart(2, "0")
    const day = String(bookingDate.getDate()).padStart(2, "0")
    const hourStr = String(hours).padStart(2, "0")
    const minStr = String(minutes || 0).padStart(2, "0")
    
    // Format as ISO string with Central timezone offset
    const startDateTime = `${year}-${month}-${day}T${hourStr}:${minStr}:00`
    
    // Calculate service duration based on vehicle type, service type, and package
    const durationMinutes = getServiceDuration(
      booking.serviceType,
      booking.package,
      booking.vehicle.type,
      booking.vehicle.subType
    )
    
    // Calculate end time based on duration
    const totalMinutes = hours * 60 + (minutes || 0) + durationMinutes
    const endHours = Math.floor(totalMinutes / 60)
    const endMinutes = totalMinutes % 60
    const endHourStr = String(endHours).padStart(2, "0")
    const endMinStr = String(endMinutes).padStart(2, "0")
    const endDateTime = `${year}-${month}-${day}T${endHourStr}:${endMinStr}:00`

    // Build event description
    const vehicleInfo = `${booking.vehicle.year} ${booking.vehicle.make} ${booking.vehicle.model}`
    const vehicleType = booking.vehicle.subType || booking.vehicle.type
    const addOns = []
    if (booking.addOns.stainRemoval) addOns.push("Stain Removal")
    if (booking.addOns.petHair) addOns.push("Pet Hair Removal")
    if (booking.addOns.sprayWax) addOns.push("Spray Wax")
    
    const description = `
BOOKING CONFIRMATION: ${confirmationNumber}

CUSTOMER INFORMATION:
Name: ${booking.personal.name}
Phone: ${booking.personal.phone}
Email: ${booking.personal.email}

VEHICLE:
${vehicleInfo} (${vehicleType})

SERVICE:
Type: ${booking.serviceType.charAt(0).toUpperCase() + booking.serviceType.slice(1)} Detail
Package: ${booking.package.charAt(0).toUpperCase() + booking.package.slice(1)}
${addOns.length > 0 ? `Add-ons: ${addOns.join(", ")}` : ""}

LOCATION:
${booking.location.street}
${booking.location.city}, ${booking.location.state} ${booking.location.zip}

${booking.personal.notes ? `NOTES:\n${booking.personal.notes}` : ""}

PAYMENT:
${booking.stripeCustomerId ? `Stripe Customer ID: ${booking.stripeCustomerId}` : "No card on file"}
${booking.paymentMethodId ? `Payment Method ID: ${booking.paymentMethodId}` : ""}
`.trim()

    // Create the calendar event
    const event = await calendar.events.insert({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      requestBody: {
        summary: `Detail: ${booking.personal.name} - ${vehicleInfo}`,
        description,
        start: {
          dateTime: startDateTime,
          timeZone: "America/Chicago", // Central Time
        },
        end: {
          dateTime: endDateTime,
          timeZone: "America/Chicago", // Central Time
        },
        location: `${booking.location.street}, ${booking.location.city}, ${booking.location.state} ${booking.location.zip}`,
        colorId: "9", // Blue color for detailing appointments
      },
    })

    // Send confirmation emails
    try {
      const emailResult = await sendBookingEmails(booking, confirmationNumber)
      console.log("[v0] Email result:", emailResult)
    } catch (emailError) {
      console.error("[v0] Failed to send emails:", emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({ 
      success: true, 
      confirmationNumber,
      calendarEventCreated: true,
      eventId: event.data.id
    })
  } catch (error) {
    console.error("[v0] Error creating booking:", error)
    return NextResponse.json({ 
      error: "Failed to create booking",
      success: false 
    }, { status: 500 })
  }
}
