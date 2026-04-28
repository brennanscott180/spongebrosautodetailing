import { BookingData, SERVICE_TYPES, getPackagePrice, getAddonPrice, getServiceDuration } from "./booking-types"
import { format } from "date-fns"

function getVehicleDisplayName(type: string, subType: string): string {
  if (subType) {
    return subType.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }
  return type
}

function getPackageLabel(pkg: string): string {
  if (pkg === "regular") return "Regular"
  return pkg.charAt(0).toUpperCase() + pkg.slice(1)
}

export function generateCustomerEmailHTML(booking: BookingData, confirmationNumber: string): string {
  const serviceType = SERVICE_TYPES.find((s) => s.id === booking.serviceType)
  const vehicleDisplay = getVehicleDisplayName(booking.vehicle.type, booking.vehicle.subType)
  const packageLabel = getPackageLabel(booking.package)
  
  const basePrice = getPackagePrice(
    booking.serviceType,
    booking.package,
    booking.vehicle.type,
    booking.vehicle.subType
  )
  
  const addonPrice = getAddonPrice(booking.vehicle.type, booking.vehicle.subType)
  let addonsTotal = 0
  const addonsList: string[] = []
  
  if (booking.addOns.stainRemoval) {
    addonsTotal += addonPrice
    addonsList.push(`Stain Removal (+$${addonPrice})`)
  }
  if (booking.addOns.petHair) {
    addonsTotal += addonPrice
    addonsList.push(`Pet Hair Removal (+$${addonPrice})`)
  }
  if (booking.addOns.sprayWax) {
    addonsTotal += addonPrice
    addonsList.push(`Spray Wax (+$${addonPrice})`)
  }
  
  const totalPrice = basePrice + addonsTotal
  const duration = getServiceDuration(
    booking.serviceType,
    booking.package,
    booking.vehicle.type,
    booking.vehicle.subType
  )
  const durationHours = Math.floor(duration / 60)
  const durationMinutes = duration % 60
  const durationText = durationHours > 0 
    ? `${durationHours} hour${durationHours > 1 ? 's' : ''}${durationMinutes > 0 ? ` ${durationMinutes} min` : ''}`
    : `${durationMinutes} minutes`

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation - Sponge Bro's Auto Detailing</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #3d3838;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #3d3838; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #302c2c; padding: 30px 40px; border-radius: 16px 16px 0 0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <h1 style="color: #00daff; margin: 0; font-size: 24px; font-weight: bold;">Sponge Bro's</h1>
                    <p style="color: #00daff; margin: 5px 0 0; font-size: 14px; letter-spacing: 1px;">AUTO DETAILING</p>
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    <p style="color: rgba(255,255,255,0.7); margin: 0; font-size: 14px;">(270) 619-4745</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="background-color: #00daff; padding: 40px;">
              
              <!-- Success Icon & Title -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding-bottom: 30px;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="background-color: #302c2c; border-radius: 50%; width: 70px; height: 70px; text-align: center; vertical-align: middle;">
                          <span style="color: #00daff; font-size: 32px; line-height: 70px;">&#10003;</span>
                        </td>
                      </tr>
                    </table>
                    <h2 style="color: #1a1a1a; margin: 20px 0 8px; font-size: 26px; font-weight: bold;">Booking Confirmed!</h2>
                    <p style="color: rgba(26,26,26,0.7); margin: 0; font-size: 15px;">Thank you for choosing Sponge Bro's Auto Detailing</p>
                  </td>
                </tr>
              </table>
              
              <!-- Confirmation Number Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                <tr>
                  <td style="background-color: #302c2c; border-radius: 12px; padding: 20px; text-align: center;">
                    <p style="color: rgba(255,255,255,0.6); margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Confirmation Number</p>
                    <p style="color: #00daff; margin: 0; font-size: 26px; font-weight: bold; letter-spacing: 3px;">${confirmationNumber}</p>
                  </td>
                </tr>
              </table>
              
              <!-- Appointment Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.1); border-radius: 12px; margin-bottom: 15px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width: 40px; vertical-align: top;">
                          <div style="background-color: #302c2c; border-radius: 8px; width: 36px; height: 36px; text-align: center; line-height: 36px;">
                            <span style="color: #00daff; font-size: 16px;">&#128197;</span>
                          </div>
                        </td>
                        <td style="padding-left: 15px;">
                          <p style="color: rgba(26,26,26,0.6); margin: 0 0 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Appointment</p>
                          <p style="color: #1a1a1a; margin: 0 0 3px; font-size: 16px; font-weight: bold;">${booking.date ? format(new Date(booking.date), "EEEE, MMMM d, yyyy") : "TBD"}</p>
                          <p style="color: #1a1a1a; margin: 0; font-size: 15px;">${booking.time} (approx. ${durationText})</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Vehicle -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.1); border-radius: 12px; margin-bottom: 15px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width: 40px; vertical-align: top;">
                          <div style="background-color: #302c2c; border-radius: 8px; width: 36px; height: 36px; text-align: center; line-height: 36px;">
                            <span style="color: #00daff; font-size: 16px;">&#128663;</span>
                          </div>
                        </td>
                        <td style="padding-left: 15px;">
                          <p style="color: rgba(26,26,26,0.6); margin: 0 0 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Vehicle</p>
                          <p style="color: #1a1a1a; margin: 0 0 3px; font-size: 16px; font-weight: bold;">${booking.vehicle.year} ${booking.vehicle.make} ${booking.vehicle.model}</p>
                          <p style="color: rgba(26,26,26,0.7); margin: 0; font-size: 14px;">${vehicleDisplay}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Service -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.1); border-radius: 12px; margin-bottom: 15px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width: 40px; vertical-align: top;">
                          <div style="background-color: #302c2c; border-radius: 8px; width: 36px; height: 36px; text-align: center; line-height: 36px;">
                            <span style="color: #00daff; font-size: 16px;">&#10024;</span>
                          </div>
                        </td>
                        <td style="padding-left: 15px;">
                          <p style="color: rgba(26,26,26,0.6); margin: 0 0 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Service</p>
                          <p style="color: #1a1a1a; margin: 0 0 3px; font-size: 16px; font-weight: bold;">${serviceType?.label} - ${packageLabel} Package</p>
                          ${addonsList.length > 0 ? `<p style="color: rgba(26,26,26,0.7); margin: 8px 0 0; font-size: 14px;">Add-ons: ${addonsList.join(", ")}</p>` : ""}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Location -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.1); border-radius: 12px; margin-bottom: 15px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width: 40px; vertical-align: top;">
                          <div style="background-color: #302c2c; border-radius: 8px; width: 36px; height: 36px; text-align: center; line-height: 36px;">
                            <span style="color: #00daff; font-size: 16px;">&#128205;</span>
                          </div>
                        </td>
                        <td style="padding-left: 15px;">
                          <p style="color: rgba(26,26,26,0.6); margin: 0 0 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Location</p>
                          <p style="color: #1a1a1a; margin: 0 0 3px; font-size: 16px; font-weight: bold;">${booking.location.street}</p>
                          <p style="color: rgba(26,26,26,0.7); margin: 0; font-size: 14px;">${booking.location.city}, ${booking.location.state} ${booking.location.zip}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Important Notice -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #302c2c; border-radius: 12px; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 18px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width: 30px; vertical-align: middle;">
                          <span style="color: #00daff; font-size: 18px;">&#9888;</span>
                        </td>
                        <td style="padding-left: 10px;">
                          <p style="color: white; margin: 0; font-size: 14px;"><strong>Important:</strong> Please ensure access to a <span style="color: #00daff;">power outlet</span> and <span style="color: #00daff;">water hose</span> at the service location.</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Total -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #302c2c; border-radius: 12px;">
                <tr>
                  <td style="padding: 25px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td>
                          <p style="color: rgba(255,255,255,0.7); margin: 0; font-size: 14px;">Total Amount</p>
                        </td>
                        <td align="right">
                          <p style="color: #00daff; margin: 0; font-size: 32px; font-weight: bold;">$${totalPrice}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #302c2c; padding: 25px 40px; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="color: rgba(255,255,255,0.7); margin: 0 0 8px; font-size: 14px;">Questions? Call or text us at <span style="color: #00daff;">(270) 619-4745</span></p>
              <p style="color: rgba(255,255,255,0.4); margin: 0; font-size: 12px;">&copy; ${new Date().getFullYear()} Sponge Bro's Auto Detailing. All rights reserved.</p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

export function generateOwnerEmailHTML(booking: BookingData, confirmationNumber: string): string {
  const serviceType = SERVICE_TYPES.find((s) => s.id === booking.serviceType)
  const vehicleDisplay = getVehicleDisplayName(booking.vehicle.type, booking.vehicle.subType)
  const packageLabel = getPackageLabel(booking.package)
  
  const basePrice = getPackagePrice(
    booking.serviceType,
    booking.package,
    booking.vehicle.type,
    booking.vehicle.subType
  )
  
  const addonPrice = getAddonPrice(booking.vehicle.type, booking.vehicle.subType)
  let addonsTotal = 0
  const addonsList: string[] = []
  
  if (booking.addOns.stainRemoval) {
    addonsTotal += addonPrice
    addonsList.push("Stain Removal")
  }
  if (booking.addOns.petHair) {
    addonsTotal += addonPrice
    addonsList.push("Pet Hair Removal")
  }
  if (booking.addOns.sprayWax) {
    addonsTotal += addonPrice
    addonsList.push("Spray Wax")
  }
  
  const totalPrice = basePrice + addonsTotal
  const duration = getServiceDuration(
    booking.serviceType,
    booking.package,
    booking.vehicle.type,
    booking.vehicle.subType
  )
  const durationHours = Math.floor(duration / 60)
  const durationMinutes = duration % 60
  const durationText = durationHours > 0 
    ? `${durationHours}h ${durationMinutes > 0 ? `${durationMinutes}m` : ''}`
    : `${durationMinutes}m`

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Booking - Sponge Bro's</title>
</head>
<body style="margin: 0; padding: 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #3d3838;">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; margin: 0 auto;">
    
    <!-- Header -->
    <tr>
      <td style="background-color: #302c2c; padding: 20px 25px; border-radius: 12px 12px 0 0;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td>
              <h1 style="color: #00daff; margin: 0; font-size: 18px;">New Booking Received</h1>
            </td>
            <td align="right">
              <span style="color: #00daff; font-size: 14px; font-weight: bold;">${confirmationNumber}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    
    <!-- Content -->
    <tr>
      <td style="background-color: #00daff; padding: 25px;">
        
        <!-- Quick Summary -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #302c2c; border-radius: 10px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 20px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width: 50%;">
                    <p style="color: rgba(255,255,255,0.6); margin: 0 0 5px; font-size: 12px;">CUSTOMER</p>
                    <p style="color: white; margin: 0; font-size: 18px; font-weight: bold;">${booking.personal.name}</p>
                  </td>
                  <td style="width: 50%; text-align: right;">
                    <p style="color: rgba(255,255,255,0.6); margin: 0 0 5px; font-size: 12px;">TOTAL</p>
                    <p style="color: #00daff; margin: 0; font-size: 24px; font-weight: bold;">$${totalPrice}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <!-- Contact Info -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.15); border-radius: 10px; margin-bottom: 15px;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: rgba(26,26,26,0.6); margin: 0 0 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Contact</p>
              <p style="color: #1a1a1a; margin: 0 0 5px; font-size: 15px;"><a href="tel:${booking.personal.phone}" style="color: #302c2c; text-decoration: none; font-weight: bold;">${booking.personal.phone}</a></p>
              <p style="color: #1a1a1a; margin: 0; font-size: 14px;"><a href="mailto:${booking.personal.email}" style="color: #302c2c; text-decoration: none;">${booking.personal.email}</a></p>
            </td>
          </tr>
        </table>
        
        <!-- Appointment -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.15); border-radius: 10px; margin-bottom: 15px;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: rgba(26,26,26,0.6); margin: 0 0 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Appointment</p>
              <p style="color: #1a1a1a; margin: 0 0 5px; font-size: 15px;"><strong>${booking.date ? format(new Date(booking.date), "EEE, MMM d, yyyy") : "TBD"}</strong> at <strong>${booking.time}</strong></p>
              <p style="color: rgba(26,26,26,0.7); margin: 0; font-size: 14px;">Duration: ~${durationText}</p>
            </td>
          </tr>
        </table>
        
        <!-- Location -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.15); border-radius: 10px; margin-bottom: 15px;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: rgba(26,26,26,0.6); margin: 0 0 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Location</p>
              <p style="color: #1a1a1a; margin: 0; font-size: 15px;">${booking.location.street}<br>${booking.location.city}, ${booking.location.state} ${booking.location.zip}</p>
            </td>
          </tr>
        </table>
        
        <!-- Vehicle & Service -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(48,44,44,0.15); border-radius: 10px; margin-bottom: 15px;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: rgba(26,26,26,0.6); margin: 0 0 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Vehicle & Service</p>
              <p style="color: #1a1a1a; margin: 0 0 5px; font-size: 15px;"><strong>${booking.vehicle.year} ${booking.vehicle.make} ${booking.vehicle.model}</strong> (${vehicleDisplay})</p>
              <p style="color: #1a1a1a; margin: 0; font-size: 14px;">${serviceType?.label} - ${packageLabel} Package</p>
              ${addonsList.length > 0 ? `<p style="color: rgba(26,26,26,0.7); margin: 8px 0 0; font-size: 13px;">Add-ons: ${addonsList.join(", ")}</p>` : ""}
            </td>
          </tr>
        </table>
        
        ${booking.personal.notes ? `
        <!-- Notes -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #302c2c; border-radius: 10px;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: rgba(255,255,255,0.6); margin: 0 0 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Customer Notes</p>
              <p style="color: #00daff; margin: 0; font-size: 14px;">${booking.personal.notes}</p>
            </td>
          </tr>
        </table>
        ` : ""}
        
      </td>
    </tr>
    
    <!-- Footer -->
    <tr>
      <td style="background-color: #302c2c; padding: 15px 25px; border-radius: 0 0 12px 12px; text-align: center;">
        <p style="color: rgba(255,255,255,0.5); margin: 0; font-size: 12px;">Sponge Bro's Auto Detailing</p>
      </td>
    </tr>
    
  </table>
</body>
</html>
  `
}
