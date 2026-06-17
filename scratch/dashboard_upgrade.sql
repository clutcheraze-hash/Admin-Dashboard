-- 1. Add theme configuration column to projects
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS theme_config jsonb DEFAULT '{}'::jsonb;

-- 2. Add CRM and Financial columns directly to plots table
ALTER TABLE public.plots
ADD COLUMN IF NOT EXISTS category text DEFAULT 'residential',
ADD COLUMN IF NOT EXISTS buyer_name text,
ADD COLUMN IF NOT EXISTS buyer_phone text,
ADD COLUMN IF NOT EXISTS buyer_email text,
ADD COLUMN IF NOT EXISTS buyer_address text,
ADD COLUMN IF NOT EXISTS total_amount numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS advance_paid numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS registration_paid numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS installments_paid numeric DEFAULT 0;

-- (The 'balance_amount' will be calculated dynamically on the frontend 
-- as: total_amount - (advance_paid + registration_paid + installments_paid) 
-- to prevent data desync)
