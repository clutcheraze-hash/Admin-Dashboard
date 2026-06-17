-- ==========================================================
-- 1. Create Profiles Table & Triggers
-- ==========================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  role text default 'client_admin',
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger to automatically create a profile for new users
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, role, email)
  VALUES (new.id, 'client_admin', new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Upgrade any existing accounts (like yours) to Super Admin automatically
INSERT INTO public.profiles (id, role)
SELECT id, 'super_admin' FROM auth.users
ON CONFLICT (id) DO UPDATE SET role = 'super_admin';


-- ==========================================================
-- 2. Modify Projects Table
-- ==========================================================

ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS owner_id uuid references auth.users on delete set null;


-- ==========================================================
-- 3. Apply Row Level Security (RLS) to Core Tables
-- ==========================================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Note: SELECT must remain public for projects & plots so the public 3D viewer doesn't break!
-- We will enforce UI-level filtering in the dashboard for Client Admins.

-- PROJECTS POLICIES
DROP POLICY IF EXISTS "Public select projects" ON public.projects;
CREATE POLICY "Public select projects" ON public.projects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admins do all on projects" ON public.projects;
CREATE POLICY "Super admins do all on projects" ON public.projects FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);

DROP POLICY IF EXISTS "Clients update own projects" ON public.projects;
CREATE POLICY "Clients update own projects" ON public.projects FOR UPDATE USING (
  owner_id = auth.uid()
);

-- PLOTS POLICIES
DROP POLICY IF EXISTS "Public select plots" ON public.plots;
CREATE POLICY "Public select plots" ON public.plots FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admins do all on plots" ON public.plots;
CREATE POLICY "Super admins do all on plots" ON public.plots FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);

DROP POLICY IF EXISTS "Clients update own plots" ON public.plots;
CREATE POLICY "Clients update own plots" ON public.plots FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.projects WHERE public.projects.id = public.plots.project_id AND public.projects.owner_id = auth.uid()
  )
);

-- LEADS POLICIES (Private, not public)
DROP POLICY IF EXISTS "Super admins do all on leads" ON public.leads;
CREATE POLICY "Super admins do all on leads" ON public.leads FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin')
);

DROP POLICY IF EXISTS "Clients select own leads" ON public.leads;
CREATE POLICY "Clients select own leads" ON public.leads FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.projects WHERE public.projects.id = public.leads.project_id AND public.projects.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Clients update own leads" ON public.leads;
CREATE POLICY "Clients update own leads" ON public.leads FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.projects WHERE public.projects.id = public.leads.project_id AND public.projects.owner_id = auth.uid()
  )
);

-- Public can insert leads (when a customer submits a form)
DROP POLICY IF EXISTS "Public can insert leads" ON public.leads;
CREATE POLICY "Public can insert leads" ON public.leads FOR INSERT WITH CHECK (true);
