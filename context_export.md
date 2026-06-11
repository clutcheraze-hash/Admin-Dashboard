# Antigravity Context Export: Real Estate B2B SaaS

> [!IMPORTANT]
> **Instructions for the Antigravity IDE Agent:**
> Read this entire document carefully. It contains the exact context, architecture, and current progress of the project transferred from a previous Antigravity session. Use this to immediately resume work without asking the user to repeat themselves.

## 1. Project Vision
We are evolving this project from a single static website into a fully centralized, multi-tenant **B2B SaaS platform for Real Estate Visualization, CRM, and Financial Accounting**.

## 2. System Architecture
- **Frontend (The Face):** Next.js & React (Allows us to handle complex dashboards, routing, and lightning-fast SEO rendering).
- **3D Engine (The Heart):** Three.js & Leaflet (Our flawless, perfectly calibrated spatial engine).
- **Backend & Database (The Brain):** Supabase (PostgreSQL for strict financial data, Auth for secure logins, Storage for high-res images).

## 3. The Core Modules
Instead of hardcoding websites for every client, the viewer generates dynamically based on the URL.
- If a user visits `view.youragency.com/sri-lakshmi`, the Next.js app asks Supabase for Sri Lakshmi's 3D coordinates, colors, and gallery images, and renders them instantly.
- The UI/UX (Spacer aesthetics, Compass, 2D/3D toggle, smooth gallery) remains 100% identical, but the data is injected dynamically.

## 4. Current State & Immediate Progress
We have just finished engineering the **Master Layout Mapper Tool** (`public/mapper.html`). 
- This is a custom HTML5 Canvas tool built for the admin. 
- The admin exports a massive, high-resolution CAD Layout (SVG or JPG) and uploads it to the tool.
- The admin traces the corners of the plots to generate precise spatial polygons.
- The tool exports a clean, normalized JSON payload containing all the Plot IDs and their exact visual coordinates.

*(Note: We spent significant time perfectly tuning the rendering engine of `mapper.html` to handle massive 5MB+ SVG vector files without CPU lag by utilizing `requestAnimationFrame` debouncing and native CSS transforms).*

## 5. Next Immediate Steps (To Be Executed Next)
1. **Receive the JSON Payload:** The user is currently finishing tracing the plots in `mapper.html`. They will provide you with the generated JSON coordinate data.
2. **Supabase Integration:** You need to set up the Supabase PostgreSQL schema to handle this multi-tenant plot data (Plot ID, Coordinates, Status, Price, Client ID).
3. **Dynamic 3D Generation:** Wire up the Next.js frontend to fetch this JSON data from Supabase and feed it directly into the Three.js/Leaflet engine, so the plots render dynamically from the cloud database instead of a local file.
