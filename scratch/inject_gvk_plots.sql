-- ====================================================================
-- GVK Enclave Initial 10 Plots Seed & Layout Calibration
-- Run this SQL Script in the Supabase Dashboard SQL Editor (Superuser mode)
-- ====================================================================

-- 1. Ensure the GVK Enclave project exists and matches the old blueprint background layout & scale
INSERT INTO public.projects (id, slug, name, layout_image_url, plane_w, plane_h)
VALUES (
  '13d58832-b884-470f-9b22-9fa72fdb59bf', 
  'gvk-enclave', 
  'GVK Enclave', 
  '/blueprint_old.svg', 
  300, 
  139
)
ON CONFLICT (id) DO UPDATE 
SET 
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  layout_image_url = EXCLUDED.layout_image_url,
  plane_w = EXCLUDED.plane_w,
  plane_h = EXCLUDED.plane_h;

-- 2. Clear out any previous outdated plots under GVK Enclave
DELETE FROM public.plots 
WHERE project_id = '13d58832-b884-470f-9b22-9fa72fdb59bf';

-- 3. Insert the 10 manual coordinates with matching dimensions and original statuses/categories
INSERT INTO public.plots (project_id, plot_number, coordinates, status, category, area_sqm, area_sqft, edge_dimensions_json)
VALUES
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '01', 
    '[0.31559, 0.31959, 0.32578, 0.31963, 0.32584, 0.33457, 0.31562, 0.33461]', 
    'sold', 
    'commercial', 
    105.09, 
    1131.19, 
    '{"left": 9.05, "top": 11.30, "right": 9.55, "bottom": 11.30}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '02', 
    '[0.31563, 0.33465, 0.32586, 0.33465, 0.32586, 0.34478, 0.31572, 0.34475]', 
    'available', 
    'commercial', 
    101.70, 
    1094.70, 
    '{"left": 9.00, "top": 11.30, "right": 9.00, "bottom": 11.30}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '03', 
    '[0.31572, 0.34478, 0.32584, 0.34483, 0.32585, 0.35486, 0.31573, 0.35483]', 
    'available', 
    'commercial', 
    101.70, 
    1094.70, 
    '{"left": 9.00, "top": 11.30, "right": 9.00, "bottom": 11.30}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '04', 
    '[0.31573, 0.3549, 0.32582, 0.35491, 0.32586, 0.36499, 0.31575, 0.36493]', 
    'available', 
    'commercial', 
    120.31, 
    1295.02, 
    '{"left": 11.30, "top": 11.30, "right": 9.90, "bottom": 11.40}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '05', 
    '[0.31575, 0.36496, 0.32585, 0.36502, 0.32583, 0.37511, 0.31569, 0.37514]', 
    'available', 
    'commercial', 
    229.17, 
    2466.79, 
    '{"left": 10.90, "top": 21.30, "right": 10.90, "bottom": 20.75}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '06', 
    '[0.31567, 0.37517, 0.32583, 0.37511, 0.32576, 0.38527, 0.31575, 0.38525]', 
    'sold', 
    'commercial', 
    114.38, 
    1231.19, 
    '{"left": 9.00, "top": 7.90, "right": 15.00, "bottom": 7.35}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '07', 
    '[0.31575, 0.38531, 0.32575, 0.38532, 0.3258, 0.39545, 0.3157, 0.39541]', 
    'available', 
    'commercial', 
    135.00, 
    1453.14, 
    '{"left": 15.00, "top": 9.00, "right": 15.00, "bottom": 9.00}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '08', 
    '[0.31569, 0.39544, 0.32579, 0.39551, 0.32578, 0.40554, 0.31566, 0.40557]', 
    'available', 
    'commercial', 
    135.00, 
    1453.14, 
    '{"left": 15.00, "top": 9.00, "right": 15.00, "bottom": 9.00}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '09', 
    '[0.31566, 0.40562, 0.32577, 0.40558, 0.32582, 0.41571, 0.31561, 0.41581]', 
    'sold', 
    'commercial', 
    135.00, 
    1453.14, 
    '{"left": 15.00, "top": 9.00, "right": 15.00, "bottom": 9.00}'
  ),
  (
    '13d58832-b884-470f-9b22-9fa72fdb59bf', 
    '010', 
    '[0.32577, 0.41581, 0.31559, 0.41583, 0.31561, 0.42592, 0.3258, 0.42585]', 
    'sold', 
    'commercial', 
    135.00, 
    1453.14, 
    '{"left": 15.00, "top": 9.00, "right": 15.00, "bottom": 9.00}'
  );

-- 4. Verify count in active table
SELECT COUNT(*) FROM public.plots WHERE project_id = '13d58832-b884-470f-9b22-9fa72fdb59bf';
