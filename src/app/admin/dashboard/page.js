"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./dashboard.module.css";
import { supabase } from "../../../lib/supabase";
import { createClientAccount } from "../../actions/auth";

import imageCompression from 'browser-image-compression';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function CategoryDropdown({ category, onChange, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentCat = category || 'residential';
  const isCommercial = currentCat === 'commercial';

  return (
    <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: isCommercial ? 'rgba(245, 158, 11, 0.1)' : 'rgba(139, 161, 181, 0.1)',
          color: isCommercial ? '#f59e0b' : '#8ba1b5',
          border: isCommercial ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(139, 161, 181, 0.3)',
          padding: '6px 12px 6px 16px',
          borderRadius: '20px',
          fontSize: '11px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          textAlign: 'center',
          transition: 'all 0.2s ease',
          width: '130px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: disabled ? 0.5 : 1
        }}
      >
        <span>{currentCat}</span>
        <svg 
          width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
            marginLeft: '8px'
          }}
        >
          <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '6px',
          background: '#1e1e1e',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '12px',
          overflow: 'hidden',
          zIndex: 50,
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div 
            onClick={() => { onChange('residential'); setIsOpen(false); }}
            style={{
              padding: '10px 16px',
              fontSize: '11px',
              fontWeight: '600',
              textTransform: 'uppercase',
              color: '#8ba1b5',
              cursor: 'pointer',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              background: currentCat === 'residential' ? 'rgba(139, 161, 181, 0.1)' : 'transparent',
              textAlign: 'left',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(139, 161, 181, 0.15)'}
            onMouseLeave={(e) => e.target.style.background = currentCat === 'residential' ? 'rgba(139, 161, 181, 0.1)' : 'transparent'}
          >
            Residential
          </div>
          <div 
            onClick={() => { onChange('commercial'); setIsOpen(false); }}
            style={{
              padding: '10px 16px',
              fontSize: '11px',
              fontWeight: '600',
              textTransform: 'uppercase',
              color: '#f59e0b',
              cursor: 'pointer',
              background: currentCat === 'commercial' ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
              textAlign: 'left',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(245, 158, 11, 0.15)'}
            onMouseLeave={(e) => e.target.style.background = currentCat === 'commercial' ? 'rgba(245, 158, 11, 0.1)' : 'transparent'}
          >
            Commercial
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [plots, setPlots] = useState([]);
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("all");
  const [galleryImages, setGalleryImages] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState(null);
  const [activeTab, setActiveTab] = useState("overview"); // 'agency', 'overview', 'plots', 'leads', 'gallery', 'crm', 'settings'
  const router = useRouter();

  const [role, setRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  
  const [newProjectName, setNewProjectName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientPassword, setNewClientPassword] = useState("");
  const [assignProjectId, setAssignProjectId] = useState("");
  
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [newLeadData, setNewLeadData] = useState({ name: "", phone: "", email: "", project_id: "", plot_number: "" });
  const [assignClientId, setAssignClientId] = useState("");
  
  // CRM Modal State
  const [crmModalOpen, setCrmModalOpen] = useState(false);
  const [editingPlot, setEditingPlot] = useState(null);
  
  // Payment Log State
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentType, setPaymentType] = useState('installment');

  // Lead Notes State
  const [leadNotesModalOpen, setLeadNotesModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);

  // Settings State
  const [themeConfig, setThemeConfig] = useState({
    theme_color: '#4facfe',
    finishing_type: 'standard',
    font_size_multiplier: 1.0
  });

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/admin");
      return;
    }
    
    setCurrentUser(session.user);
    
    const { data: profile } = await supabase.from('profiles').select('role, email').eq('id', session.user.id).single();
    let currentRole = profile ? profile.role : 'client_admin';
    if (profile) setRole(profile.role);
    
    if (currentRole === 'super_admin') {
      const { data: allProfiles } = await supabase.from('profiles').select('*').eq('role', 'client_admin');
      if (allProfiles) setProfiles(allProfiles);
    }
    
    fetchProjects(session.user.id, currentRole);
  }

  async function fetchProjects(userId, userRole) {
    let query = supabase.from('projects').select('*');
    if (userRole === 'client_admin') {
      query = query.eq('owner_id', userId);
    }
    const { data } = await query;
    if (data && data.length > 0) {
      setProjects(data);
      setSelectedProject(data[0].id);
      const projectIds = data.map(p => p.id);
      fetchPlots(projectIds);
      fetchLeads(projectIds);
    } else {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedProject && selectedProject !== 'all') {
      const proj = projects.find(p => p.id === selectedProject);
      if (proj && proj.theme_config) {
        setThemeConfig({
          theme_color: proj.theme_config.theme_color || '#4facfe',
          finishing_type: proj.theme_config.finishing_type || 'standard',
          font_size_multiplier: proj.theme_config.font_size_multiplier || 1.0
        });
      }
    }
    
    if (selectedProject && activeTab === 'gallery' && selectedProject !== 'all') {
      fetchGallery();
    }
  }, [selectedProject, activeTab, projects]);

  async function fetchGallery() {
    if (selectedProject === 'all') return;
    setLoadingGallery(true);
    const { data, error } = await supabase.storage.from('project_media').list(selectedProject);
    if (data) {
      setGalleryImages(data.filter(file => !file.name.startsWith('.')));
    }
    setLoadingGallery(false);
  }

  async function handleFileUpload(e) {
    if (selectedProject === 'all') return alert("Please select a specific project first.");
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    
    const options = {
      maxSizeMB: 0.8,
      maxWidthOrHeight: 1920,
      useWebWorker: true
    };
    
    for (let i = 0; i < e.target.files.length; i++) {
      let file = e.target.files[i];
      try { file = await imageCompression(file, options); } catch (error) { console.error(error); }
      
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

  // checkUser moved above

  async function fetchPlots(projectIds = null) {
    setLoading(true);
    let query = supabase.from("plots").select("*, projects(name)");
    const idsToUse = projectIds || projects.map(p => p.id);
    if (idsToUse && idsToUse.length > 0) {
      query = query.in('project_id', idsToUse);
    } else if (idsToUse && idsToUse.length === 0 && role === 'client_admin') {
       setPlots([]);
       setLoading(false);
       return;
    }
    const { data, error } = await query;
    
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

  async function fetchLeads(projectIds = null) {
    let query = supabase.from("leads").select("*, plots(plot_number), projects(name)");
    const idsToUse = projectIds || projects.map(p => p.id);
    if (idsToUse && idsToUse.length > 0) {
      query = query.in('project_id', idsToUse);
    } else if (idsToUse && idsToUse.length === 0 && role === 'client_admin') {
       setLeads([]);
       return;
    }
    const { data } = await query.order("created_at", { ascending: false });
    if (data) setLeads(data);
  }

  async function toggleStatus(plotId, currentStatus) {
    setUpdating(plotId);
    const newStatus = currentStatus === 'available' ? 'sold' : 'available';
    
    const { error } = await supabase.from("plots").update({ status: newStatus }).eq("id", plotId);
    if (!error) {
      setPlots(plots.map(p => p.id === plotId ? { ...p, status: newStatus } : p));
    }
    setUpdating(null);
  }

  async function changeCategory(plotId, newCategory) {
    setUpdating(plotId);
    const { error } = await supabase.from("plots").update({ category: newCategory }).eq("id", plotId);
    if (!error) {
      setPlots(plots.map(p => p.id === plotId ? { ...p, category: newCategory } : p));
    } else {
      alert("Error updating category: " + error.message);
    }
    setUpdating(null);
  }

  async function updateLeadStatus(leadId, newStatus) {
    await supabase.from("leads").update({ status: newStatus }).eq("id", leadId);
    fetchLeads();
  }

  async function updateLeadNotes(e) {
    e.preventDefault();
    setUpdating(editingLead.id);
    const { error } = await supabase.from("leads").update({ notes: editingLead.notes }).eq("id", editingLead.id);
    if (!error) {
      setLeads(leads.map(l => l.id === editingLead.id ? editingLead : l));
      setLeadNotesModalOpen(false);
    } else {
      alert("Error saving notes: " + error.message);
    }
    setUpdating(null);
  }

  async function handleAddLeadSubmit(e) {
    e.preventDefault();
    if (!newLeadData.name || !newLeadData.phone) return alert("Name and Phone are required.");
    
    setUpdating("add-lead");
    
    let plotId = null;
    let finalProjectId = newLeadData.project_id || (selectedProject !== 'all' ? selectedProject : projects[0]?.id);
    
    if (!finalProjectId) {
      alert("Please select a project.");
      setUpdating(null);
      return;
    }

    if (newLeadData.plot_number) {
      const isPureNumber = /^0\d+$/.test(newLeadData.plot_number) || /^\d+$/.test(newLeadData.plot_number);
      const normalizedPlotNumber = isPureNumber ? String(parseInt(newLeadData.plot_number, 10)) : newLeadData.plot_number;

      const { data: fallbackPlot } = await supabase
        .from('plots')
        .select('id')
        .eq('project_id', finalProjectId)
        .eq('plot_number', normalizedPlotNumber)
        .single();
      
      if (fallbackPlot) {
        plotId = fallbackPlot.id;
      } else {
        alert(`Warning: Plot number "${newLeadData.plot_number}" could not be found in this project. The lead will be saved without a specific site mapped.`);
      }
    }
    
    const { error } = await supabase.from('leads').insert({
      project_id: finalProjectId,
      plot_id: plotId,
      name: newLeadData.name,
      phone: newLeadData.phone,
      email: newLeadData.email,
      status: "new"
    });
    
    if (error) {
      alert("Error adding lead: " + error.message);
    } else {
      fetchLeads();
      setIsAddLeadModalOpen(false);
      setNewLeadData({ name: "", phone: "", email: "", project_id: "", plot_number: "" });
    }
    setUpdating(null);
  }

  async function generatePlots(projectId, projectName) {
    let numPlots = 0;
    const lowerName = projectName.toLowerCase();
    
    // Configured map definitions from codebase
    if (lowerName.includes('gvk')) {
      numPlots = 318;
    } else if (lowerName.includes('lakshmi') || lowerName.includes('anjaneya')) {
      numPlots = 150; // Update this based on the actual Sri Lakshmi SVG mapping
    }

    if (numPlots === 0) {
      const fallback = prompt(`Warning: Map for ${projectName} is not yet traced in the codebase.\nAs a fallback, how many plots do you want to generate?`);
      if (!fallback || isNaN(fallback) || fallback <= 0) return;
      numPlots = Number(fallback);
    } else {
      const proceed = confirm(`System matched ${projectName} to codebase mapping.\nAuto-generating exactly ${numPlots} plots to ensure a 1-to-1 match with the layout.\n\nProceed?`);
      if (!proceed) return;
    }
    
    setUpdating(projectId + '_gen');
    const newPlots = [];
    for(let i=1; i<=Number(numPlots); i++) {
      newPlots.push({
        project_id: projectId,
        plot_number: i.toString(),
        status: 'available',
        category: 'residential',
        coordinates: '{}',
        total_amount: 0,
        advance_paid: 0,
        registration_paid: 0,
        installments_paid: 0,
        payment_history: []
      });
    }
    
    // Insert in batches of 100
    for(let i=0; i<newPlots.length; i+=100) {
      const batch = newPlots.slice(i, i+100);
      const { error } = await supabase.from('plots').insert(batch);
      if(error) {
        alert("Error generating plots: " + error.message);
        setUpdating(null);
        return;
      }
    }
    
    alert(`Successfully generated ${numPlots} plots for ${projectName}!`);
    fetchPlots();
    setUpdating(null);
  }

  async function toggleProjectActive(projectId, currentStatus) {
    setUpdating(projectId);
    const { error } = await supabase.from('projects').update({ is_active: !currentStatus }).eq('id', projectId);
    if (!error) {
      setProjects(projects.map(p => p.id === projectId ? { ...p, is_active: !currentStatus } : p));
    }
    setUpdating(null);
  }

  async function toggleProfileActive(profileId, currentStatus) {
    setUpdating(profileId);
    const { error } = await supabase.from('profiles').update({ is_active: !currentStatus }).eq('id', profileId);
    if (!error) {
      setProfiles(profiles.map(p => p.id === profileId ? { ...p, is_active: !currentStatus } : p));
    }
    setUpdating(null);
  }

  function addPaymentLog() {
    if (!paymentAmount || !paymentDate) return alert("Please fill amount and date");
    const history = editingPlot.payment_history || [];
    const newEntry = { id: Date.now().toString(), amount: paymentAmount, date: paymentDate, type: paymentType };
    setEditingPlot({ ...editingPlot, payment_history: [...history, newEntry] });
    setPaymentAmount('');
  }

  async function saveCRMData(e) {
    e.preventDefault();
    setUpdating(editingPlot.id);
    
    // Balance is dynamically calculated for display, but we only save the raw values
    const { error } = await supabase.from('plots').update({
      buyer_name: editingPlot.buyer_name,
      buyer_phone: editingPlot.buyer_phone,
      buyer_email: editingPlot.buyer_email,
      buyer_address: editingPlot.buyer_address,
      total_amount: editingPlot.total_amount,
      advance_paid: editingPlot.advance_paid,
      registration_paid: editingPlot.registration_paid,
      installments_paid: editingPlot.installments_paid,
      payment_history: editingPlot.payment_history
    }).eq('id', editingPlot.id);
    
    if (!error) {
      setPlots(plots.map(p => p.id === editingPlot.id ? editingPlot : p));
      setCrmModalOpen(false);
    } else {
      alert("Error saving CRM data");
    }
    setUpdating(null);
  }

  async function saveSettings(e) {
    e.preventDefault();
    if (selectedProject === 'all') return alert("Select a specific project");
    setUpdating('settings');
    
    const { error } = await supabase.from('projects').update({
      theme_config: themeConfig
    }).eq('id', selectedProject);
    
    if (!error) {
      setProjects(projects.map(p => p.id === selectedProject ? { ...p, theme_config: themeConfig } : p));
      alert("Settings saved successfully!");
    } else {
      alert("Error saving settings");
    }
    setUpdating(null);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/admin");
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    setUpdating('createProject');
    const slug = newProjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const { error } = await supabase.from('projects').insert({ name: newProjectName, slug: slug, owner_id: null });
    if (!error) {
      alert("Project registered successfully! Remember to create its layout files manually.");
      setNewProjectName("");
      fetchProjects();
    } else alert(error.message);
    setUpdating(null);
  }

  async function handleCreateClient(e) {
    e.preventDefault();
    setUpdating('createClient');
    const res = await createClientAccount(newClientEmail, newClientPassword);
    if (res.success) {
      alert("Client created successfully!");
      setNewClientEmail("");
      setNewClientPassword("");
      checkUser(); 
    } else alert(res.error);
    setUpdating(null);
  }

  async function handleAssignProject(e) {
    e.preventDefault();
    setUpdating('assignProject');
    const { error } = await supabase.from('projects').update({ owner_id: assignClientId }).eq('id', assignProjectId);
    if (!error) {
      alert("Project assigned to client successfully!");
      fetchProjects();
    } else alert(error.message);
    setUpdating(null);
  }

  const filteredPlots = plots.filter(plot => {
    const matchesSearch = plot.plot_number.toString().toLowerCase().includes(search.toLowerCase());
    const matchesProject = selectedProject === "all" || plot.project_id === selectedProject;
    return matchesSearch && matchesProject;
  });

  const filteredLeads = leads.filter(lead => {
    return selectedProject === "all" || lead.project_id === selectedProject;
  });

  // Analytics Metrics
  const totalAvailable = filteredPlots.filter(p => p.status === 'available').length;
  const totalSold = filteredPlots.filter(p => p.status === 'sold').length;
  
  const pieData = [
    { name: 'Available', value: totalAvailable, color: '#5eba7d' },
    { name: 'Sold', value: totalSold, color: '#ff3366' }
  ];

  // Financial Metrics
  const soldPlots = filteredPlots.filter(p => p.status === 'sold');
  const expectedRevenue = soldPlots.reduce((acc, p) => acc + Number(p.total_amount || 0), 0);
  const collectedRevenue = soldPlots.reduce((acc, p) => acc + Number(p.advance_paid || 0) + Number(p.registration_paid || 0) + Number(p.installments_paid || 0), 0);
  const remainingBalance = expectedRevenue - collectedRevenue;

  const barData = [
    { name: 'Financial Overview', Expected: expectedRevenue, Collected: collectedRevenue, Remaining: remainingBalance }
  ];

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
          
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {role === 'super_admin' && (
              <button onClick={() => setActiveTab("agency")} className={activeTab === "agency" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "agency" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>Agency Hub</button>
            )}
            <button onClick={() => setActiveTab("overview")} className={activeTab === "overview" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "overview" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>Overview</button>
            <button onClick={() => setActiveTab("plots")} className={activeTab === "plots" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "plots" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>Plots</button>
            <button onClick={() => setActiveTab("crm")} className={activeTab === "crm" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "crm" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>CRM / Accounts</button>
            <button onClick={() => setActiveTab("leads")} className={activeTab === "leads" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "leads" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>
              Leads
              {leads.filter(l => l.status === 'new').length > 0 && 
                <span style={{ marginLeft: '6px', background: '#4facfe', padding: '2px 6px', borderRadius: '12px', fontSize: '11px' }}>{leads.filter(l => l.status === 'new').length}</span>
              }
            </button>
            <button onClick={() => setActiveTab("gallery")} className={activeTab === "gallery" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "gallery" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>Gallery</button>
            {role === 'super_admin' && (
              <button onClick={() => setActiveTab("settings")} className={activeTab === "settings" ? styles.signOutBtn : styles.tabBtn} style={{ background: activeTab === "settings" ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}>Settings</button>
            )}
          </div>

          <button className={styles.signOutBtn} onClick={handleSignOut} style={{ marginLeft: 'auto' }}>
            Sign Out
          </button>
        </header>

        <div className={styles.controlsRow} style={{ borderBottom: 'none', padding: '0 0 20px 0' }}>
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

        {activeTab === "overview" && (
          <div className={styles.gridContainer} style={{ padding: '24px' }}>
             <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 24px 0' }}>Dashboard Overview</h2>
             
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                  <h3 style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginBottom: '16px' }}>Property Status Ratio</h3>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                          {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                  <h3 style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginBottom: '16px' }}>Financial Overview (₹)</h3>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData}>
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" />
                        <YAxis stroke="rgba(255,255,255,0.3)" />
                        <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                        <Legend />
                        <Bar dataKey="Expected" fill="#4facfe" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Collected" fill="#5eba7d" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Remaining" fill="#ff3366" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
             </div>
          </div>
        )}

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
                <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                <input type="text" className={styles.searchInput} placeholder="Search Site Number..." value={search} onChange={(e) => setSearch(e.target.value)} />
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
                      <td className={styles.td}><span className={styles.plotNumber}>{plot.plot_number}</span></td>
                      <td className={styles.td}>{plot.projects?.name}</td>
                      <td className={styles.td}>
                        <CategoryDropdown 
                          category={plot.category} 
                          onChange={(val) => changeCategory(plot.id, val)} 
                          disabled={updating === plot.id} 
                        />
                      </td>
                      <td className={styles.td}>
                        <div className={styles.statusIndicator}>
                          <span className={`${styles.statusDot} ${plot.status === 'available' ? styles.dotAvailable : styles.dotSold}`}></span>
                          <span style={{ textTransform: 'capitalize', color: plot.status === 'available' ? '#5eba7d' : '#ff3366', fontWeight: 500 }}>{plot.status}</span>
                        </div>
                      </td>
                      <td className={styles.td} style={{ textAlign: "right" }}>
                        <label className={styles.switch}>
                          <input type="checkbox" checked={plot.status === 'available'} onChange={() => toggleStatus(plot.id, plot.status)} disabled={updating === plot.id} />
                          <span className={styles.slider}></span>
                        </label>
                      </td>
                    </tr>
                  ))}
                  {filteredPlots.length === 0 && (
                    <tr><td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>No sites found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "crm" && (
          <div className={styles.gridContainer}>
             <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Site #</th>
                    <th className={styles.th}>Client Name</th>
                    <th className={styles.th}>Contact</th>
                    <th className={styles.th}>Expected (₹)</th>
                    <th className={styles.th}>Balance (₹)</th>
                    <th className={styles.th} style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlots.filter(p => p.status === 'sold').map((plot) => {
                     const collected = Number(plot.advance_paid || 0) + Number(plot.registration_paid || 0) + Number(plot.installments_paid || 0);
                     const balance = Number(plot.total_amount || 0) - collected;
                     return (
                      <tr key={plot.id} className={styles.tr}>
                        <td className={styles.td}><span className={styles.plotNumber}>{plot.plot_number}</span></td>
                        <td className={styles.td} style={{ fontWeight: 600, color: plot.buyer_name ? '#fff' : 'rgba(255,255,255,0.3)' }}>{plot.buyer_name || 'No client assigned'}</td>
                        <td className={styles.td}>{plot.buyer_phone || '-'}</td>
                        <td className={styles.td}>{plot.total_amount ? `₹${Number(plot.total_amount).toLocaleString()}` : '-'}</td>
                        <td className={styles.td} style={{ color: balance > 0 ? '#ff3366' : '#5eba7d', fontWeight: 500 }}>
                          {balance > 0 ? `₹${balance.toLocaleString()}` : (plot.total_amount ? 'Cleared' : '-')}
                        </td>
                        <td className={styles.td} style={{ textAlign: "right" }}>
                           <button 
                             onClick={() => { setEditingPlot({...plot}); setCrmModalOpen(true); }}
                             style={{ background: 'rgba(79, 172, 254, 0.1)', color: '#4facfe', border: '1px solid rgba(79,172,254,0.3)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>
                             Manage Account
                           </button>
                        </td>
                      </tr>
                     );
                  })}
                  {filteredPlots.filter(p => p.status === 'sold').length === 0 && (
                    <tr><td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>No sold plots to manage in this project.</td></tr>
                  )}
                </tbody>
             </table>
          </div>
        )}

        {/* CRM Modal */}
        {crmModalOpen && editingPlot && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', width: '100%', maxWidth: '600px', padding: '32px', maxHeight: '90vh', overflowY: 'auto' }}>
               <h2 style={{ margin: '0 0 24px 0', fontSize: '20px', display: 'flex', justifyContent: 'space-between' }}>
                 <span>Manage Account - Plot {editingPlot.plot_number}</span>
                 <button onClick={() => setCrmModalOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '24px' }}>&times;</button>
               </h2>
               
               <form onSubmit={saveCRMData}>
                 <h3 style={{ fontSize: '14px', color: '#4facfe', borderBottom: '1px solid rgba(79,172,254,0.3)', paddingBottom: '8px', marginBottom: '16px' }}>Client Details</h3>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Full Name</label>
                      <input type="text" className={styles.searchInput} value={editingPlot.buyer_name || ''} onChange={e => setEditingPlot({...editingPlot, buyer_name: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Phone Number</label>
                      <input type="text" className={styles.searchInput} value={editingPlot.buyer_phone || ''} onChange={e => setEditingPlot({...editingPlot, buyer_phone: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Email</label>
                      <input type="email" className={styles.searchInput} value={editingPlot.buyer_email || ''} onChange={e => setEditingPlot({...editingPlot, buyer_email: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Address</label>
                      <input type="text" className={styles.searchInput} value={editingPlot.buyer_address || ''} onChange={e => setEditingPlot({...editingPlot, buyer_address: e.target.value})} style={{ width: '100%' }} />
                    </div>
                 </div>

                 <h3 style={{ fontSize: '14px', color: '#5eba7d', borderBottom: '1px solid rgba(94,186,125,0.3)', paddingBottom: '8px', marginBottom: '16px' }}>Financial Ledger (₹)</h3>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Total Plot Amount</label>
                      <input type="number" className={styles.searchInput} value={editingPlot.total_amount || ''} onChange={e => setEditingPlot({...editingPlot, total_amount: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Advance Paid</label>
                      <input type="number" className={styles.searchInput} value={editingPlot.advance_paid || ''} onChange={e => setEditingPlot({...editingPlot, advance_paid: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Registration Paid</label>
                      <input type="number" className={styles.searchInput} value={editingPlot.registration_paid || ''} onChange={e => setEditingPlot({...editingPlot, registration_paid: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Total Installments Paid</label>
                      <input type="number" className={styles.searchInput} value={editingPlot.installments_paid || ''} onChange={e => setEditingPlot({...editingPlot, installments_paid: e.target.value})} style={{ width: '100%' }} />
                    </div>
                    
                    <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>Calculated Balance Remaining:</span>
                       <span style={{ fontSize: '20px', fontWeight: 'bold', color: (Number(editingPlot.total_amount||0) - (Number(editingPlot.advance_paid||0) + Number(editingPlot.registration_paid||0) + Number(editingPlot.installments_paid||0))) > 0 ? '#ff3366' : '#5eba7d' }}>
                          ₹{(Number(editingPlot.total_amount||0) - (Number(editingPlot.advance_paid||0) + Number(editingPlot.registration_paid||0) + Number(editingPlot.installments_paid||0))).toLocaleString()}
                       </span>
                    </div>
                 </div>

                 <h3 style={{ fontSize: '14px', color: '#ffcc00', borderBottom: '1px solid rgba(255,204,0,0.3)', paddingBottom: '8px', marginBottom: '16px', marginTop: '24px' }}>Payment Log</h3>
                 <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
                    <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '16px' }}>
                      {(!editingPlot.payment_history || editingPlot.payment_history.length === 0) ? (
                         <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', textAlign: 'center' }}>No payments logged yet.</div>
                      ) : (
                         editingPlot.payment_history.map(log => (
                           <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                             <span style={{ color: '#fff' }}>₹{Number(log.amount).toLocaleString()}</span>
                             <span style={{ color: 'rgba(255,255,255,0.5)' }}>{log.date} ({log.type})</span>
                           </div>
                         ))
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input type="number" placeholder="Amount" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} style={{ flex: 1, background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px', borderRadius: '4px', fontSize: '12px' }} />
                      <input type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} style={{ flex: 1, background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px', borderRadius: '4px', fontSize: '12px' }} />
                      <select value={paymentType} onChange={e => setPaymentType(e.target.value)} style={{ flex: 1, background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px', borderRadius: '4px', fontSize: '12px' }}>
                        <option value="advance">Advance</option>
                        <option value="registration">Registration</option>
                        <option value="installment">Installment</option>
                      </select>
                      <button type="button" onClick={addPaymentLog} style={{ background: 'rgba(79, 172, 254, 0.2)', color: '#4facfe', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Add</button>
                    </div>
                 </div>

                 <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button type="button" onClick={() => setCrmModalOpen(false)} className={styles.tabBtn}>Cancel</button>
                    <button type="submit" disabled={updating === editingPlot.id} className={styles.signOutBtn} style={{ background: '#5eba7d', color: '#fff', borderColor: '#5eba7d' }}>
                      {updating === editingPlot.id ? 'Saving...' : 'Save Account'}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}

        {activeTab === "leads" && (
          <div className={styles.gridContainer}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <button 
                onClick={() => setIsAddLeadModalOpen(true)}
                style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', boxShadow: '0 4px 10px rgba(79, 172, 254, 0.3)' }}
              >
                + Add New Lead
              </button>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Client Name</th>
                  <th className={styles.th}>Contact</th>
                  <th className={styles.th}>Project</th>
                  <th className={styles.th}>Site #</th>
                  <th className={styles.th} style={{ textAlign: "center" }}>Notes</th>
                  <th className={styles.th} style={{ textAlign: "right" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className={styles.tr} style={{ background: lead.status === 'new' ? 'rgba(79, 172, 254, 0.05)' : 'transparent' }}>
                    <td className={styles.td} style={{ color: "rgba(255,255,255,0.6)", fontSize: '13px' }}>{new Date(lead.created_at).toLocaleDateString()}</td>
                    <td className={styles.td} style={{ fontWeight: 600 }}>{lead.name}</td>
                    <td className={styles.td}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <a href={`tel:${lead.phone}`} style={{ color: '#4facfe', textDecoration: 'none' }}>{lead.phone}</a>
                        {lead.email && <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{lead.email}</span>}
                      </div>
                    </td>
                    <td className={styles.td}>{lead.projects?.name}</td>
                    <td className={styles.td}><span className={styles.plotNumber}>{lead.plots?.plot_number}</span></td>
                    <td className={styles.td} style={{ textAlign: "center" }}>
                      <button 
                        onClick={() => { setEditingLead({...lead}); setLeadNotesModalOpen(true); }}
                        style={{ background: 'rgba(255,255,255,0.05)', color: lead.notes ? '#fff' : 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                      >
                        {lead.notes ? 'View Notes' : '+ Add Note'}
                      </button>
                    </td>
                    <td className={styles.td} style={{ textAlign: "right" }}>
                      <select 
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                        style={{ background: 'rgba(20,20,20,0.8)', color: lead.status === 'new' ? '#4facfe' : '#5eba7d', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed / Sold</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && <tr><td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>No inquiries yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* Lead Notes Modal */}
        {leadNotesModalOpen && editingLead && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '32px' }}>
               <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', display: 'flex', justifyContent: 'space-between' }}>
                 <span>Notes for {editingLead.name}</span>
                 <button onClick={() => setLeadNotesModalOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '24px' }}>&times;</button>
               </h2>
               <form onSubmit={updateLeadNotes}>
                 <textarea 
                   rows={6}
                   value={editingLead.notes || ''} 
                   onChange={e => setEditingLead({...editingLead, notes: e.target.value})} 
                   placeholder="Type your internal sales notes here..."
                   style={{ width: '100%', background: 'rgba(0,0,0,0.5)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '12px', borderRadius: '8px', marginBottom: '24px', fontSize: '13px', resize: 'none' }}
                 />
                 <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button type="button" onClick={() => setLeadNotesModalOpen(false)} className={styles.tabBtn}>Cancel</button>
                    <button type="submit" disabled={updating === editingLead.id} className={styles.signOutBtn} style={{ background: '#4facfe', color: '#fff', borderColor: '#4facfe' }}>
                      {updating === editingLead.id ? 'Saving...' : 'Save Notes'}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}

        {activeTab === "gallery" && (
          <div className={styles.gridContainer} style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 8px 0' }}>Project Media Gallery</h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: 0 }}>Upload images here. They appear in the 3D Viewer gallery.</p>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <label style={{ background: '#5eba7d', color: '#fff', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                    <img src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project_media/${selectedProject}/${img.name}`} alt={img.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button onClick={() => deleteImage(img.name)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', color: '#ff3366', border: 'none', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                ))}
                {galleryImages.length === 0 && <div style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>No images uploaded for this project yet.</div>}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && role === 'super_admin' && (
          <div className={styles.gridContainer} style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 8px 0' }}>Project Settings</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 24px 0' }}>Configure specific aesthetic details for {projects.find(p => p.id === selectedProject)?.name || 'this project'}. These settings apply specifically to this project's 3D Viewer.</p>
            
            {selectedProject === 'all' ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Please select a specific project from the dropdown above to edit its settings.</div>
            ) : (
              <form onSubmit={saveSettings} style={{ maxWidth: '600px' }}>
                <div style={{ marginBottom: '20px' }}>
                   <label style={{ display: 'block', fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginBottom: '8px' }}>Theme Brand Color</label>
                   <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <input type="color" value={themeConfig.theme_color} onChange={e => setThemeConfig({...themeConfig, theme_color: e.target.value})} style={{ width: '40px', height: '40px', padding: '0', border: 'none', borderRadius: '4px', cursor: 'pointer' }} />
                      <input type="text" className={styles.searchInput} value={themeConfig.theme_color} onChange={e => setThemeConfig({...themeConfig, theme_color: e.target.value})} style={{ width: '120px' }} />
                   </div>
                   <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>Used for active buttons, badges, and primary accents.</p>
                </div>

                <div style={{ marginBottom: '20px' }}>
                   <label style={{ display: 'block', fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginBottom: '8px' }}>Plot Boundary Finishing</label>
                   <select className={styles.searchInput} value={themeConfig.finishing_type} onChange={e => setThemeConfig({...themeConfig, finishing_type: e.target.value})} style={{ width: '100%', padding: '10px 16px' }}>
                     <option value="standard">Standard (Flat Lines)</option>
                     <option value="premium">Premium (Neon Glow / Floating)</option>
                   </select>
                   <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>Changes how plot boundaries are rendered in 3D.</p>
                </div>

                <div style={{ marginBottom: '32px' }}>
                   <label style={{ display: 'block', fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginBottom: '8px' }}>Plot Number Font Size Multiplier</label>
                   <input type="range" min="0.5" max="2.0" step="0.1" value={themeConfig.font_size_multiplier} onChange={e => setThemeConfig({...themeConfig, font_size_multiplier: parseFloat(e.target.value)})} style={{ width: '100%' }} />
                   <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '6px' }}>
                      <span>Small (0.5x)</span>
                      <span style={{ color: '#4facfe', fontWeight: 'bold' }}>{themeConfig.font_size_multiplier.toFixed(1)}x</span>
                      <span>Large (2.0x)</span>
                   </div>
                </div>

                <button type="submit" disabled={updating === 'settings'} className={styles.signOutBtn} style={{ background: '#4facfe', color: '#fff', borderColor: '#4facfe', padding: '12px 24px' }}>
                  {updating === 'settings' ? 'Saving...' : 'Save Configuration'}
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === "agency" && role === 'super_admin' && (
          <div className={styles.gridContainer} style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 500, margin: '0 0 24px 0', color: '#D4AF37' }}>Agency Hub</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#4facfe' }}>1. Register New Project</h3>
                <form onSubmit={handleCreateProject}>
                  <input type="text" className={styles.searchInput} placeholder="Project Name (e.g. Layout Alpha)" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} required style={{ width: '100%', marginBottom: '12px' }} />
                  <button type="submit" disabled={updating === 'createProject'} className={styles.signOutBtn} style={{ background: '#4facfe', width: '100%', border: 'none', color: '#fff' }}>
                    {updating === 'createProject' ? 'Registering...' : 'Register Project'}
                  </button>
                </form>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#5eba7d' }}>2. Create Client Credentials</h3>
                <form onSubmit={handleCreateClient}>
                  <input type="email" className={styles.searchInput} placeholder="Client Email" value={newClientEmail} onChange={e => setNewClientEmail(e.target.value)} required style={{ width: '100%', marginBottom: '12px' }} />
                  <input type="password" className={styles.searchInput} placeholder="Set Password" value={newClientPassword} onChange={e => setNewClientPassword(e.target.value)} required style={{ width: '100%', marginBottom: '12px' }} />
                  <button type="submit" disabled={updating === 'createClient'} className={styles.signOutBtn} style={{ background: '#5eba7d', width: '100%', border: 'none', color: '#fff' }}>
                    {updating === 'createClient' ? 'Creating...' : 'Create Account'}
                  </button>
                </form>
              </div>
              <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#f59e0b' }}>3. Assign Project to Client</h3>
                <form onSubmit={handleAssignProject} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Select Project</label>
                    <select className={styles.searchInput} value={assignProjectId} onChange={e => setAssignProjectId(e.target.value)} required style={{ width: '100%' }}>
                      <option value="">-- Choose Project --</option>
                      {projects.map(p => <option key={p.id} value={p.id}>{p.name} {p.owner_id ? '(Already Assigned)' : '(Unassigned)'}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Select Client</label>
                    <select className={styles.searchInput} value={assignClientId} onChange={e => setAssignClientId(e.target.value)} required style={{ width: '100%' }}>
                      <option value="">-- Choose Client --</option>
                      {profiles.map(prof => <option key={prof.id} value={prof.id}>{prof.email || prof.id}</option>)}
                    </select>
                  </div>
                  <button type="submit" disabled={updating === 'assignProject'} className={styles.signOutBtn} style={{ background: '#f59e0b', border: 'none', color: '#111', height: '46px' }}>
                    {updating === 'assignProject' ? 'Assigning...' : 'Assign Layout'}
                  </button>
                </form>
              </div>
              
              <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#ff3366' }}>4. Manage Existing Entities (Pause/Resume)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                  <div>
                     <h4 style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>Projects</h4>
                     {projects.map(p => (
                       <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                         <span style={{ color: p.is_active ? '#fff' : 'rgba(255,255,255,0.3)' }}>{p.name} {p.is_active ? '' : '(Paused)'}</span>
                         <div style={{ display: 'flex', gap: '8px' }}>
                           <button onClick={() => generatePlots(p.id, p.name)} disabled={updating === p.id + '_gen'} style={{ background: 'rgba(79, 172, 254, 0.1)', color: '#4facfe', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', fontSize: '11px' }}>
                             {updating === p.id + '_gen' ? 'Seeding...' : 'Seed Plots'}
                           </button>
                           <button onClick={() => toggleProjectActive(p.id, p.is_active)} disabled={updating === p.id} style={{ background: p.is_active ? 'rgba(255,51,102,0.1)' : 'rgba(94,186,125,0.1)', color: p.is_active ? '#ff3366' : '#5eba7d', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', fontSize: '11px' }}>
                             {p.is_active ? 'Pause' : 'Resume'}
                           </button>
                         </div>
                       </div>
                     ))}
                  </div>
                  <div>
                     <h4 style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '8px' }}>Client Accounts</h4>
                     {profiles.map(p => (
                       <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                         <span style={{ color: p.is_active ? '#fff' : 'rgba(255,255,255,0.3)' }}>{p.email} {p.is_active ? '' : '(Paused)'}</span>
                         <button onClick={() => toggleProfileActive(p.id, p.is_active)} disabled={updating === p.id} style={{ background: p.is_active ? 'rgba(255,51,102,0.1)' : 'rgba(94,186,125,0.1)', color: p.is_active ? '#ff3366' : '#5eba7d', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', fontSize: '11px' }}>
                           {p.is_active ? 'Pause Access' : 'Resume Access'}
                         </button>
                       </div>
                     ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
      {/* Add Lead Modal */}
      {isAddLeadModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Add New Lead</h3>
            <form onSubmit={handleAddLeadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px', display: 'block' }}>Name *</label>
                <input type="text" required value={newLeadData.name} onChange={e => setNewLeadData({...newLeadData, name: e.target.value})} style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '4px', fontSize: '14px' }} placeholder="Client Name" />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px', display: 'block' }}>Phone *</label>
                <input type="tel" required value={newLeadData.phone} onChange={e => setNewLeadData({...newLeadData, phone: e.target.value})} style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '4px', fontSize: '14px' }} placeholder="Phone Number" />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px', display: 'block' }}>Email</label>
                <input type="email" value={newLeadData.email} onChange={e => setNewLeadData({...newLeadData, email: e.target.value})} style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '4px', fontSize: '14px' }} placeholder="Email Address (Optional)" />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px', display: 'block' }}>Project</label>
                <select value={newLeadData.project_id || (selectedProject !== 'all' ? selectedProject : (projects[0]?.id || ""))} onChange={e => setNewLeadData({...newLeadData, project_id: e.target.value})} style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '4px', fontSize: '14px' }}>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px', display: 'block' }}>Site / Plot Number (Optional)</label>
                <input type="text" value={newLeadData.plot_number} onChange={e => setNewLeadData({...newLeadData, plot_number: e.target.value})} style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '4px', fontSize: '14px' }} placeholder="e.g. 58" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setIsAddLeadModalOpen(false)} className={styles.tabBtn}>Cancel</button>
                <button type="submit" disabled={updating === "add-lead"} className={styles.signOutBtn} style={{ background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#000', borderColor: 'transparent', fontWeight: 'bold' }}>
                  {updating === "add-lead" ? 'Adding...' : 'Add Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
