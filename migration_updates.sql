-- 1. Add notes to leads
ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT;

-- 2. Add payment_history to plots
ALTER TABLE plots ADD COLUMN IF NOT EXISTS payment_history JSONB DEFAULT '[]'::jsonb;

-- 3. Add is_active to projects (for pausing)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 4. Add is_active to profiles (for pausing clients)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
