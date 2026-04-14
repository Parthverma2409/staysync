-- ─── Demo Data (development only — do not run in production) ─────────────────

-- Demo hotel
INSERT INTO hotels (id, name, slug, address, city, country, timezone)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'The Grand Heirloom',
  'grand-heirloom',
  '1 Palace Road',
  'New Delhi',
  'IN',
  'Asia/Kolkata'
) ON CONFLICT (slug) DO NOTHING;

-- Demo rooms (floors 1–4, rooms 101–424)
DO $$
DECLARE
  floor_num INTEGER;
  room_num  INTEGER;
  room_type room_type;
  statuses  room_status[] := ARRAY['vacant_clean','occupied','occupied','occupied','vacant_dirty','vacant_clean']::room_status[];
BEGIN
  FOR floor_num IN 1..4 LOOP
    FOR room_num IN 1..6 LOOP
      room_type := CASE room_num
        WHEN 1 THEN 'standard'::room_type
        WHEN 2 THEN 'standard'::room_type
        WHEN 3 THEN 'deluxe'::room_type
        WHEN 4 THEN 'deluxe'::room_type
        WHEN 5 THEN 'suite'::room_type
        ELSE 'presidential'::room_type
      END;
      INSERT INTO rooms (hotel_id, number, floor, type, status, base_price_per_night)
      VALUES (
        '00000000-0000-0000-0000-000000000001',
        (floor_num * 100 + room_num)::TEXT,
        floor_num,
        room_type,
        statuses[room_num],
        CASE room_type
          WHEN 'standard' THEN 150
          WHEN 'deluxe' THEN 250
          WHEN 'suite' THEN 500
          ELSE 1200
        END
      ) ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END;
$$;

-- Demo menu items
INSERT INTO menu_items (hotel_id, name, category, price, prep_time_minutes, dietary_tags) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Continental Breakfast', 'breakfast', 18.00, 15, ARRAY['vegetarian']),
  ('00000000-0000-0000-0000-000000000001', 'Full English', 'breakfast', 24.00, 20, ARRAY[]::TEXT[]),
  ('00000000-0000-0000-0000-000000000001', 'Club Sandwich', 'lunch', 22.00, 15, ARRAY[]::TEXT[]),
  ('00000000-0000-0000-0000-000000000001', 'Caesar Salad', 'lunch', 18.00, 10, ARRAY['vegetarian']),
  ('00000000-0000-0000-0000-000000000001', 'Grilled Salmon', 'dinner', 38.00, 30, ARRAY['gluten-free']),
  ('00000000-0000-0000-0000-000000000001', 'Butter Chicken', 'dinner', 32.00, 25, ARRAY['gluten-free']),
  ('00000000-0000-0000-0000-000000000001', 'Truffle Fries', 'snacks', 14.00, 10, ARRAY['vegetarian']),
  ('00000000-0000-0000-0000-000000000001', 'Mineral Water (500ml)', 'beverages', 4.00, 1, ARRAY['vegan']),
  ('00000000-0000-0000-0000-000000000001', 'Fresh Orange Juice', 'beverages', 8.00, 5, ARRAY['vegan']),
  ('00000000-0000-0000-0000-000000000001', 'Chocolate Fondant', 'desserts', 16.00, 20, ARRAY['vegetarian'])
ON CONFLICT DO NOTHING;
