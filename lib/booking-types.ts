export type VehicleSubType = "2-row" | "3rd-row" | "crew-cab" | "single-cab" | ""

export interface VehicleInfo {
  make: string
  model: string
  year: string
  type: string
  subType: VehicleSubType
}

export interface BookingData {
  vehicle: VehicleInfo
  serviceType: "interior" | "exterior" | "full" | ""
  package: "maintenance" | "premium" | "vip" | "regular" | ""
  addOns: {
    stainRemoval: boolean
    petHair: boolean
    sprayWax: boolean
  }
  date: Date | null
  time: string
  location: {
    street: string
    city: string
    state: string
    zip: string
  }
  personal: {
    name: string
    phone: string
    email: string
    notes: string
  }
  confirmationNumber?: string
}

export const VEHICLE_TYPES = [
  "Sedan",
  "Coupe",
  "SUV",
  "Truck",
  "Van",
  "Exotic/Luxury",
] as const

export const SUV_SUBTYPES = [
  { id: "2-row", label: "2 Row SUV" },
  { id: "3rd-row", label: "3rd Row SUV" },
] as const

export const TRUCK_SUBTYPES = [
  { id: "crew-cab", label: "Crew Cab Truck" },
  { id: "single-cab", label: "Single Cab Truck" },
] as const

export const SERVICE_TYPES = [
  { id: "interior", label: "Interior Detail", description: "Professional cleaning of your vehicle's interior" },
  { id: "exterior", label: "Exterior Wash", description: "Complete professional exterior wash" },
  { id: "full", label: "Full Detail", description: "Interior + Exterior complete treatment" },
] as const

// Vehicle type key for pricing lookup
export type PricingVehicleType = 
  | "Sedan" 
  | "Coupe" 
  | "2-row-suv" 
  | "3rd-row-suv" 
  | "crew-cab-truck" 
  | "single-cab-truck" 
  | "Van" 
  | "Exotic/Luxury"

// Full Detail Pricing: [Maintenance, Premium, VIP]
export const FULL_DETAIL_PRICES: Record<PricingVehicleType, [number, number, number]> = {
  "Sedan": [100, 150, 200],
  "Coupe": [80, 130, 180],
  "3rd-row-suv": [120, 170, 220],
  "2-row-suv": [100, 150, 200],
  "crew-cab-truck": [110, 160, 210],
  "single-cab-truck": [90, 140, 180],
  "Van": [120, 170, 220],
  "Exotic/Luxury": [120, 170, 220],
}

// Interior Only Pricing: [Maintenance, Premium, VIP]
export const INTERIOR_PRICES: Record<PricingVehicleType, [number, number, number]> = {
  "Sedan": [80, 120, 160],
  "Coupe": [60, 100, 140],
  "3rd-row-suv": [100, 140, 180],
  "2-row-suv": [80, 120, 160],
  "crew-cab-truck": [80, 120, 160],
  "single-cab-truck": [60, 100, 140],
  "Van": [100, 140, 180],
  "Exotic/Luxury": [100, 140, 180],
}

// Exterior Wash Pricing (single package - "Regular")
export const EXTERIOR_PRICES: Record<PricingVehicleType, number> = {
  "Sedan": 50,
  "Coupe": 40,
  "3rd-row-suv": 60,
  "2-row-suv": 50,
  "crew-cab-truck": 60,
  "single-cab-truck": 50,
  "Van": 60,
  "Exotic/Luxury": 60,
}

// Add-on Pricing (same for all three add-ons)
export const ADDON_PRICES: Record<PricingVehicleType, number> = {
  "Sedan": 30,
  "Coupe": 25,
  "3rd-row-suv": 35,
  "2-row-suv": 30,
  "crew-cab-truck": 35,
  "single-cab-truck": 30,
  "Van": 35,
  "Exotic/Luxury": 35,
}

// Weekday slots (Mon-Sat): 8:00 AM - 6:00 PM
export const WEEKDAY_TIME_SLOTS = [
  "8:00 AM",
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
] as const

// Sunday slots: 1:00 PM - 6:00 PM
export const SUNDAY_TIME_SLOTS = [
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
] as const

// Legacy export for backward compatibility
export const TIME_SLOTS = WEEKDAY_TIME_SLOTS

// Get time slots based on day of week
export function getTimeSlotsForDate(date: Date): readonly string[] {
  const dayOfWeek = date.getDay()
  return dayOfWeek === 0 ? SUNDAY_TIME_SLOTS : WEEKDAY_TIME_SLOTS
}

// Helper to get pricing vehicle type from vehicle info
export function getPricingVehicleType(vehicleType: string, subType: VehicleSubType): PricingVehicleType {
  if (vehicleType === "SUV") {
    return subType === "3rd-row" ? "3rd-row-suv" : "2-row-suv"
  }
  if (vehicleType === "Truck") {
    return subType === "crew-cab" ? "crew-cab-truck" : "single-cab-truck"
  }
  return vehicleType as PricingVehicleType
}

// Get display name for vehicle
export function getVehicleDisplayName(vehicleType: string, subType: VehicleSubType): string {
  if (vehicleType === "SUV") {
    return subType === "3rd-row" ? "3rd Row SUV" : "2 Row SUV"
  }
  if (vehicleType === "Truck") {
    return subType === "crew-cab" ? "Crew Cab Truck" : "Single Cab Truck"
  }
  return vehicleType
}

// Get package price based on service type and vehicle
export function getPackagePrice(
  serviceType: string,
  packageType: string,
  vehicleType: string,
  subType: VehicleSubType
): number {
  const pricingType = getPricingVehicleType(vehicleType, subType)
  
  if (serviceType === "exterior") {
    return EXTERIOR_PRICES[pricingType] || 0
  }
  
  const packageIndex = packageType === "maintenance" ? 0 : packageType === "premium" ? 1 : 2
  
  if (serviceType === "interior") {
    return INTERIOR_PRICES[pricingType]?.[packageIndex] || 0
  }
  
  if (serviceType === "full") {
    return FULL_DETAIL_PRICES[pricingType]?.[packageIndex] || 0
  }
  
  return 0
}

// Get add-on price for a vehicle
export function getAddonPrice(vehicleType: string, subType: VehicleSubType): number {
  const pricingType = getPricingVehicleType(vehicleType, subType)
  return ADDON_PRICES[pricingType] || 30
}

// Calculate total price
export function calculatePrice(
  serviceType: string,
  packageType: string,
  vehicleType: string,
  subType: VehicleSubType,
  addOns: { stainRemoval: boolean; petHair: boolean; sprayWax: boolean }
): number {
  let total = getPackagePrice(serviceType, packageType, vehicleType, subType)
  
  const addonPrice = getAddonPrice(vehicleType, subType)
  if (addOns.stainRemoval) total += addonPrice
  if (addOns.petHair) total += addonPrice
  if (addOns.sprayWax) total += addonPrice
  
  return total
}

// ===========================================
// SERVICE DURATION CALCULATIONS (in minutes)
// ===========================================

// Exterior duration (Regular package only)
// 1 hour: Sedan, Coupe, 2 Row SUV, Single Cab Truck, Exotic/Luxury
// 1 hour 15 mins: 3rd Row SUV, Van, Crew Cab Truck
export const EXTERIOR_DURATION: Record<PricingVehicleType, number> = {
  "Sedan": 60,
  "Coupe": 60,
  "2-row-suv": 60,
  "single-cab-truck": 60,
  "Exotic/Luxury": 60,
  "3rd-row-suv": 75,
  "Van": 75,
  "crew-cab-truck": 75,
}

// Interior duration: [Maintenance, Premium, VIP]
export const INTERIOR_DURATION: Record<PricingVehicleType, [number, number, number]> = {
  // Coupe, Single Cab: 45, 90, 120
  "Coupe": [45, 90, 120],
  "single-cab-truck": [45, 90, 120],
  // Sedan, Crew Cab, Exotic/Luxury, 2 Row SUV: 60, 105, 150
  "Sedan": [60, 105, 150],
  "crew-cab-truck": [60, 105, 150],
  "Exotic/Luxury": [60, 105, 150],
  "2-row-suv": [60, 105, 150],
  // 3rd Row SUV, Van: 75, 120, 180
  "3rd-row-suv": [75, 120, 180],
  "Van": [75, 120, 180],
}

// Get service duration in minutes
export function getServiceDuration(
  serviceType: string,
  packageType: string,
  vehicleType: string,
  subType: VehicleSubType
): number {
  const pricingType = getPricingVehicleType(vehicleType, subType)
  
  // Exterior only
  if (serviceType === "exterior") {
    return EXTERIOR_DURATION[pricingType] || 60
  }
  
  // Get package index: maintenance=0, premium=1, vip=2
  const packageIndex = packageType === "maintenance" ? 0 : packageType === "premium" ? 1 : 2
  
  // Interior only
  if (serviceType === "interior") {
    return INTERIOR_DURATION[pricingType]?.[packageIndex] || 60
  }
  
  // Full detail: Exterior + Interior + 15 mins buffer
  if (serviceType === "full") {
    const exteriorTime = EXTERIOR_DURATION[pricingType] || 60
    const interiorTime = INTERIOR_DURATION[pricingType]?.[packageIndex] || 60
    return exteriorTime + interiorTime + 15
  }
  
  return 60 // Default fallback
}
