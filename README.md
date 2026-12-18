# Aura Styles — Fashion • Grace • Elegance

Boutique clothing storefront built with React, Vite, Tailwind CSS, and Supabase.

- **Location:** Mendipathar, North Garo Hills, Meghalaya
- **WhatsApp:** `8731824234`
- **Instagram:** `@AURASTYLES.OFFICIAL`

## Connecting Your New Supabase Project

1. Copy `.env.example` to `.env` in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```
2. Open your **Supabase Dashboard -> SQL Editor**, paste the contents of `setup.sql`, and run it to create the `profiles`, `products`, `orders`, and `order_items` tables plus curated Aura Styles seed garments.
3. (Optional) To make a registered account an admin, run in SQL Editor:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
4. Start the development server:
   ```bash
   npm install
   npm run dev
   ```
