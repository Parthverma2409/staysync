-- ─── Performance Indexes ──────────────────────────────────────────────────────

-- Bookings
CREATE INDEX idx_bookings_hotel_id ON bookings(hotel_id);
CREATE INDEX idx_bookings_guest_id ON bookings(guest_id);
CREATE INDEX idx_bookings_room_id ON bookings(room_id);
CREATE INDEX idx_bookings_check_in_date ON bookings(check_in_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);

-- Service Requests
CREATE INDEX idx_service_requests_hotel_id ON service_requests(hotel_id);
CREATE INDEX idx_service_requests_booking_id ON service_requests(booking_id);
CREATE INDEX idx_service_requests_status ON service_requests(status);
CREATE INDEX idx_service_requests_assigned_to ON service_requests(assigned_to);
CREATE INDEX idx_service_requests_category ON service_requests(category);
CREATE INDEX idx_service_requests_created_at ON service_requests(created_at DESC);

-- Orders
CREATE INDEX idx_orders_hotel_id ON orders(hotel_id);
CREATE INDEX idx_orders_booking_id ON orders(booking_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Housekeeping Tasks
CREATE INDEX idx_housekeeping_tasks_hotel_id ON housekeeping_tasks(hotel_id);
CREATE INDEX idx_housekeeping_tasks_room_id ON housekeeping_tasks(room_id);
CREATE INDEX idx_housekeeping_tasks_assigned_to ON housekeeping_tasks(assigned_to);
CREATE INDEX idx_housekeeping_tasks_status ON housekeeping_tasks(status);

-- SOS Alerts
CREATE INDEX idx_sos_alerts_hotel_id ON sos_alerts(hotel_id);
CREATE INDEX idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX idx_sos_alerts_tier ON sos_alerts(tier);
CREATE INDEX idx_sos_alerts_created_at ON sos_alerts(created_at DESC);

-- Chat Messages
CREATE INDEX idx_chat_messages_booking_id ON chat_messages(booking_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);

-- Rooms
CREATE INDEX idx_rooms_hotel_id ON rooms(hotel_id);
CREATE INDEX idx_rooms_status ON rooms(status);

-- Menu Items
CREATE INDEX idx_menu_items_hotel_id ON menu_items(hotel_id);
CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
