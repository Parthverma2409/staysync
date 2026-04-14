-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Custom Types ─────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM (
  'guest', 'front_desk', 'housekeeping', 'maintenance', 'manager', 'super_admin'
);

CREATE TYPE room_status AS ENUM (
  'vacant_clean', 'vacant_dirty', 'occupied', 'out_of_order', 'maintenance'
);

CREATE TYPE room_type AS ENUM ('standard', 'deluxe', 'suite', 'presidential');

CREATE TYPE booking_status AS ENUM (
  'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'
);

CREATE TYPE service_request_status AS ENUM (
  'pending', 'acknowledged', 'in_progress', 'completed', 'cancelled'
);

CREATE TYPE service_request_priority AS ENUM ('low', 'normal', 'high', 'urgent');

CREATE TYPE order_status AS ENUM (
  'placed', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'
);

CREATE TYPE housekeeping_task_type AS ENUM (
  'daily_service', 'checkout_clean', 'turndown', 'deep_clean', 'maintenance_prep'
);

CREATE TYPE housekeeping_task_status AS ENUM (
  'pending', 'in_progress', 'completed', 'skipped'
);

CREATE TYPE sos_tier AS ENUM ('1', '2', '3');
CREATE TYPE sos_status AS ENUM ('active', 'acknowledged', 'resolved', 'false_alarm');

CREATE TYPE invoice_status AS ENUM ('open', 'paid', 'refunded', 'void');

CREATE TYPE amenity_booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');

CREATE TYPE review_sentiment AS ENUM ('positive', 'neutral', 'negative');

CREATE TYPE message_sender AS ENUM ('guest', 'staff', 'ai');

-- ─── Hotels ───────────────────────────────────────────────────────────────────
CREATE TABLE hotels (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  address     TEXT,
  city        TEXT,
  country     TEXT DEFAULT 'US',
  timezone    TEXT DEFAULT 'America/New_York',
  settings    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Rooms ────────────────────────────────────────────────────────────────────
CREATE TABLE rooms (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id              UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  number                TEXT NOT NULL,
  floor                 INTEGER NOT NULL DEFAULT 1,
  type                  room_type NOT NULL DEFAULT 'standard',
  status                room_status NOT NULL DEFAULT 'vacant_clean',
  capacity              INTEGER NOT NULL DEFAULT 2,
  base_price_per_night  NUMERIC(10,2) NOT NULL DEFAULT 0,
  amenities             TEXT[] DEFAULT '{}',
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(hotel_id, number)
);

-- ─── Guests ───────────────────────────────────────────────────────────────────
CREATE TABLE guests (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hotel_id       UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  full_name      TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT,
  id_type        TEXT,
  id_number      TEXT,
  id_verified    BOOLEAN DEFAULT FALSE,
  loyalty_points INTEGER DEFAULT 0,
  preferences    JSONB DEFAULT '{}',
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, hotel_id)
);

-- ─── Staff ────────────────────────────────────────────────────────────────────
CREATE TABLE staff (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hotel_id     UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  full_name    TEXT NOT NULL,
  role         user_role NOT NULL,
  department   TEXT,
  phone        TEXT,
  is_on_duty   BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, hotel_id)
);

-- ─── Bookings ─────────────────────────────────────────────────────────────────
CREATE TABLE bookings (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id              UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  guest_id              UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  room_id               UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  booking_reference     TEXT NOT NULL UNIQUE,
  status                booking_status NOT NULL DEFAULT 'confirmed',
  check_in_date         DATE NOT NULL,
  check_out_date        DATE NOT NULL,
  adults                INTEGER NOT NULL DEFAULT 1,
  children              INTEGER NOT NULL DEFAULT 0,
  special_requests      TEXT,
  digital_key_token     TEXT,
  digital_key_expires_at TIMESTAMPTZ,
  actual_check_in       TIMESTAMPTZ,
  actual_check_out      TIMESTAMPTZ,
  total_amount          NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_dates CHECK (check_out_date > check_in_date)
);

-- ─── Service Requests ─────────────────────────────────────────────────────────
CREATE TABLE service_requests (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id     UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id   UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  guest_id     UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  assigned_to  UUID REFERENCES staff(id) ON DELETE SET NULL,
  category     TEXT NOT NULL,
  description  TEXT NOT NULL,
  status       service_request_status NOT NULL DEFAULT 'pending',
  priority     service_request_priority NOT NULL DEFAULT 'normal',
  photos       TEXT[] DEFAULT '{}',
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ─── Menu Items ───────────────────────────────────────────────────────────────
CREATE TABLE menu_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id          UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  description       TEXT,
  category          TEXT NOT NULL,
  price             NUMERIC(10,2) NOT NULL,
  image_url         TEXT,
  is_available      BOOLEAN DEFAULT TRUE,
  dietary_tags      TEXT[] DEFAULT '{}',
  prep_time_minutes INTEGER DEFAULT 20,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Orders ───────────────────────────────────────────────────────────────────
CREATE TABLE orders (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id       UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id     UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  guest_id       UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  items          JSONB NOT NULL DEFAULT '[]',
  status         order_status NOT NULL DEFAULT 'placed',
  delivery_notes TEXT,
  estimated_at   TIMESTAMPTZ,
  total_amount   NUMERIC(10,2) NOT NULL DEFAULT 0,
  rating         SMALLINT CHECK (rating BETWEEN 1 AND 5),
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Housekeeping Tasks ───────────────────────────────────────────────────────
CREATE TABLE housekeeping_tasks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id     UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  room_id      UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  booking_id   UUID REFERENCES bookings(id) ON DELETE SET NULL,
  assigned_to  UUID REFERENCES staff(id) ON DELETE SET NULL,
  type         housekeeping_task_type NOT NULL,
  status       housekeeping_task_status NOT NULL DEFAULT 'pending',
  priority     INTEGER NOT NULL DEFAULT 5,
  notes        TEXT,
  dnd_override BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ─── SOS Alerts ───────────────────────────────────────────────────────────────
CREATE TABLE sos_alerts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id          UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id        UUID REFERENCES bookings(id) ON DELETE SET NULL,
  triggered_by      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  acknowledged_by   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tier              SMALLINT NOT NULL CHECK (tier IN (1, 2, 3)),
  status            sos_status NOT NULL DEFAULT 'active',
  location          TEXT,
  latitude          NUMERIC(9,6),
  longitude         NUMERIC(9,6),
  notes             TEXT,
  resolution_notes  TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  acknowledged_at   TIMESTAMPTZ,
  resolved_at       TIMESTAMPTZ
);

-- ─── Invoices ─────────────────────────────────────────────────────────────────
CREATE TABLE invoices (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id                 UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id               UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE UNIQUE,
  guest_id                 UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  line_items               JSONB NOT NULL DEFAULT '[]',
  subtotal                 NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_amount               NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount             NUMERIC(10,2) NOT NULL DEFAULT 0,
  status                   invoice_status NOT NULL DEFAULT 'open',
  stripe_payment_intent_id TEXT,
  pdf_url                  TEXT,
  paid_at                  TIMESTAMPTZ,
  created_at               TIMESTAMPTZ DEFAULT NOW(),
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Reviews ──────────────────────────────────────────────────────────────────
CREATE TABLE reviews (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id           UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id         UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE UNIQUE,
  guest_id           UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  overall_rating     SMALLINT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  cleanliness_rating SMALLINT CHECK (cleanliness_rating BETWEEN 1 AND 5),
  service_rating     SMALLINT CHECK (service_rating BETWEEN 1 AND 5),
  food_rating        SMALLINT CHECK (food_rating BETWEEN 1 AND 5),
  comment            TEXT,
  sentiment          review_sentiment,
  ai_summary         TEXT,
  key_themes         TEXT[] DEFAULT '{}',
  created_at         TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Amenity Bookings ─────────────────────────────────────────────────────────
CREATE TABLE amenity_bookings (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id         UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id       UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  guest_id         UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  amenity_name     TEXT NOT NULL,
  scheduled_at     TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status           amenity_booking_status NOT NULL DEFAULT 'pending',
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Chat Messages ────────────────────────────────────────────────────────────
CREATE TABLE chat_messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id   UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_type message_sender NOT NULL,
  content    TEXT NOT NULL,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Updated At Trigger ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER rooms_updated_at BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER service_requests_updated_at BEFORE UPDATE ON service_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER housekeeping_tasks_updated_at BEFORE UPDATE ON housekeeping_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at();
