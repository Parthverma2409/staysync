// ─── User Roles ────────────────────────────────────────────────────────────────
export type UserRole =
  | 'guest'
  | 'front_desk'
  | 'housekeeping'
  | 'maintenance'
  | 'manager'
  | 'super_admin'

// ─── Room ──────────────────────────────────────────────────────────────────────
export type RoomStatus =
  | 'vacant_clean'
  | 'vacant_dirty'
  | 'occupied'
  | 'out_of_order'
  | 'maintenance'

export type RoomType = 'standard' | 'deluxe' | 'suite' | 'presidential'

export interface Room {
  id: string
  hotel_id: string
  number: string
  floor: number
  type: RoomType
  status: RoomStatus
  capacity: number
  base_price_per_night: number
  amenities: string[]
  created_at: string
  updated_at: string
}

// ─── Guest ─────────────────────────────────────────────────────────────────────
export interface GuestPreferences {
  pillow_type?: 'soft' | 'firm' | 'memory_foam'
  temperature?: number
  floor_preference?: 'low' | 'mid' | 'high'
  dietary?: string[]
  extra_notes?: string
}

export interface Guest {
  id: string
  user_id: string
  hotel_id: string
  full_name: string
  phone: string
  email?: string
  id_type?: string
  id_number?: string
  id_verified: boolean
  loyalty_points: number
  preferences: GuestPreferences
  created_at: string
}

// ─── Staff ─────────────────────────────────────────────────────────────────────
export interface Staff {
  id: string
  user_id: string
  hotel_id: string
  full_name: string
  role: Exclude<UserRole, 'guest'>
  department?: string
  phone?: string
  is_on_duty: boolean
  created_at: string
}

// ─── Booking ──────────────────────────────────────────────────────────────────
export type BookingStatus = 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show'

export interface Booking {
  id: string
  hotel_id: string
  guest_id: string
  room_id: string
  booking_reference: string
  status: BookingStatus
  check_in_date: string
  check_out_date: string
  adults: number
  children: number
  special_requests?: string
  digital_key_token?: string
  digital_key_expires_at?: string
  actual_check_in?: string
  actual_check_out?: string
  total_amount: number
  created_at: string
  updated_at: string
}

// ─── Service Request ──────────────────────────────────────────────────────────
export type ServiceRequestStatus = 'pending' | 'acknowledged' | 'in_progress' | 'completed' | 'cancelled'
export type ServiceRequestPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface ServiceRequest {
  id: string
  hotel_id: string
  booking_id: string
  guest_id: string
  assigned_to?: string
  category: string
  description: string
  status: ServiceRequestStatus
  priority: ServiceRequestPriority
  photos?: string[]
  notes?: string
  created_at: string
  updated_at: string
  completed_at?: string
}

// ─── Orders (F&B) ─────────────────────────────────────────────────────────────
export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled'

export interface OrderItem {
  menu_item_id: string
  name: string
  quantity: number
  unit_price: number
  notes?: string
}

export interface Order {
  id: string
  hotel_id: string
  booking_id: string
  guest_id: string
  items: OrderItem[]
  status: OrderStatus
  delivery_notes?: string
  estimated_at?: string
  total_amount: number
  rating?: number
  created_at: string
  updated_at: string
}

// ─── Housekeeping ─────────────────────────────────────────────────────────────
export type HousekeepingTaskType = 'daily_service' | 'checkout_clean' | 'turndown' | 'deep_clean' | 'maintenance_prep'
export type HousekeepingTaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

export interface HousekeepingTask {
  id: string
  hotel_id: string
  room_id: string
  booking_id?: string
  assigned_to?: string
  type: HousekeepingTaskType
  status: HousekeepingTaskStatus
  priority: number
  notes?: string
  dnd_override: boolean
  created_at: string
  updated_at: string
  completed_at?: string
}

// ─── SOS Alerts ───────────────────────────────────────────────────────────────
export type SOSTier = 1 | 2 | 3
export type SOSStatus = 'active' | 'acknowledged' | 'resolved' | 'false_alarm'

export interface SOSAlert {
  id: string
  hotel_id: string
  booking_id?: string
  triggered_by: string
  acknowledged_by?: string
  tier: SOSTier
  status: SOSStatus
  location?: string
  latitude?: number
  longitude?: number
  notes?: string
  resolution_notes?: string
  created_at: string
  acknowledged_at?: string
  resolved_at?: string
}

// ─── Invoice ──────────────────────────────────────────────────────────────────
export type InvoiceStatus = 'open' | 'paid' | 'refunded' | 'void'

export interface InvoiceLineItem {
  description: string
  quantity: number
  unit_price: number
  total: number
  date: string
}

export interface Invoice {
  id: string
  hotel_id: string
  booking_id: string
  guest_id: string
  line_items: InvoiceLineItem[]
  subtotal: number
  tax_amount: number
  total_amount: number
  status: InvoiceStatus
  stripe_payment_intent_id?: string
  pdf_url?: string
  paid_at?: string
  created_at: string
  updated_at: string
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
export type MenuItemCategory = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'beverages' | 'desserts'

export interface MenuItem {
  id: string
  hotel_id: string
  name: string
  description?: string
  category: MenuItemCategory
  price: number
  image_url?: string
  is_available: boolean
  dietary_tags?: string[]
  prep_time_minutes?: number
  created_at: string
}

// ─── Review ───────────────────────────────────────────────────────────────────
export type ReviewSentiment = 'positive' | 'neutral' | 'negative'

export interface Review {
  id: string
  hotel_id: string
  booking_id: string
  guest_id: string
  overall_rating: number
  cleanliness_rating?: number
  service_rating?: number
  food_rating?: number
  comment?: string
  sentiment?: ReviewSentiment
  ai_summary?: string
  key_themes?: string[]
  created_at: string
}

// ─── Amenity ──────────────────────────────────────────────────────────────────
export type AmenityBookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface AmenityBooking {
  id: string
  hotel_id: string
  booking_id: string
  guest_id: string
  amenity_name: string
  scheduled_at: string
  duration_minutes?: number
  status: AmenityBookingStatus
  notes?: string
  created_at: string
}

// ─── Chat Message ─────────────────────────────────────────────────────────────
export type MessageSender = 'guest' | 'staff' | 'ai'

export interface ChatMessage {
  id: string
  hotel_id: string
  booking_id: string
  sender_id: string
  sender_type: MessageSender
  content: string
  is_read: boolean
  created_at: string
}

// ─── API Response Wrappers ────────────────────────────────────────────────────
export interface ApiSuccess<T> {
  data: T
  message?: string
}

export interface ApiError {
  error: string
  code?: string
  details?: unknown
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError
