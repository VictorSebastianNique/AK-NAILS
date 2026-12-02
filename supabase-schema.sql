-- Esquema PostgreSQL (Supabase) para AK NAILS Boutique Studio
-- Incluye catálogo de precios actualizable, historial de clientas y reservas sincronizadas con Google Calendar

CREATE TABLE IF NOT EXISTS public.ak_pricing_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_key TEXT UNIQUE NOT NULL DEFAULT 'default_salon_matrix',
  currency_symbol TEXT NOT NULL DEFAULT 'S/',
  deposit_percentage NUMERIC(5,2) NOT NULL DEFAULT 30.00,
  matrix_json JSONB NOT NULL,
  blocked_slots JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ak_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  whatsapp TEXT UNIQUE NOT NULL,
  notes TEXT,
  total_visits INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ak_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  client_id UUID REFERENCES public.ak_clients(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_whatsapp TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL,
  total_price_pen NUMERIC(10,2) NOT NULL,
  deposit_amount_pen NUMERIC(10,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('yape', 'plin', 'salon')),
  operation_number TEXT,
  selection_json JSONB NOT NULL,
  quote_breakdown_json JSONB NOT NULL,
  reference_image_url TEXT,
  google_calendar_event_id TEXT,
  status TEXT NOT NULL DEFAULT 'confirmada' CHECK (status IN ('confirmada', 'en_atencion', 'cancelada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ak_bookings_date_status
  ON public.ak_bookings (appointment_date, status);
