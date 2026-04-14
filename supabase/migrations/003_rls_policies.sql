-- ─── Row Level Security ────────────────────────────────────────────────────────
-- All tables use RLS. Guests see only their own data. Staff see hotel-scoped data.
-- Role determined from auth.jwt() ->> 'role' (set during user creation).

-- Helper: get current user's hotel_id
CREATE OR REPLACE FUNCTION auth_hotel_id()
RETURNS UUID AS $$
  SELECT (auth.jwt() ->> 'hotel_id')::UUID;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: get current user's role
CREATE OR REPLACE FUNCTION auth_role()
RETURNS TEXT AS $$
  SELECT auth.jwt() ->> 'role';
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: is current user a staff member?
CREATE OR REPLACE FUNCTION is_staff()
RETURNS BOOLEAN AS $$
  SELECT auth_role() IN ('front_desk','housekeeping','maintenance','manager','super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: is current user a manager or above?
CREATE OR REPLACE FUNCTION is_manager()
RETURNS BOOLEAN AS $$
  SELECT auth_role() IN ('manager','super_admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ─── Hotels ───────────────────────────────────────────────────────────────────
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view their hotel" ON hotels
  FOR SELECT USING (id = auth_hotel_id());

CREATE POLICY "Super admin can manage hotels" ON hotels
  FOR ALL USING (auth_role() = 'super_admin');

-- ─── Rooms ────────────────────────────────────────────────────────────────────
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone in hotel can view rooms" ON rooms
  FOR SELECT USING (hotel_id = auth_hotel_id());

CREATE POLICY "Staff can update room status" ON rooms
  FOR UPDATE USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Managers can manage rooms" ON rooms
  FOR ALL USING (hotel_id = auth_hotel_id() AND is_manager());

-- ─── Guests ───────────────────────────────────────────────────────────────────
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can view own profile" ON guests
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Guests can update own profile" ON guests
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Staff can view all guests in hotel" ON guests
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

-- ─── Staff ────────────────────────────────────────────────────────────────────
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view own profile" ON staff
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Staff can update own duty status" ON staff
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Managers can view all staff" ON staff
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_manager());

CREATE POLICY "Managers can manage staff" ON staff
  FOR ALL USING (hotel_id = auth_hotel_id() AND is_manager());

-- ─── Bookings ─────────────────────────────────────────────────────────────────
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can view own bookings" ON bookings
  FOR SELECT USING (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Staff can view all bookings in hotel" ON bookings
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Front desk can update bookings" ON bookings
  FOR UPDATE USING (
    hotel_id = auth_hotel_id()
    AND auth_role() IN ('front_desk', 'manager', 'super_admin')
  );

-- ─── Service Requests ─────────────────────────────────────────────────────────
ALTER TABLE service_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can view and create own requests" ON service_requests
  FOR SELECT USING (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Guests can create requests" ON service_requests
  FOR INSERT WITH CHECK (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Staff can view all requests in hotel" ON service_requests
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Staff can update requests" ON service_requests
  FOR UPDATE USING (hotel_id = auth_hotel_id() AND is_staff());

-- ─── Menu Items ───────────────────────────────────────────────────────────────
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone in hotel can view available menu items" ON menu_items
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_available = TRUE);

CREATE POLICY "Managers can manage menu" ON menu_items
  FOR ALL USING (hotel_id = auth_hotel_id() AND is_manager());

-- ─── Orders ───────────────────────────────────────────────────────────────────
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can view and create own orders" ON orders
  FOR SELECT USING (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Guests can create orders" ON orders
  FOR INSERT WITH CHECK (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Staff can view all orders in hotel" ON orders
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Staff can update order status" ON orders
  FOR UPDATE USING (hotel_id = auth_hotel_id() AND is_staff());

-- ─── Housekeeping Tasks ───────────────────────────────────────────────────────
ALTER TABLE housekeeping_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Housekeeping staff can view assigned tasks" ON housekeeping_tasks
  FOR SELECT USING (
    hotel_id = auth_hotel_id()
    AND (
      assigned_to IN (SELECT id FROM staff WHERE user_id = auth.uid())
      OR is_manager()
    )
  );

CREATE POLICY "Housekeeping staff can update tasks" ON housekeeping_tasks
  FOR UPDATE USING (
    hotel_id = auth_hotel_id()
    AND auth_role() IN ('housekeeping', 'manager', 'super_admin')
  );

CREATE POLICY "Managers can manage housekeeping tasks" ON housekeeping_tasks
  FOR ALL USING (hotel_id = auth_hotel_id() AND is_manager());

-- ─── SOS Alerts ───────────────────────────────────────────────────────────────
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can create SOS alerts" ON sos_alerts
  FOR INSERT WITH CHECK (triggered_by = auth.uid());

CREATE POLICY "Guests can view own SOS alerts" ON sos_alerts
  FOR SELECT USING (triggered_by = auth.uid());

CREATE POLICY "Staff can view all SOS alerts in hotel" ON sos_alerts
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Staff can update SOS alerts" ON sos_alerts
  FOR UPDATE USING (hotel_id = auth_hotel_id() AND is_staff());

-- ─── Invoices ─────────────────────────────────────────────────────────────────
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can view own invoice" ON invoices
  FOR SELECT USING (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Staff can view all invoices in hotel" ON invoices
  FOR SELECT USING (hotel_id = auth_hotel_id() AND is_staff());

CREATE POLICY "Managers can manage invoices" ON invoices
  FOR ALL USING (hotel_id = auth_hotel_id() AND is_manager());

-- ─── Reviews ──────────────────────────────────────────────────────────────────
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can create own review" ON reviews
  FOR INSERT WITH CHECK (
    guest_id IN (SELECT id FROM guests WHERE user_id = auth.uid())
  );

CREATE POLICY "Everyone in hotel can read reviews" ON reviews
  FOR SELECT USING (hotel_id = auth_hotel_id());

-- ─── Chat Messages ────────────────────────────────────────────────────────────
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view chat messages" ON chat_messages
  FOR SELECT USING (
    hotel_id = auth_hotel_id()
    AND (
      sender_id = auth.uid()
      OR booking_id IN (
        SELECT id FROM bookings WHERE guest_id IN (
          SELECT id FROM guests WHERE user_id = auth.uid()
        )
      )
      OR is_staff()
    )
  );

CREATE POLICY "Users can send messages" ON chat_messages
  FOR INSERT WITH CHECK (
    hotel_id = auth_hotel_id()
    AND sender_id = auth.uid()
  );

-- ─── Realtime: Enable for live features ───────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE service_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE housekeeping_tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE sos_alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
