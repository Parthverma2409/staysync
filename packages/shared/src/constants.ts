// ─── Role Permissions ─────────────────────────────────────────────────────────
export const ROLE_PERMISSIONS = {
  guest: ['read:own_booking', 'create:service_request', 'create:order', 'create:sos', 'read:menu'],
  front_desk: [
    'read:all_bookings',
    'update:booking_status',
    'manage:service_requests',
    'read:service_requests',
    'send:messages',
    'create:sos_response',
    'read:room_status',
  ],
  housekeeping: ['read:housekeeping_tasks', 'update:housekeeping_tasks', 'update:room_status'],
  maintenance: ['read:maintenance_requests', 'update:maintenance_requests', 'update:room_status'],
  manager: [
    'read:all',
    'write:all',
    'manage:staff',
    'view:analytics',
    'manage:menu',
    'approve:upgrades',
  ],
  super_admin: ['*'],
} as const

// ─── Room Status Labels ───────────────────────────────────────────────────────
export const ROOM_STATUS_LABELS = {
  vacant_clean: 'Vacant Clean',
  vacant_dirty: 'Vacant Dirty',
  occupied: 'Occupied',
  out_of_order: 'Out of Order',
  maintenance: 'Maintenance',
} as const

// ─── Booking Status Labels ────────────────────────────────────────────────────
export const BOOKING_STATUS_LABELS = {
  confirmed: 'Confirmed',
  checked_in: 'Checked In',
  checked_out: 'Checked Out',
  cancelled: 'Cancelled',
  no_show: 'No Show',
} as const

// ─── Service Request Categories ───────────────────────────────────────────────
export const SERVICE_REQUEST_CATEGORIES = [
  'housekeeping',
  'maintenance',
  'room_supplies',
  'food_beverage',
  'concierge',
  'transportation',
  'technical',
  'other',
] as const

// ─── SOS Tiers ────────────────────────────────────────────────────────────────
export const SOS_TIER_CONFIG = {
  1: {
    label: 'General Help',
    description: 'Standard service request escalated to SOS',
    holdDuration: 1000,
    notifyRoles: ['front_desk'] as const,
    color: '#7D5700',
  },
  2: {
    label: 'Urgent Help',
    description: 'Urgent situation requiring immediate staff response',
    holdDuration: 3000,
    notifyRoles: ['front_desk', 'manager'] as const,
    color: '#F59E0B',
  },
  3: {
    label: 'Emergency',
    description: 'Life-threatening emergency — contacts external services',
    holdDuration: 5000,
    notifyRoles: ['front_desk', 'manager', 'super_admin'] as const,
    color: '#DC2626',
  },
} as const

// ─── Loyalty Points ────────────────────────────────────────────────────────────
export const LOYALTY_POINTS = {
  per_night: 10,
  per_order: 1,
  per_service_request_fulfilled: 1,
  per_review: 5,
  checkout_bonus: 20,
} as const

// ─── Pagination ───────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

// ─── Digital Key ──────────────────────────────────────────────────────────────
export const DIGITAL_KEY_EXPIRY_HOURS = 24
export const DIGITAL_KEY_REFRESH_BUFFER_MINUTES = 30

// ─── Order ────────────────────────────────────────────────────────────────────
export const ORDER_ESTIMATED_PREP_MINUTES = 25

// ─── Checkout ────────────────────────────────────────────────────────────────
export const CHECKOUT_TIME = '11:00'
export const LATE_CHECKOUT_LIMIT = '14:00'
export const REVIEW_PROMPT_DELAY_HOURS = 2

// ─── i18n ─────────────────────────────────────────────────────────────────────
export const SUPPORTED_LOCALES = ['en', 'hi', 'ar', 'es'] as const
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: SupportedLocale = 'en'

// ─── Tax ─────────────────────────────────────────────────────────────────────
export const TAX_RATE = 0.12 // 12%
