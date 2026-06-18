"use client";

import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";

export default function Home() {
  const isInitialized = useRef(false);
  const params = useParams();
  const slug = params?.slug || "sri-lakshmi";
  const [project, setProject] = useState(null);

  useEffect(() => {
    async function fetchProject() {
      let data = null;
      
      if (supabase) {
        const res = await supabase
          .from('projects')
          .select('*')
          .eq('slug', slug)
          .single();
        data = res.data;
      }
      
      if (data) {
        setProject(data);
      } else {
        // Dynamic multi-tenant fallback if supabase fails or is missing keys
        if (slug === 'gvk-enclave' || slug === 'gvk' || slug === 'vv-infra' || slug === 'vvinfra') {
          setProject({
            slug: 'gvk-enclave',
            name: 'GVK Enclave',
            description: 'GVK Enclave is a premium commercial and residential plotting community designed with precision and elegance.',
            location: 'Talur Road, Ballari',
            total_plots: 318
          });
        } else {
          setProject({
            slug: 'sri-lakshmi',
            name: 'Sri Lakshmi Anjaneya Gardens',
            description: '"Sri Lakshmi Anjaneya Gardens" is a premium gated plotting community designed with precision and elegance.',
            location: 'Talur Road, Ballari',
            total_plots: 110
          });
        }
      }
    }
    fetchProject();
  }, [slug]);

  useEffect(() => {
    // Only initialize the engine once the DOM is mounted
    if (!isInitialized.current) {
      isInitialized.current = true;
      
      // Load Leaflet CSS
      const leafletLink = document.createElement("link");
      leafletLink.rel = "stylesheet";
      leafletLink.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(leafletLink);

      // Load Leaflet JS
      const leafletScript = document.createElement("script");
      leafletScript.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      leafletScript.onload = () => {
        // Once Leaflet is loaded, we dynamically import the 3D Engine
        import("../../engineFinal.js").then((engine) => {
          console.log("3D Engine Initialized");
        }).catch((err) => {
          console.error("Error loading 3D Engine:", err);
        });
      };
      document.head.appendChild(leafletScript);
    }
  }, []);

  return (
    <>
      {/* Premium High-Fidelity Preloader */}
      <div id="preloader">
        <div className="loader-content">
          {slug === 'gvk-enclave' || slug === 'gvk' || slug === 'vv-infra' || slug === 'vvinfra' ? (
            <div className="loader-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#D4AF37', color: '#000', fontWeight: 'bold', width: '50px', height: '50px', borderRadius: '50%', margin: '0 auto 16px auto', fontSize: '20px' }}>
              GVK
            </div>
          ) : (
            <img src="/logo.png" alt="Logo" className="loader-logo" />
          )}
          <div className="loader-text">
            <span className="loader-brand-main">{project?.name ? project.name.split(' ').slice(0, 2).join(' ') : "LOADING"}</span>
            <span className="loader-brand-sub">{project?.name ? project.name.split(' ').slice(2).join(' ') : ""}</span>
          </div>
          <div className="loader-bar-container">
            <div id="loader-progress" className="loader-bar"></div>
          </div>
          <div className="loader-status">Precision Site Mapping...</div>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div id="canvas-container"></div>

      {/* Google Maps Container (hidden by default) */}
      <div id="map-container" className="hidden">
        <div id="leaflet-map" style={{ width: "100%", height: "100%", zIndex: 1 }}></div>
      </div>

      {/* Branding - Top Left */}
      <div id="branding">
        {slug === 'gvk-enclave' || slug === 'gvk' || slug === 'vv-infra' || slug === 'vvinfra' ? (
          <div id="brand-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#D4AF37', color: '#000', fontWeight: 'bold', width: '44px', height: '44px', borderRadius: '50%', fontSize: '16px' }}>
            GVK
          </div>
        ) : (
          <div id="brand-logo">
            <img src="/logo.png" alt="Premium Logo" />
          </div>
        )}
        <div id="brand-name">
          <span className="brand-main">{project?.name ? project.name.split(' ').slice(0, 2).join(' ') : "LOADING"}</span>
          <span className="brand-sub">{project?.name ? project.name.split(' ').slice(2).join(' ') : ""}</span>
        </div>
      </div>

      {/* Compass - Top Left below branding */}
      <div id="compass">
        <svg width="48" height="48" viewBox="0 0 100 100">
          <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          <line x1="5" y1="50" x2="95" y2="50" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(212, 175, 55, 0.9)" strokeWidth="2" />
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1.5" />
          <path d="M50 8 L58 35 L42 35 Z" fill="#FFDF73" />
          <path d="M50 8 L50 35 L58 35 Z" fill="#D4AF37" />
          <circle cx="50" cy="50" r="6" fill="none" stroke="#fff" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="2" fill="#D4AF37" />
        </svg>
      </div>

      {/* Plot Detail Popup (shown on plot click) */}
      <div id="plot-popup" className="hidden">
        <div id="popup-close">&times;</div>
        <div id="popup-plot-number" style={{ background: 'linear-gradient(135deg, #FFDF73, #D4AF37, #997A15)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '56px', fontWeight: 800, lineHeight: 1, marginBottom: '8px', letterSpacing: '-1px' }}></div>
        <div id="popup-dimensions" style={{ color: 'rgba(255,255,255,0.7)' }}></div>
        <div id="popup-area-sqm" style={{ color: '#fff', fontWeight: '500', marginTop: '4px' }}></div>
        <div id="popup-area-sqft" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}></div>
        <div id="popup-badge" className="hidden" style={{ background: 'rgba(212, 175, 55, 0.2)', color: '#D4AF37', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', marginTop: '8px', border: '1px solid rgba(212, 175, 55, 0.5)' }}>Unique Site</div>
        <button id="btn-inquire" className="action-btn hidden" style={{ marginTop: '16px', width: '100%', background: 'linear-gradient(135deg, #D4AF37, #997A15)', color: '#000', border: 'none', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', padding: '10px', borderRadius: '6px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)' }}>
          Inquire Now
        </button>
      </div>

      {/* Lead Capture Modal */}
      <div id="lead-modal" className="modal hidden">
        <div className="modal-overlay" style={{ backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.7)' }}></div>
        <div className="modal-content" style={{ maxWidth: '420px', padding: '40px', background: 'rgba(10, 10, 10, 0.95)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 0 20px rgba(212, 175, 55, 0.1) inset' }}>
          <button className="modal-close" id="lead-close" style={{ color: 'rgba(212, 175, 55, 0.7)', fontSize: '28px', top: '16px', right: '20px' }}>&times;</button>
          <h2 style={{ marginBottom: '8px', fontSize: '26px', background: 'linear-gradient(135deg, #FFDF73, #D4AF37, #997A15)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800 }}>Inquire About Site</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '15px', marginBottom: '28px', borderBottom: '1px solid rgba(212, 175, 55, 0.15)', paddingBottom: '16px' }}>
            Request details and pricing for Plot <span id="lead-plot-number" style={{ color: '#FFDF73', fontWeight: 'bold', fontSize: '18px' }}></span>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input type="text" id="lead-name" placeholder="Full Name" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.2)', padding: '14px', borderRadius: '8px', color: '#fff', fontSize: '15px', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#D4AF37'} onBlur={(e) => e.target.style.borderColor = 'rgba(212, 175, 55, 0.2)'} />
            <input type="tel" id="lead-phone" placeholder="Phone Number" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.2)', padding: '14px', borderRadius: '8px', color: '#fff', fontSize: '15px', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#D4AF37'} onBlur={(e) => e.target.style.borderColor = 'rgba(212, 175, 55, 0.2)'} />
            <input type="email" id="lead-email" placeholder="Email Address (Optional)" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(212, 175, 55, 0.2)', padding: '14px', borderRadius: '8px', color: '#fff', fontSize: '15px', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#D4AF37'} onBlur={(e) => e.target.style.borderColor = 'rgba(212, 175, 55, 0.2)'} />
            <button id="lead-submit" style={{ background: 'linear-gradient(135deg, #D4AF37, #997A15)', color: '#000', padding: '16px', borderRadius: '8px', border: 'none', fontWeight: 700, marginTop: '12px', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '1px', boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)' }}>Submit Inquiry</button>
          </div>
          <div id="lead-success" className="hidden" style={{ textAlign: 'center', color: '#D4AF37', marginTop: '16px', fontWeight: 500 }}>
            Inquiry sent successfully! We will contact you soon.
          </div>
        </div>
      </div>

      {/* Unified Interactive UI Panel */}
      <div id="ui-interactive">
        
        <div id="legend-panel" className="hidden">
          <div id="legend-categories" className="hidden legend-group">
            <div className="legend-item"><span className="legend-dot" style={{ background: "#f59e0b" }}></span><span className="legend-text">Commercial</span></div>
            <div className="legend-item"><span className="legend-dot" style={{ background: "#8ba1b5" }}></span><span className="legend-text">Residential</span></div>
          </div>
          <div id="legend-status" className="hidden legend-group">
            <div className="legend-item"><span className="legend-dot" style={{ background: "#5eba7d" }}></span><span className="legend-text">Available</span></div>
            <div className="legend-item"><span className="legend-dot" style={{ background: "#ff1744" }}></span><span className="legend-text">Sold</span></div>
          </div>
        </div>
        
        <div className="ui-row space-between">
          <div className="toggle-group">
            <div className="toggle-row">
              <span className="toggle-label">Categories</span>
              <label className="switch">
                <input type="checkbox" id="toggle-categories" />
                <span className="slider"></span>
              </label>
            </div>
            <div className="toggle-row">
              <span className="toggle-label">Status</span>
              <label className="switch">
                <input type="checkbox" id="toggle-status" />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          <div id="view-controls">
            <button id="btn-map-view" className="icon-btn" title="Map View">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
              </svg>
            </button>
            <button id="btn-toggle-view" className="view-btn">3D</button>
            <button id="btn-home" className="icon-btn" title="Reset View">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </button>
            <button id="btn-share" className="icon-btn rounded-circle" title="Share">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
            </button>
          </div>
        </div>

        <div className="ui-row">
          <div id="search-container">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" id="search-input" placeholder="Search Plot" />
          </div>
        </div>

        <div id="action-buttons" className="ui-row">
          <button id="btn-gallery" className="action-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
            </svg>
            Gallery
          </button>
          <button id="btn-info" className="action-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            Info
          </button>
          <button id="btn-locate" className="action-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Locate
          </button>
        </div>
      </div>

      {/* Gallery Modal */}
      <div id="gallery-modal" className="modal hidden">
        <div className="modal-overlay"></div>
        <div className="modal-content gallery-content">
          <button className="modal-close">&times;</button>
          <h2>Project Gallery</h2>
          <div id="gallery-grid">
            <img src="/gallery/gallery-1.webp" alt="Gallery View 1" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-2.webp" alt="Gallery View 2" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-3.webp" alt="Gallery View 3" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-4.webp" alt="Gallery View 4" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-5.webp" alt="Gallery View 5" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-6.webp" alt="Gallery View 6" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-7.webp" alt="Gallery View 7" loading="lazy" decoding="async" />
            <img src="/gallery/gallery-8.webp" alt="Gallery View 8" loading="lazy" decoding="async" />
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <div id="info-modal" className="modal hidden">
        <div className="modal-overlay"></div>
        <div className="modal-content info-content">
          <button className="modal-close">&times;</button>
          <div id="info-body">
            <div id="info-logo">
              {slug === 'gvk-enclave' || slug === 'gvk' || slug === 'vv-infra' || slug === 'vvinfra' ? (
                <div className="info-logo-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#D4AF37', color: '#000', fontWeight: 'bold', width: '50px', height: '50px', borderRadius: '50%', margin: '0 auto 12px auto', fontSize: '18px' }}>
                  GVK
                </div>
              ) : (
                <img src="/logo.png" alt="Logo" className="info-logo-img" />
              )}
              <div className="info-brand-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span className="info-brand-main">{project?.name ? project.name.split(' ').slice(0, 2).join(' ') : "LOADING"}</span>
                <span className="info-brand-sub">{project?.name ? project.name.split(' ').slice(2).join(' ') : ""}</span>
              </div>
            </div>
            <p className="info-description" style={{ lineHeight: '1.6', fontSize: '14px', marginBottom: '16px', textAlign: 'justify' }}>
              {slug.includes('gvk') 
                ? `"GVK Enclave" is a premium gated plotting community designed with precision and elegance. Featuring a grand illuminated entrance, wide internal roads, landscaped open spaces, and well-planned residential plots, the project offers the perfect environment to build your dream home amidst scenic hill views and lush greenery.`
                : (project?.description || "")}
            </p>
            <div className="info-details">
              <div className="info-row"><strong>Total Plots:</strong> {slug.includes('gvk') ? 318 : (project?.total_plots || 0)}</div>
              <div className="info-row"><strong>Location:</strong> {slug.includes('gvk') ? "Cowl Bazaar, Ballari" : (project?.location || "Talur Road, Ballari")}</div>
              <div className="info-row"><strong>Plot Sizes:</strong> {slug.includes('gvk') ? "93 m² to 294.53 m²" : "93 m² to 294.53 m²"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <div id="share-modal" className="modal hidden">
        <div className="modal-overlay"></div>
        <div className="modal-content share-content" style={{ maxWidth: "400px", textAlign: "center" }}>
          <button className="modal-close">&times;</button>
          <div id="share-body">
            <h2 style={{ fontFamily: "'Cinzel', serif", color: "#D4AF37", marginBottom: "8px", fontSize: "20px" }}>Share Project</h2>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", marginBottom: "24px" }}>Copy the link below to share this interactive layout.</p>
            <div style={{ display: "flex", gap: "8px", background: "rgba(0,0,0,0.5)", padding: "8px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", alignItems: "center" }}>
              <input type="text" id="share-link-input" readOnly style={{ flex: 1, background: "transparent", border: "none", color: "#fff", fontSize: "13px", outline: "none", padding: "0 4px" }} />
              <button id="btn-copy-link" style={{ background: "rgba(79,172,254,0.2)", color: "#4facfe", border: "1px solid rgba(79,172,254,0.4)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px", transition: "all 0.2s" }}>Copy</button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <div id="lightbox" className="lightbox hidden">
        <div className="lightbox-overlay"></div>
        <button id="lightbox-close" className="lightbox-close">
          &times;
        </button>
        <button id="lightbox-prev" className="lightbox-nav lightbox-prev">
          &lt;
        </button>
        <img id="lightbox-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Fullscreen View" />
        <button id="lightbox-next" className="lightbox-nav lightbox-next">
          &gt;
        </button>
      </div>
    </>
  );
}
