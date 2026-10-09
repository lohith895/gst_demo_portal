import React, { useState } from 'react';
import { X, Search, CheckCircle, ExternalLink, Download } from 'lucide-react';

export default function HelpModule({ onNavigateHome }) {
  const [activeModal, setActiveModal] = useState(null);
  const [ticketSubmitted, setTicketSubmitted] = useState(null);
  const [ticketForm, setTicketForm] = useState({ category: 'Registration', desc: '', contact: '' });

  // 1. Taxpayer Services Cards (3 cards)
  const taxpayerServices = [
    {
      id: 'accounting-services',
      title: 'Free Accounting and Billing Services',
      description: 'List and details of empanelled accounting and billing software solutions',
      renderIcon: () => (
        <svg width="76" height="52" viewBox="0 0 100 70" fill="none">
          {/* Main Computer Monitor */}
          <rect x="25" y="10" width="50" height="34" rx="2" fill="#1E293B" stroke="#60A5FA" strokeWidth="2" />
          <rect x="29" y="14" width="42" height="26" fill="#F8FAFC" />
          <rect x="44" y="44" width="12" height="6" fill="#64748B" />
          <rect x="36" y="50" width="28" height="3" rx="1" fill="#475569" />
          {/* Screen Content: Charts & Blocks */}
          <rect x="33" y="18" width="16" height="4" fill="#3B82F6" />
          <rect x="33" y="24" width="10" height="3" fill="#93C5FD" />
          <rect x="33" y="29" width="14" height="3" fill="#93C5FD" />
          <circle cx="61" cy="24" r="6" fill="#F59E0B" />
          {/* Side Laptop */}
          <rect x="10" y="24" width="22" height="15" rx="1" fill="#334155" stroke="#93C5FD" strokeWidth="1.5" />
          <rect x="12" y="26" width="18" height="11" fill="#EFF6FF" />
          <rect x="8" y="39" width="26" height="3" fill="#64748B" />
          {/* Side Tablet & Mobile */}
          <rect x="74" y="22" width="16" height="22" rx="2" fill="#334155" stroke="#93C5FD" strokeWidth="1.5" />
          <rect x="76" y="24" width="12" height="18" fill="#EFF6FF" />
          {/* Floating Gears */}
          <circle cx="20" cy="14" r="4" fill="#EF4444" />
          <circle cx="82" cy="14" r="4" fill="#F97316" />
        </svg>
      )
    },
    {
      id: 'gst-suvidha-providers',
      title: 'GST Suvidha Providers',
      description: 'List and details of GST Suvidha Providers',
      renderIcon: () => (
        <svg width="76" height="52" viewBox="0 0 100 70" fill="none">
          {/* Central Mobile Tablet */}
          <rect x="38" y="12" width="24" height="40" rx="3" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
          <rect x="41" y="16" width="18" height="32" fill="#F8FAFC" />
          <rect x="44" y="20" width="12" height="3" fill="#2563EB" />
          <rect x="44" y="25" width="10" height="2" fill="#94A3B8" />
          <rect x="44" y="29" width="12" height="2" fill="#94A3B8" />
          <rect x="44" y="33" width="8" height="2" fill="#94A3B8" />
          <circle cx="50" cy="44" r="2" fill="#3B82F6" />
          {/* Surrounding Connected Nodes */}
          {/* Node 1: Mail */}
          <circle cx="22" cy="22" r="7" fill="#EF4444" />
          <path d="M18 20L22 23L26 20M18 20V24H26V20H18Z" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
          <line x1="29" y1="23" x2="38" y2="25" stroke="#CBD5E1" strokeDasharray="2 2" />
          {/* Node 2: Cloud */}
          <circle cx="22" cy="42" r="7" fill="#3B82F6" />
          <path d="M19 43C19 41.5 20 40.5 21.5 40.5C22 39.5 23 39 24 39C25.5 39 26.5 40 26.5 41.5C27 41.5 27.5 42 27.5 43H19Z" fill="#FFFFFF" />
          <line x1="29" y1="40" x2="38" y2="38" stroke="#CBD5E1" strokeDasharray="2 2" />
          {/* Node 3: Server */}
          <circle cx="78" cy="22" r="7" fill="#F59E0B" />
          <rect x="74" y="19" width="8" height="6" rx="1" fill="#FFFFFF" />
          <line x1="71" y1="24" x2="62" y2="26" stroke="#CBD5E1" strokeDasharray="2 2" />
          {/* Node 4: Lock/Shield */}
          <circle cx="78" cy="42" r="7" fill="#10B981" />
          <circle cx="78" cy="41" r="2.5" fill="#FFFFFF" />
          <rect x="76" y="42" width="4" height="4" fill="#FFFFFF" />
          <line x1="71" y1="40" x2="62" y2="38" stroke="#CBD5E1" strokeDasharray="2 2" />
        </svg>
      )
    },
    {
      id: 'site-map',
      title: 'Site Map',
      description: "List of website's content to help the users navigate the GST Portal",
      renderIcon: () => (
        <svg width="60" height="60" viewBox="0 0 70 70" fill="none">
          {/* Green Circle Container */}
          <circle cx="35" cy="35" r="30" fill="#2E9D82" />
          {/* Tree Node Root */}
          <rect x="27" y="18" width="16" height="9" rx="1.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Connecting Lines */}
          <line x1="35" y1="27" x2="35" y2="36" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="20" y1="36" x2="50" y2="36" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="20" y1="36" x2="20" y2="42" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="50" y1="36" x2="50" y2="42" stroke="#FFFFFF" strokeWidth="2" />
          {/* Child Node 1 */}
          <rect x="12" y="42" width="16" height="9" rx="1.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Child Node 2 */}
          <rect x="42" y="42" width="16" height="9" rx="1.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      )
    }
  ];

  // 2. Help Items Cards (6 cards in 3 columns x 2 rows)
  const helpItems = [
    {
      id: 'knowledge-portal',
      title: 'GST Knowledge Portal',
      description: 'Videos, FAQs and Manuals related to GST',
      renderIcon: () => (
        <svg width="76" height="52" viewBox="0 0 100 70" fill="none">
          {/* Computer Screen */}
          <rect x="26" y="14" width="48" height="32" rx="2" fill="#1E293B" stroke="#93C5FD" strokeWidth="2" />
          <rect x="30" y="18" width="40" height="24" fill="#EFF6FF" />
          <rect x="45" y="46" width="10" height="5" fill="#64748B" />
          <rect x="38" y="51" width="24" height="2" fill="#475569" />
          {/* Cloud with Arrow in center */}
          <path d="M44 32C44 29 46 27 49 27C50 25.5 52 24.5 54 24.5C57 24.5 59 26.5 59 29.5C61 29.5 62 30.5 62 32.5C62 34 60.5 35 59 35H44Z" fill="#3B82F6" />
          <path d="M50 33L50 28M47 30L50 27L53 30" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Small decorative nodes */}
          <circle cx="20" cy="24" r="3" fill="#EF4444" />
          <circle cx="80" cy="24" r="3" fill="#F59E0B" />
          <circle cx="18" cy="38" r="3" fill="#10B981" />
        </svg>
      )
    },
    {
      id: 'grievance-portal',
      title: 'Grievance Redressal Portal',
      description: 'Designed for lodging complaints by taxpayers and other stakeholders',
      renderIcon: () => (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg width="60" height="42" viewBox="0 0 80 56" fill="none">
            {/* Center Orange User Icon */}
            <circle cx="40" cy="28" r="9" fill="#EA580C" />
            <circle cx="40" cy="24" r="3.5" fill="#FFFFFF" />
            <path d="M34 33C34 30.5 36.5 29 40 29C43.5 29 46 30.5 46 33H34Z" fill="#FFFFFF" />
            {/* Floating Query Nodes */}
            <circle cx="22" cy="18" r="4.5" fill="#EA580C" />
            <circle cx="16" cy="32" r="4" fill="#EA580C" />
            <circle cx="58" cy="18" r="4.5" fill="#EA580C" />
            <circle cx="64" cy="32" r="4" fill="#EA580C" />
            <line x1="26" y1="20" x2="33" y2="24" stroke="#FED7AA" strokeWidth="1.2" />
            <line x1="20" y1="32" x2="31" y2="30" stroke="#FED7AA" strokeWidth="1.2" />
            <line x1="54" y1="20" x2="47" y2="24" stroke="#FED7AA" strokeWidth="1.2" />
            <line x1="60" y1="32" x2="49" y2="30" stroke="#FED7AA" strokeWidth="1.2" />
          </svg>
          <span style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '11px', marginTop: '2px', letterSpacing: '0.3px' }}>
            Self Service
          </span>
        </div>
      )
    },
    {
      id: 'common-errors',
      title: 'GST Portal - Common Errors & Suggested Solutions',
      titleStyle: { textDecoration: 'underline' },
      description: 'A glossary of error descriptions faced by taxpayers',
      renderIcon: () => (
        <div style={{
          background: '#FFFFFF',
          border: '2px solid #DC2626',
          padding: '4px 14px',
          borderRadius: '2px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <span style={{
            color: '#DC2626',
            fontWeight: 900,
            fontSize: '15px',
            letterSpacing: '2px',
            fontFamily: 'Impact, sans-serif'
          }}>
            ERROR
          </span>
        </div>
      )
    },
    {
      id: 'system-requirements',
      title: 'System Requirements',
      description: 'System Requirements for accessing the GST Portal and more',
      renderIcon: () => (
        <svg width="76" height="52" viewBox="0 0 100 70" fill="none">
          {/* Monitor */}
          <rect x="25" y="16" width="50" height="34" rx="3" fill="#1E293B" stroke="#0284C7" strokeWidth="2" />
          <rect x="29" y="20" width="42" height="26" fill="#F0F9FF" />
          <rect x="44" y="50" width="12" height="5" fill="#64748B" />
          <rect x="36" y="55" width="28" height="2" fill="#475569" />
          {/* Large Teal Gear */}
          <circle cx="62" cy="18" r="8" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="62" cy="18" r="3.5" fill="#F0F9FF" />
          {/* Small Red/Orange Gear */}
          <circle cx="72" cy="28" r="5.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="72" cy="28" r="2" fill="#F0F9FF" />
        </svg>
      )
    },
    {
      id: 'gst-media',
      title: 'GST Media',
      description: 'Webinars, Interviews & videos on various aspects of GST Portal',
      renderIcon: () => (
        <svg width="64" height="44" viewBox="0 0 70 48" fill="none">
          {/* Red YouTube style player box */}
          <rect x="4" y="4" width="62" height="40" rx="10" fill="#DC2626" />
          {/* White Triangle Play symbol */}
          <path d="M29 16L47 24L29 32V16Z" fill="#FFFFFF" />
        </svg>
      )
    },
    {
      id: 'nodal-officers',
      title: 'Grievance Nodal Officers',
      description: 'Contact details of Nodal Officers',
      renderIcon: () => (
        <svg width="68" height="46" viewBox="0 0 80 54" fill="none">
          {/* Center Leader Person */}
          <circle cx="40" cy="18" r="7" fill="#FFFFFF" />
          <path d="M29 36C29 30 34 27 40 27C46 27 51 30 51 36H29Z" fill="#FFFFFF" />
          {/* Left Person */}
          <circle cx="24" cy="23" r="5.5" fill="#CBD5E1" />
          <path d="M15 38C15 33 19 31 24 31C28 31 31 32.5 32 35H15Z" fill="#CBD5E1" />
          {/* Right Person */}
          <circle cx="56" cy="23" r="5.5" fill="#CBD5E1" />
          <path d="M65 38C65 33 61 31 56 31C52 31 49 32.5 48 35H65Z" fill="#CBD5E1" />
        </svg>
      )
    }
  ];

  const handleCardClick = (card) => {
    setActiveModal(card);
  };

  return (
    <div style={{ background: '#EEF2F6', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb Strip matching Screenshot */}
      <div style={{
        background: '#EDF2F7',
        borderBottom: '1px solid #CBD5E1',
        padding: '7px 0',
        fontSize: '12.5px',
        color: '#475569'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span 
            onClick={onNavigateHome}
            style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            Home
          </span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>
          <span style={{ color: '#1E293B', fontWeight: 500 }}>
            Help and Taxpayer Facilities
          </span>
        </div>
      </div>

      {/* Main Content Area Container matching Screenshot */}
      <div className="container" style={{ padding: '16px 20px 48px 20px' }}>
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '2px',
          padding: '24px 32px 48px 32px',
          minHeight: '680px'
        }}>
          
          {/* ======================================================== */}
          {/* SECTION 1: Taxpayer Services (3 cards)                  */}
          {/* ======================================================== */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '15px',
              fontWeight: 700,
              color: '#1E427B',
              margin: '0 0 16px 0',
              letterSpacing: '-0.2px'
            }}>
              Taxpayer Services
            </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 205px))',
              gap: '28px',
              maxWidth: '685px',
              alignItems: 'stretch'
            }}>
            {taxpayerServices.map((card) => (
              <div 
                key={card.id}
                onClick={() => handleCardClick(card)}
                style={{
                  width: '205px',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.12)';
                }}
              >
                {/* Top Block (Bright Blue #1B75BC) */}
                <div style={{
                  background: '#1B75BC',
                  height: '142px',
                  padding: '12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    textAlign: 'center',
                    lineHeight: 1.25,
                    ...card.titleStyle
                  }}>
                    {card.title}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '62px' }}>
                    {card.renderIcon()}
                  </div>
                </div>

                {/* Bottom Block (Dark Navy #244B7E) */}
                <div style={{
                  background: '#244B7E',
                  height: '78px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    color: '#FFFFFF',
                    fontSize: '11px',
                    textAlign: 'center',
                    lineHeight: 1.35
                  }}>
                    {card.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* SECTION 2: Help Items (6 cards in 3x2 grid)              */}
        {/* ======================================================== */}
        <div>
          <h2 style={{
            fontSize: '15px',
            fontWeight: 700,
            color: '#1E427B',
            margin: '0 0 16px 0',
            letterSpacing: '-0.2px'
          }}>
            Help Items
          </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 205px))',
              gap: '28px',
              maxWidth: '685px',
              alignItems: 'stretch'
            }}>
            {helpItems.map((card) => (
              <div 
                key={card.id}
                onClick={() => handleCardClick(card)}
                style={{
                  width: '205px',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.12)';
                }}
              >
                {/* Top Block (Bright Blue #1B75BC) */}
                <div style={{
                  background: '#1B75BC',
                  height: '142px',
                  padding: '12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    textAlign: 'center',
                    lineHeight: 1.25,
                    ...card.titleStyle
                  }}>
                    {card.title}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '62px' }}>
                    {card.renderIcon()}
                  </div>
                </div>

                {/* Bottom Block (Dark Navy #244B7E) */}
                <div style={{
                  background: '#244B7E',
                  height: '78px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box'
                }}>
                  <div style={{
                    color: '#FFFFFF',
                    fontSize: '11px',
                    textAlign: 'center',
                    lineHeight: 1.35
                  }}>
                    {card.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        </div>
      </div>

      {/* ======================================================== */}
      {/* Interactive Detail Modal for clicked card                 */}
      {/* ======================================================== */}
      {activeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '650px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            overflow: 'hidden',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Modal Header */}
            <div style={{
              background: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#FFFFFF' }}>
                {activeModal.title}
              </h3>
              <button 
                onClick={() => { setActiveModal(null); setTicketSubmitted(null); }}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', overflowY: 'auto', fontSize: '13px', color: '#334155' }}>
              
              {/* Card 1: Free Accounting and Billing Services */}
              {activeModal.id === 'accounting-services' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    GSTN has empanelled multiple accounting and billing software providers to offer free software solutions to micro, small, and medium businesses (turnover up to ₹1.5 Crore):
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '18px 0' }}>
                    {[
                      { name: 'ClearTax GST', type: 'Cloud-based', desc: 'Auto-recon & direct GST filing' },
                      { name: 'Zoho Books', type: 'Cloud ERP', desc: 'e-Invoicing, e-Way bill & accounting' },
                      { name: 'Marg ERP 9+', type: 'Desktop Solution', desc: 'Pharma & FMCG retail specialist' },
                      { name: 'Busy Accounting', type: 'Desktop/Server', desc: 'Comprehensive business accounting' }
                    ].map((s, i) => (
                      <div key={i} style={{ border: '1px solid #E2E8F0', padding: '12px', borderRadius: '4px', background: '#F8FAFC' }}>
                        <div style={{ fontWeight: 700, color: '#1E427B' }}>{s.name}</div>
                        <span style={{ fontSize: '11px', color: '#64748B' }}>{s.type}</span>
                        <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#475569' }}>{s.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: '#EFF6FF', padding: '10px 14px', borderRadius: '4px', fontSize: '12px', color: '#1E40AF' }}>
                    Eligible taxpayers can download licensed versions directly through the GST Common Portal with their active GSTIN.
                  </div>
                </div>
              )}

              {/* Card 2: GST Suvidha Providers */}
              {activeModal.id === 'gst-suvidha-providers' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    GST Suvidha Providers (GSPs) provide specialized API connectivity to facilitate automated data transfer between taxpayer ERPs and the GST System:
                  </p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', margin: '14px 0' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                        <th style={{ padding: '8px' }}>GSP Organization</th>
                        <th style={{ padding: '8px' }}>API Version</th>
                        <th style={{ padding: '8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'NSDL e-Governance Infrastructure', ver: 'API v2.4 (e-Inv + Returns)', status: 'Live' },
                        { name: 'Alankit Limited', ver: 'API v2.4 (Bulk)', status: 'Live' },
                        { name: 'Tata Consultancy Services (TCS)', ver: 'API v2.4 (Enterprise)', status: 'Live' },
                        { name: 'Deloitte Touche Tohmatsu India', ver: 'API v2.4 (Recon Suite)', status: 'Live' },
                        { name: 'Karvy Data Management', ver: 'API v2.4', status: 'Live' }
                      ].map((g, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{g.name}</td>
                          <td style={{ padding: '8px' }}>{g.ver}</td>
                          <td style={{ padding: '8px' }}><span style={{ color: '#166534', fontWeight: 700 }}>{g.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Card 3: Site Map */}
              {activeModal.id === 'site-map' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Official hierarchical navigation index of all public and authenticated facilities available on the GST Portal:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', margin: '16px 0' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#1E427B', borderBottom: '2px solid #CBD5E1', paddingBottom: '4px', marginBottom: '8px' }}>1. Services</div>
                      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', lineHeight: 1.8 }}>
                        <li>Registration (New, Clarifications, Multi-State)</li>
                        <li>Payments (Create Challan, Track Status)</li>
                        <li>User Services (HSN Search, Holiday List, RFN)</li>
                        <li>Refunds (Track Refund Status)</li>
                        <li>e-Way Bill System Portal</li>
                      </ul>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#1E427B', borderBottom: '2px solid #CBD5E1', paddingBottom: '4px', marginBottom: '8px' }}>2. Downloads & Law</div>
                      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', lineHeight: 1.8 }}>
                        <li>Offline Tools (Returns, GSTR-3B, IMS, SRM)</li>
                        <li>GST Statistics (Yearwise Matrix, 9-Year Report)</li>
                        <li>Central & State GST Acts & Rules</li>
                        <li>Notifications & Circulars</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Card 4: GST Knowledge Portal */}
              {activeModal.id === 'knowledge-portal' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Official self-learning repository offering step-by-step user manuals, FAQs, and Computer Based Training (CBT) modules:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '16px 0' }}>
                    {[
                      { title: 'User Manual: Invoice Management System (IMS) Workflow', size: 'PDF (3.2 MB)' },
                      { title: 'CBT Module: Filing Form GSTR-1 & Auto-population into GSTR-2B', size: 'Interactive (45 mins)' },
                      { title: 'Frequently Asked Questions on e-Way Bill Integration', size: 'Web FAQ' },
                      { title: 'Step-by-step Guide on Aadhaar Authentication for Promoters', size: 'PDF (1.8 MB)' }
                    ].map((k, i) => (
                      <div key={i} style={{ border: '1px solid #CBD5E1', padding: '10px 14px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 600, color: '#1E293B' }}>{k.title}</div>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>{k.size}</span>
                        </div>
                        <button 
                          onClick={() => alert(`Opening resource: ${k.title}`)}
                          style={{ background: '#2B74B9', color: '#FFF', border: 'none', padding: '6px 12px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card 5: Grievance Redressal Portal (Self Service) */}
              {activeModal.id === 'grievance-portal' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Direct taxpayer grievance lodging desk for reporting technical issues, ledger discrepancies, or filing problems:
                  </p>

                  {ticketSubmitted ? (
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '16px', borderRadius: '4px', textAlign: 'center' }}>
                      <CheckCircle size={32} color="#166534" style={{ margin: '0 auto 8px auto' }} />
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#166534' }}>Grievance Registered Successfully</div>
                      <p style={{ margin: '6px 0', fontSize: '12.5px', color: '#15803D' }}>
                        Your Ticket Reference Number is <strong>{ticketSubmitted}</strong>.
                      </p>
                      <span style={{ fontSize: '11px', color: '#475569' }}>A notification has been dispatched to your registered contact details.</span>
                    </div>
                  ) : (
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      setTicketSubmitted(`GRV/2026/04/${Math.floor(10000 + Math.random() * 90000)}`);
                    }}>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Issue Category</label>
                        <select 
                          value={ticketForm.category}
                          onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}
                        >
                          <option value="Registration">Registration / Aadhaar Authentication</option>
                          <option value="Returns">Returns Filing / ITC Mismatch</option>
                          <option value="Payments">Payment Debit but Cash Ledger Not Updated</option>
                          <option value="Refunds">Refund Application Status Delay</option>
                        </select>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Grievance Description</label>
                        <textarea 
                          rows={3}
                          placeholder="Briefly describe the error or query encountered..."
                          value={ticketForm.desc}
                          onChange={(e) => setTicketForm({ ...ticketForm, desc: e.target.value })}
                          required
                          style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }}
                        />
                      </div>

                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Registered Mobile / Email</label>
                        <input 
                          type="text"
                          placeholder="e.g. 9876543210 or user@example.com"
                          value={ticketForm.contact}
                          onChange={(e) => setTicketForm({ ...ticketForm, contact: e.target.value })}
                          required
                          style={{ width: '100%', padding: '7px 10px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }}
                        />
                      </div>

                      <button 
                        type="submit"
                        style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '9px 20px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        SUBMIT GRIEVANCE
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Card 6: Common Errors & Suggested Solutions */}
              {activeModal.id === 'common-errors' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Glossary of common GST Portal validation error codes with troubleshooting recommendations:
                  </p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', margin: '14px 0' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                        <th style={{ padding: '8px' }}>Error Code</th>
                        <th style={{ padding: '8px' }}>Description</th>
                        <th style={{ padding: '8px' }}>Resolution</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { code: 'RET09102', desc: 'Liability Mismatch', sol: 'Check Table 3.1 & verify with GSTR-1 values' },
                        { code: 'PAY3001', desc: 'Challan Expired', sol: 'CPIN expires after 15 days; re-generate Form PMT-06' },
                        { code: 'DS002', desc: 'Digital Signature Fail', sol: 'Restart GSTN emSigner utility on port 1585' },
                        { code: 'AUTH1001', desc: 'Aadhaar OTP Timeout', sol: 'Verify mobile linked with UIDAI Aadhaar records' }
                      ].map((err, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', color: '#DC2626', fontWeight: 700, fontFamily: 'monospace' }}>{err.code}</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{err.desc}</td>
                          <td style={{ padding: '8px', color: '#166534' }}>{err.sol}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Card 7: System Requirements */}
              {activeModal.id === 'system-requirements' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Minimum recommended system and software specifications for uninterrupted access to the GST Common Portal:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '16px 0' }}>
                    <div style={{ border: '1px solid #E2E8F0', padding: '12px', borderRadius: '4px' }}>
                      <strong style={{ color: '#1E427B', display: 'block', marginBottom: '4px' }}>Supported Web Browsers:</strong>
                      <span style={{ fontSize: '12px' }}>Chrome 49+, Firefox 45+, Microsoft Edge 14+ with JavaScript enabled.</span>
                    </div>
                    <div style={{ border: '1px solid #E2E8F0', padding: '12px', borderRadius: '4px' }}>
                      <strong style={{ color: '#1E427B', display: 'block', marginBottom: '4px' }}>Operating System:</strong>
                      <span style={{ fontSize: '12px' }}>Windows 7 / 8 / 10 / 11, macOS Sierra or above, Linux Ubuntu.</span>
                    </div>
                    <div style={{ border: '1px solid #E2E8F0', padding: '12px', borderRadius: '4px' }}>
                      <strong style={{ color: '#1E427B', display: 'block', marginBottom: '4px' }}>Java Runtime Environment:</strong>
                      <span style={{ fontSize: '12px' }}>JRE 8 (32-bit / 64-bit) for digital signing via Class 2/3 DSC.</span>
                    </div>
                    <div style={{ border: '1px solid #E2E8F0', padding: '12px', borderRadius: '4px' }}>
                      <strong style={{ color: '#1E427B', display: 'block', marginBottom: '4px' }}>DSC PKI Component:</strong>
                      <span style={{ fontSize: '12px' }}>Official GSTN emSigner utility running locally as background service.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Card 8: GST Media */}
              {activeModal.id === 'gst-media' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    Official webinars, audio-visual tutorials, and press briefings hosted by GSTN on YouTube:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '16px 0' }}>
                    {[
                      { title: 'Interactive Walkthrough: Invoice Management System (IMS)', duration: '28:14' },
                      { title: 'GST Council 54th Meeting: Key Compliance Amendments', duration: '41:20' },
                      { title: 'How to Resolve DSC Certificate Recognition Errors on Mac & Windows', duration: '12:05' }
                    ].map((m, i) => (
                      <div key={i} style={{ border: '1px solid #E2E8F0', padding: '10px 14px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 600, color: '#1E293B' }}>{m.title}</div>
                          <span style={{ fontSize: '11px', color: '#DC2626' }}>Duration: {m.duration}</span>
                        </div>
                        <a 
                          href="https://youtube.com" 
                          target="_blank" 
                          rel="noreferrer"
                          style={{ background: '#DC2626', color: '#FFF', padding: '6px 12px', borderRadius: '3px', fontSize: '11.5px', textDecoration: 'none', fontWeight: 600 }}
                        >
                          Watch Video
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card 9: Grievance Nodal Officers */}
              {activeModal.id === 'nodal-officers' && (
                <div>
                  <p style={{ marginTop: 0, lineHeight: 1.6 }}>
                    State and Central Nodal Officers appointed for escalation of unresolved taxpayer grievances:
                  </p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', margin: '14px 0' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                        <th style={{ padding: '8px' }}>Jurisdiction / State</th>
                        <th style={{ padding: '8px' }}>Officer Name</th>
                        <th style={{ padding: '8px' }}>Designation</th>
                        <th style={{ padding: '8px' }}>Official Contact</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { state: 'Maharashtra', name: 'Shri R. K. Shinde', desig: 'Joint Commissioner', contact: 'jc-nodal.mh@gst.gov.in' },
                        { state: 'Delhi (Center)', name: 'Smt. Ananya Verma', desig: 'Additional Commissioner', contact: 'nodal.delhicentral@gov.in' },
                        { state: 'Karnataka', name: 'Shri B. K. Hegde', desig: 'Joint Commissioner (IT)', contact: 'jc-gstkarnataka@gov.in' },
                        { state: 'Tamil Nadu', name: 'Shri S. Ramanathan', desig: 'Deputy Commissioner', contact: 'nodal-tn@ctd.tn.gov.in' }
                      ].map((o, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{o.state}</td>
                          <td style={{ padding: '8px' }}>{o.name}</td>
                          <td style={{ padding: '8px' }}>{o.desig}</td>
                          <td style={{ padding: '8px', color: '#2563EB' }}>{o.contact}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div style={{
              background: '#F8FAFC',
              borderTop: '1px solid #CBD5E1',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button 
                onClick={() => { setActiveModal(null); setTicketSubmitted(null); }}
                style={{
                  background: '#1E427B',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  borderRadius: '3px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
