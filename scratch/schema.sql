-- Create projects table
CREATE TABLE public.projects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  layout_image_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create plots table
CREATE TABLE public.plots (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  plot_number text NOT NULL,
  coordinates jsonb NOT NULL,
  status text DEFAULT 'available',
  price numeric,
  area_sqft numeric,
  area_sqm numeric,
  edge_dimensions_json jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(project_id, plot_number)
);

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;

-- Create policies (for now, allow all reads if this is public facing)
CREATE POLICY "Public profiles are viewable by everyone."
  ON public.projects FOR SELECT
  USING ( true );

CREATE POLICY "Public plots are viewable by everyone."
  ON public.plots FOR SELECT
  USING ( true );

-- (Optional) If you want an API user to be able to upsert during injection
-- You can add policies for INSERT/UPDATE for service roles or authenticated admins.
