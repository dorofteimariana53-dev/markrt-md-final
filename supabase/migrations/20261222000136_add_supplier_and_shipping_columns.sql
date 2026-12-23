ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS supplier_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS supplier_cost_usd numeric(12,2),
  ADD COLUMN IF NOT EXISTS discount_percent integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_new boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_top boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS rating numeric(2,1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reviews_count integer NOT NULL DEFAULT 0;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipping_country text NOT NULL DEFAULT 'Moldova',
  ADD COLUMN IF NOT EXISTS postal_code text,
  ADD COLUMN IF NOT EXISTS supplier_link text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tracking_code text NOT NULL DEFAULT '';

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS supplier_cost_usd numeric(12,2) NOT NULL DEFAULT 0;
