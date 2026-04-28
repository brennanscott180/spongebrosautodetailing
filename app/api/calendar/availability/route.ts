import { google } from "googleapis"
import { NextResponse } from "next/server"
import { getServiceDuration, type VehicleSubType } from "@/lib/booking-types"

// Initialize Google Calendar API
function getCalendarClient() {
  let privateKey = process.env.GOOGLE_PRIVATE_KEY
  
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !privateKey || !process.env.GOOGLE_CALENDAR_ID) {
    console.log("[v0] Missing calendar credentials")
    return null
  }

  privateKey = privateKey.replace(/\\n/g, "\n")
  
  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    try {
      privateKey = JSON.parse(privateKey)
    } catch {
      // Not JSON, continue
    }
  }

  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
    })
    return google.calendar({ version: "v3", auth })
  } catch (error) {
    console.error("[v0] Error creating calendar client:", error)
    return null
  }
}

// Convert time slot string to minutes from midnight
function timeSlotToMinutes(slot: string): number {
  const [time, period] = slot.split(" ")
  let [hours] = time.split(":").map(Number)
  if (period === "PM" && hours !== 12) hours += 12
  if (period === "AM" && hours === 12) hours = 0
  return hours * 60
}

// Parse ISO datetime string and extract hours/minutes in Central Time
function parseCentralTime(isoString: string): { hours: number; minutes: number } {
  // The ISO string from Google is in UTC, we need to convert to Central
  const date = new Date(isoString)
  
  // Use Intl to get the time in Central timezone
  const centralTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false
  }).format(date)
  
  const [hours, minutes] = centralTime.split(':').map(Number)
  return { hours, minutes }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const dateStr = searchParams.get("date")
  const serviceType = searchParams.get("serviceType") || "full"
  const packageType = searchParams.get("package") || "maintenance"
  const vehicleType = searchParams.get("vehicleType") || "Sedan"
  const vehicleSubType = (searchParams.get("vehicleSubType") || "") as VehicleSubType

  if (!dateStr) {
    return NextResponse.json({ error: "Date parameter required" }, { status: 400 })
  }
  
  const durationMinutes = getServiceDuration(serviceType, packageType, vehicleType, vehicleSubType)
  const calendar = getCalendarClient()
  
  if (!calendar) {
    return NextResponse.json({ 
      busySlots: [],
      configured: false,
      message: "Calendar not configured" 
    })
  }

  try {
    const date = new Date(dateStr)
    const dayOfWeek = date.getDay()
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    
    // Query the full day in Central time
    const timeMin = `${year}-${month}-${day}T00:00:00-05:00`
    const timeMax = `${year}-${month}-${day}T23:59:59-05:00`

    // Use events.list instead of freebusy for more reliable results
    const response = await calendar.events.list({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      timeMin: timeMin,
      timeMax: timeMax,
      singleEvents: true,
      orderBy: 'startTime',
    })

    const events = response.data.items || []
    
    // Build list of busy periods in minutes from midnight (Central time)
    const busyPeriods: Array<{ start: number; end: number }> = []
    
    for (const event of events) {
      if (!event.start?.dateTime || !event.end?.dateTime) continue
      
      const startTime = parseCentralTime(event.start.dateTime)
      const endTime = parseCentralTime(event.end.dateTime)
      
      const startMinutes = startTime.hours * 60 + startTime.minutes
      const endMinutesRaw = endTime.hours * 60 + endTime.minutes
      
      // Add 1-hour buffer after each appointment (stored for later comparison)
      busyPeriods.push({ start: startMinutes, end: endMinutesRaw })
    }
    
    // Time slots based on day
    // Sunday: 1:00 PM - 6:00 PM, Mon-Sat: 8:00 AM - 6:00 PM
    const timeSlots = dayOfWeek === 0
      ? ["1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"]
      : ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"]
    
    // Closing time: 7:00 PM (19:00) = 1140 minutes
    const closingMinutes = 19 * 60
    
    const busySlots: string[] = []
    
    // Buffer time: 30 minutes for exterior only, 60 minutes for interior/full
    const bufferMinutes = serviceType === "exterior" ? 30 : 60
    
    for (const slot of timeSlots) {
      const slotStartMinutes = timeSlotToMinutes(slot)
      // For the appointment end time, only add the service duration (no buffer)
      // The buffer is only needed AFTER existing appointments, not at end of day
      const slotEndMinutes = slotStartMinutes + durationMinutes
      // For checking conflicts with existing appointments, add buffer to the new appointment
      const slotEndWithBuffer = slotStartMinutes + durationMinutes + bufferMinutes
      
      // Check if appointment would end after closing (no buffer needed for closing time)
      if (slotEndMinutes > closingMinutes) {
        busySlots.push(slot)
        continue
      }
      
      // Check for overlap with any existing busy period
      for (const busy of busyPeriods) {
        // Add buffer after existing appointment ends
        const busyEndWithBuffer = busy.end + bufferMinutes
        // Overlap exists if: new start < existing end (with buffer) AND new end (with buffer) > existing start
        if (slotStartMinutes < busyEndWithBuffer && slotEndWithBuffer > busy.start) {
          busySlots.push(slot)
          break
        }
      }
    }

    return NextResponse.json({ 
      busySlots: [...new Set(busySlots)],
      configured: true,
      dayOfWeek: dayOfWeek,
      debug: {
        eventsFound: events.length,
        busyPeriods: busyPeriods,
        durationMinutes: durationMinutes
      }
    })
  } catch (error) {
    console.error("[v0] Google Calendar error:", error)
    return NextResponse.json({ 
      error: "Failed to fetch availability",
      busySlots: [],
      configured: true 
    }, { status: 500 })
  }
}
