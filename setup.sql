-- ============================================================================
-- AURA STYLES | Fashion • Grace • Elegance
-- Supabase Database Schema & Seed Data
-- Run this entire script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  role TEXT DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  stock INTEGER DEFAULT 0,
  sizes TEXT[] DEFAULT ARRAY['S', 'M', 'L', 'XL'],
  fabric TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add clothing-specific columns if upgrading an existing products table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='products' AND COLUMN_NAME='sizes') THEN
    ALTER TABLE products ADD COLUMN sizes TEXT[] DEFAULT ARRAY['S', 'M', 'L', 'XL'];
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='products' AND COLUMN_NAME='fabric') THEN
    ALTER TABLE products ADD COLUMN fabric TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='profiles' AND COLUMN_NAME='full_name') THEN
    ALTER TABLE profiles ADD COLUMN full_name TEXT;
  END IF;
END $$;

-- 3. Create Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total NUMERIC NOT NULL,
  status TEXT DEFAULT 'pending',
  shipping_address TEXT,
  payment_method TEXT,
  transaction_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='orders' AND COLUMN_NAME='shipping_address') THEN
    ALTER TABLE orders ADD COLUMN shipping_address TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='orders' AND COLUMN_NAME='payment_method') THEN
    ALTER TABLE orders ADD COLUMN payment_method TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='orders' AND COLUMN_NAME='transaction_id') THEN
    ALTER TABLE orders ADD COLUMN transaction_id TEXT;
  END IF;
END $$;

-- 4. Create Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  price NUMERIC NOT NULL,
  size TEXT DEFAULT 'M'
);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='order_items' AND COLUMN_NAME='size') THEN
    ALTER TABLE order_items ADD COLUMN size TEXT DEFAULT 'M';
  END IF;
END $$;

-- 5. Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 6. Policies for Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (
  auth.uid() = id OR
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

DROP POLICY IF EXISTS "Admins can delete profiles" ON profiles;
CREATE POLICY "Admins can delete profiles" ON profiles FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- 7. Policies for Products
DROP POLICY IF EXISTS "Allow public read access" ON products;
CREATE POLICY "Allow public read access" ON products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow admin to insert products" ON products;
CREATE POLICY "Allow admin to insert products" ON products FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Allow admin to update products" ON products;
CREATE POLICY "Allow admin to update products" ON products FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Allow admin to delete products" ON products;
CREATE POLICY "Allow admin to delete products" ON products FOR DELETE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- 8. Policies for Orders
DROP POLICY IF EXISTS "Allow users to see their own orders" ON orders;
CREATE POLICY "Allow users to see their own orders" ON orders FOR SELECT USING (
  auth.uid() = user_id OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Allow users to insert their own orders" ON orders;
CREATE POLICY "Allow users to insert their own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow admin to update orders" ON orders;
CREATE POLICY "Allow admin to update orders" ON orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 9. Policies for Order Items
DROP POLICY IF EXISTS "Allow users to see their own order items" ON order_items;
CREATE POLICY "Allow users to see their own order items" ON order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
  ) OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Allow users to insert their own order items" ON order_items;
CREATE POLICY "Allow users to insert their own order items" ON order_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
  )
);

-- 10. Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'full_name', ''), 'client')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 10b. Admin Notifications Table & Trigger for New Orders
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New Order Placed',
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view notifications" ON admin_notifications;
CREATE POLICY "Admins can view notifications" ON admin_notifications FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Admins can update notifications" ON admin_notifications;
CREATE POLICY "Admins can update notifications" ON admin_notifications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Admins can delete notifications" ON admin_notifications;
CREATE POLICY "Admins can delete notifications" ON admin_notifications FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

CREATE OR REPLACE FUNCTION public.handle_new_order_notification()
RETURNS TRIGGER AS $$
DECLARE
  customer_email TEXT;
BEGIN
  SELECT email INTO customer_email FROM public.profiles WHERE id = NEW.user_id;

  INSERT INTO public.admin_notifications (order_id, title, message)
  VALUES (
    NEW.id,
    'New Order Placed',
    CONCAT(
      'New order of ₹', NEW.total,
      ' via ', COALESCE(NEW.payment_method, 'Checkout'),
      CASE WHEN customer_email IS NOT NULL THEN CONCAT(' by ', customer_email) ELSE '' END
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_order_created_notify_admin ON orders;
CREATE TRIGGER on_order_created_notify_admin
  AFTER INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_order_notification();

-- Enable Supabase Realtime for live admin notifications (safe if already enabled)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'admin_notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_notifications;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- 11. Curated Aura Styles Clothing Collection Seed Data
INSERT INTO products (name, description, price, category, image_url, stock, sizes, fabric)
VALUES
  (
    'Champagne Zari Silk Anarkali',
    'Floor-sweeping ivory and champagne-gold silk Anarkali adorned with delicate handcrafted zari embroidery, silk trousers, and sheer scalloped organza dupatta.',
    4899,
    'Ethnic',
    '/images/products/champagne-anarkali.jpg',
    18,
    ARRAY['XS', 'S', 'M', 'L', 'XL'],
    'Pure Chanderi Silk'
  ),
  (
    'Ivory Tailored Linen Co-ord',
    'Effortlessly structured ivory European linen single-breasted blazer paired with fluid pleated wide-leg trousers for refined everyday elegance.',
    3699,
    'Women',
    '/images/products/ivory-linen-coord.jpg',
    24,
    ARRAY['XS', 'S', 'M', 'L', 'XL'],
    '100% Breathable Linen'
  ),
  (
    'Golden Muga Heritage Saree',
    'Lustrous handwoven Muga-inspired golden silk saree finished with an heirloom antique gold zari border, crafted for weddings and timeless grace.',
    6499,
    'Ethnic',
    '/images/products/muga-silk-saree.jpg',
    12,
    ARRAY['Free Size'],
    'Assam Muga Blend Silk'
  ),
  (
    'Charcoal & Gold Nehru Jacket Set',
    'Tailored charcoal jacquard mandarin-collar Nehru jacket with antique metallic buttons layered over a crisp ivory silk kurta for festive sophistication.',
    4299,
    'Men',
    '/images/products/charcoal-nehru-jacket.jpg',
    15,
    ARRAY['S', 'M', 'L', 'XL', 'XXL'],
    'Jacquard Silk & Cotton'
  ),
  (
    'Oatmeal Atelier Linen Shirt',
    'Relaxed-fit sand and oatmeal long-sleeve shirt tailored from fine breathable European flax linen with tonal buttons and crisp collar finish.',
    2199,
    'Men',
    '/images/products/oatmeal-linen-shirt.jpg',
    32,
    ARRAY['S', 'M', 'L', 'XL', 'XXL'],
    'European Flax Linen'
  ),
  (
    'Aura Styles Signature Boutique Tote',
    'Our iconic crisp white woven boutique carryall embossed with the metallic gold Aura Styles winged-A crest. Spacious, durable, and timeless.',
    699,
    'Accessories',
    '/images/products/signature-tote.jpg',
    40,
    ARRAY['Free Size'],
    'Heavy Woven Canvas'
  )
ON CONFLICT DO NOTHING;
