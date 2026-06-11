"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import styles from "./dashboard.module.css";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

import imageCompression from 'browser-image-compression';

export default function Dashboard() {
  const [plots, setPlots] = useState([]);
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState(null);
  const [activeTab, setActiveTab] = useState("plots"); // 'plots', 'leads', 'gallery'
  const router = useRouter();

  useEffect(() => {
    checkUser();
    fetchProjects();
    fetchPlots();
    fetchLeads();
  }, []);

  async function fetchProjects() {
    const { data } = await supabase.from('projects').select('*');
    if (data && data.length > 0) {
      setProjects(data);
      setSelectedProject("all");
    }
  }

  useEffect(() => {
    if (selectedProject && activeTab === 'gallery' && selectedProject !== 'all') {
      fetchGallery();
    }
  }, [selectedProject, activeTab]);

  async function fetchGallery() {
    if (selectedProject === 'all') return;
    setLoadingGallery(true);
    const { data, error } = await supabase.storage.from('project_media').list(selectedProject);
    if (data) {
      // Filter out hidden files like .emptyFolderPlaceholder
      setGalleryImages(data.filter(file => !file.name.startsWith('.')));
    }
    setLoadingGallery(false);
  }

  async function handleFileUpload(e) {
    if (selectedProject === 'all') return alert("Please select a specific project first.");
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    
    const options = {
      maxSizeMB: 0.8, // Force compression to <800KB
      maxWidthOrHeight: 1920, // Max 1080p width/height
      useWebWorker: true
    };
    
    for (let i = 0; i < e.target.files.length; i++) {
      let file = e.target.files[i];
      
      try {
        file = await imageCompression(file, options);
      } catch (error) {
        console.error("Compression error:", error);
      }
      
      // Enforce webp/jpeg to keep it small
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${selectedProject}/${fileName}`;
      
      const { error } = await supabase.storage.from('project_media').upload(filePath, file);
      if (error) console.error("Upload error:", error);
    }
    
    setUploading(false);
    fetchGallery();
  }

  async function deleteImage(imageName) {
    if (!confirm("Are you sure you want to delete this image?")) return;
    const { error } = await supabase.storage.from('project_media').remove([`${selectedProject}/${imageName}`]);
    if (!error) fetchGallery();
    else alert("Error deleting image");
  }

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/admin");
    }
  }

  async function fetchPlots() {
    setLoading(true);
    const { data, error } = await supabase.from("plots").select("*, projects(name)");
    
    if (data) {
      const sorted = data.sort((a, b) => {
        const numA = parseInt(a.plot_number, 10);
        const numB = parseInt(b.plot_number, 10);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.plot_number.localeCompare(b.plot_number);
      });
      setPlots(sorted);
    }
    setLoading(false);
  }

  async function fetchLeads() {
    const { data } = await supabase
      .from("leads")
      .select("*, plots(plot_number), projects(name)")
      .order("created_at", { ascending: false });
    if (data) setLeads(data);
  }

  async function toggleStatus(plotId, currentStatus) {
    setUpdating(plotId);
    const newStatus = currentStatus === 'available' ? 'sold' : 'available';
    
    const { error } = await supabase
      .from("plots")
      .update({ status: newStatus })
      .eq("id", plotId);
      
    if (!error) {
      setPlots(plots.map(p => p.id === plotId ? { ...p, status: newStatus } : p));
    } else {
      console.error("Failed to update status:", error);
      alert("Failed to update status. Please ensure you have permission.");
    }
    setUpdating(null);
  }

  async function updateLeadStatus(leadId, newStatus) {
    await supabase.from("leads").update({ status: newStatus }).eq("id", leadId);
    fetchLeads(); // Refresh leads
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/admin");
  }

  const filteredPlots = plots.filter(plot => {
    const matchesSearch = plot.plot_number.toString().toLowerCase().includes(search.toLowerCase());
    const matchesProject = selectedProject === "all" || plot.project_id === selectedProject;
    return matchesSearch && matchesProject;
  });

  const filteredLeads = leads.filter(lead => {
    return selectedProject === "all" || lead.project_id === selectedProject;
  });

  const totalAvailable = filteredPlots.filter(p => p.status === 'available').length;
  const totalSold = filteredPlots.filter(p => p.status === 'sold').length;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingOverlay}>
          <div className={styles.loader}></div>
          Initializing OS...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        
        <header className={styles.header}>
          <div className={styles.brand}>
            <h1 className={styles.brandTitle}>Admin OS</h1>
            <div className={styles.brandSubtitle}>Central Management System</div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setActiveTab("plots")}
              className={activeTab === "plots" ? styles.signOutBtn : styles.tabBtn} 
              style={{ background: activeTab === "plots" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>
              Plots
            </button>
            <button 
              onClick={() => setActiveTab("leads")}
              className={activeTab === "leads" ? styles.signOutBtn : styles.tabBtn}
              style={{ background: activeTab === "leads" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>
              Leads
              {leads.filter(l => l.status === 'new').length > 0 && 
                <span style={{ marginLeft: '6px', background: '#4facfe', padding: '2px 6px', borderRadius: '12px', fontSize: '11px' }}>
                  {leads.filter(l => l.status === 'new').length}
                </span>
              }
            </button>
            <button 
              onClick={() => setActiveTab("gallery")}
              className={activeTab === "gallery" ? styles.signOutBtn : styles.tabBtn}
              style={{ background: activeTab === "gallery" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>
              Gallery
            </button>
          </div>

          <button className={styles.signOutBtn} onClick={handleSignOut} style={{ marginLeft: 'auto' }}>
            Sign Out
          </button>
        </header>

        {activeTab === "plots" && (
          <>
            <div className={styles.metricsRow}>
              <div className={styles.metricCard}>
                <div className={styles.metricTitle}>Total Sites</div>
                <div className={styles.metricValue}>{plots.length}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricTitle}>Available</div>
                <div className={`${styles.metricValue} ${styles.accentAvailable}`}>{totalAvailable}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricTitle}>Sold</div>
                <div className={`${styles.metricValue} ${styles.accentSold}`}>{totalSold}</div>
              </div>
            </div>

            <div className={styles.controlsRow}>
              <div className={styles.searchWrapper}>
                <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input 
                  type="text" 
                  className={styles.searchInput} 
                  placeholder="Search Site Number..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <select 
                  className={styles.searchInput}
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  style={{ padding: '10px 16px', width: '220px', cursor: 'pointer' }}
                >
                  <option value="all">All Projects</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <button 
                  onClick={() => alert("Creating a new project will be fully implemented in the final iteration.")}
                  style={{
                    background: 'rgba(79, 172, 254, 0.1)',
                    color: '#4facfe',
                    border: '1px solid rgba(79, 172, 254, 0.3)',
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 500,
                    fontSize: '13px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  + New Project
                </button>
              </div>
            </div>

            <div className={styles.gridContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Site #</th>
                    <th className={styles.th}>Project</th>
                    <th className={styles.th}>Category</th>
                    <th className={styles.th}>Status</th>
                    <th className={styles.th} style={{ textAlign: "right" }}>Toggle Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlots.map((plot) => (
                    <tr key={plot.id} className={styles.tr}>
                      <td className={styles.td}>
                        <span className={styles.plotNumber}>{plot.plot_number}</span>
                      </td>
                      <td className={styles.td}>
                        {plot.projects?.name}
                      </td>
                      <td className={styles.td}>
                        <span className={`${styles.categoryBadge} ${plot.category === 'commercial' ? styles.categoryCommercial : styles.categoryResidential}`}>
                          {plot.category}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <div className={styles.statusIndicator}>
                          <span className={`${styles.statusDot} ${plot.status === 'available' ? styles.dotAvailable : styles.dotSold}`}></span>
                          <span style={{ textTransform: 'capitalize', color: plot.status === 'available' ? '#5eba7d' : '#ff3366', fontWeight: 500 }}>
                            {plot.status}
                          </span>
                        </div>
                      </td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        <label className={styles.switch}>
                          <input 
                            type="checkbox" 
                            checked={plot.status === 'available'}
                            onChange={() => toggleStatus(plot.id, plot.status)}
                            disabled={updating === plot.id}
                          />
                          <span className={styles.slider}></span>
                        </label>
                      </td>
                    </tr>
                  ))}
                  
                  {filteredPlots.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>
                        No sites found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "leads" && (
          <div className={styles.gridContainer}>
            <div className={styles.controlsRow} style={{ borderBottom: 'none', padding: '16px 24px 0 24px' }}>
              <select 
                className={styles.searchInput}
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                style={{ padding: '10px 16px', width: '220px', cursor: 'pointer', marginLeft: 'auto' }}
              >
                <option value="all">All Projects</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Client Name</th>
                  <th className={styles.th}>Contact</th>
                  <th className={styles.th}>Project</th>
                  <th className={styles.th}>Site #</th>
                  <th className={styles.th} style={{ textAlign: "right" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className={styles.tr} style={{ background: lead.status === 'new' ? 'rgba(79, 172, 254, 0.05)' : 'transparent' }}>
                    <td className={styles.td} style={{ color: "rgba(255,255,255,0.6)", fontSize: '13px' }}>
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>
                    <td className={styles.td} style={{ fontWeight: 600 }}>{lead.name}</td>
                    <td className={styles.td}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <a href={`tel:${lead.phone}`} style={{ color: '#4facfe', textDecoration: 'none' }}>{lead.phone}</a>
                        {lead.email && <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{lead.email}</span>}
                      </div>
                    </td>
                    <td className={styles.td}>{lead.projects?.name}</td>
                    <td className={styles.td}>
                      <span className={styles.plotNumber}>{lead.plots?.plot_number}</span>
                    </td>
                    <td className={styles.td} style={{ textAlign: "right" }}>
                      <select 
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                        style={{
                          background: 'rgba(20,20,20,0.8)',
                          color: lead.status === 'new' ? '#4facfe' : '#5eba7d',
                          border: '1px solid rgba(255,255,255,0.2)',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed / Sold</option>
                      </select>
                    </td>
                  </tr>
                ))}
                
                {leads.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>
                      No inquiries yet. When a user submits interest, it will appear here!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "gallery" && (
          <div className={styles.gridContainer} style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 8px 0' }}>Project Media Gallery</h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: 0 }}>
                  Upload images here. They will automatically appear in the 3D Viewer gallery for this project.
                </p>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <select 
                  className={styles.searchInput}
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  style={{ padding: '10px 16px', width: '200px' }}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>

                <label style={{
                  background: '#5eba7d',
                  color: '#fff',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                  {uploading ? 'Uploading...' : 'Upload Images'}
                  <input type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} disabled={uploading} />
                </label>
              </div>
            </div>

            {loadingGallery ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading gallery...</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {galleryImages.map((img) => (
                  <div key={img.name} style={{ position: 'relative', aspectRatio: '1', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <img 
                      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project_media/${selectedProject}/${img.name}`} 
                      alt={img.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button 
                      onClick={() => deleteImage(img.name)}
                      style={{
                        position: 'absolute', top: '8px', right: '8px',
                        background: 'rgba(0,0,0,0.6)', color: '#ff3366',
                        border: 'none', borderRadius: '50%', width: '28px', height: '28px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        backdropFilter: 'blur(4px)'
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                ))}
                
                {galleryImages.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                    No images uploaded for this project yet.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
