import React, { useState } from 'react';
import { 
  Bell, 
  Calendar, 
  FileText, 
  ChevronRight, 
  AlertCircle, 
  Search, 
  CheckCircle2, 
  Info,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function NewsAndUpdatesPage({ onNavigateHome }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState(1);
  const [searchFilter, setSearchFilter] = useState('');

  const newsItems = [
    {
      id: 1,
      title: 'Scheduled System Enhancements on the GST Portal: 7th October’26',
      date: '06-Oct-2026',
      category: 'maintenance',
      categoryLabel: 'SYSTEM MAINTENANCE',
      summary: 'We shall be enhancing services on the GST portal on : 7th October’26 12:00 AM onwards. GST Portal services will not be available until 7th October’26 6:30 AM. The inconvenience caused in regretted.',
      isUrgent: true,
      details: 'This scheduled deployment introduces database clustering performance optimizations for the upcoming Form GSTR-1 and GSTR-3B peak filing windows, enhanced real-time data sync with the Invoice Management System (IMS), and improved API throughput for e-Invoice registration.'
    },
    {
      id: 2,
      title: 'Gross and Net GST Revenue Collections for September, 2026: ₹1.87 Lakh Crore',
      date: '01-Oct-2026',
      category: 'press',
      categoryLabel: 'PRESS RELEASE',
      summary: 'Gross GST revenue collection for September 2026 reached ₹1,87,346 crore, registering an 8.9% year-on-year growth driven by resilient domestic consumption.',
      details: 'The revenue breakdown comprises CGST: ₹34,215 crore, SGST: ₹42,108 crore, IGST: ₹96,412 crore (including ₹46,120 crore collected on import of goods), and Cess: ₹14,611 crore. Net collections after refunds grew by 9.4%.'
    },
    {
      id: 3,
      title: 'Advisory on “Multistate Registration” Facility for Corporate Taxpayers',
      date: '01-Oct-2026',
      category: 'registration',
      categoryLabel: 'REGISTRATION',
      summary: 'Corporate taxpayers expanding business verticals across states can now leverage simplified Multistate Registration (MSR) with centralized document repository verification.',
      details: 'Under the MSR framework, corporate entities having a verified PAN can apply for multiple State GST registrations simultaneously. Identity verification of Promoters/Directors performed in the primary state is automatically accepted across subsequent state applications without redundant documentation.'
    },
    {
      id: 4,
      title: 'Mandatory Rollout of Invoice Management System (IMS) for GSTR-2B ITC Action',
      date: '25-Sep-2026',
      category: 'returns',
      categoryLabel: 'RETURNS & ITC',
      summary: 'The Invoice Management System (IMS) is now live on the GST Common Portal to enable recipient taxpayers to accept, reject, or keep pending inward supply invoices.',
      details: 'IMS allows recipients to review supplier-uploaded B2B invoices in real time. Accepted invoices flow directly into Form GSTR-2B for ITC claim; rejected invoices are excluded from ITC; and invoices kept pending remain available for action in subsequent tax periods.'
    },
    {
      id: 5,
      title: 'Advisory on Deployment of Version 3.3 of emSigner for Digital Signature (DSC)',
      date: '19-Sep-2026',
      category: 'advisory',
      categoryLabel: 'TECHNICAL ADVISORY',
      summary: 'All taxpayers using Digital Signature Certificates (DSC) are advised to update their local installation to emSigner version 3.3 for uninterrupted filing.',
      details: 'The new emSigner version 3.3 resolves certificate discovery issues on newer macOS releases and Windows 11 updates. Users must ensure Java Runtime Environment (JRE 8) is installed and the service is listening on localhost port 1585.'
    },
    {
      id: 6,
      title: 'Key Recommendations of the 54th GST Council Meeting',
      date: '15-Sep-2026',
      category: 'press',
      categoryLabel: 'GST COUNCIL',
      summary: 'Recommendations regarding rate rationalization, amnesty waivers under Section 128A, and procedural amendments have been notified.',
      details: 'The Council approved waivers of interest and penalties for demand notices issued under Section 73 for FY 2017-18, 2018-19, and 2019-20 subject to payment of full tax before the specified date. Additional clarifications were issued on the valuation of corporate guarantees.'
    },
    {
      id: 7,
      title: 'Advisory on Mandatory Map-based Geocoding of Principal Place of Business',
      date: '08-Sep-2026',
      category: 'registration',
      categoryLabel: 'REGISTRATION',
      summary: 'Taxpayers are advised to complete map-based geocoding of their registered principal place of business under the Services > Registration tab.',
      details: 'Geocoding ensures accurate jurisdictional mapping, eliminates ghost entity registrations, and accelerates automated verification of address records during subsequent amendment applications.'
    },
    {
      id: 8,
      title: 'Advisory on Rule 88D Compliance & Form DRC-01C for ITC Discrepancies',
      date: '28-Aug-2026',
      category: 'returns',
      categoryLabel: 'RETURNS & COMPLIANCE',
      summary: 'Automated intimation in Form DRC-01C is dispatched to taxpayers where ITC availed in Form GSTR-3B exceeds ITC available in Form GSTR-2B by specified tolerance limits.',
      details: 'Taxpayers receiving DRC-01C must either pay the differential tax amount along with applicable interest under Section 50 via Form DRC-03 or submit a comprehensive explanation through the portal within 7 days to avoid blockage of subsequent GSTR-1 filing.'
    }
  ];

  const dueDates = [
    { returnType: 'GSTR-1', frequency: 'Monthly (Turnover > ₹5 Cr or Non-QRMP)', period: 'September 2026', dueDate: '11-Oct-2026', status: 'Upcoming' },
    { returnType: 'GSTR-5 / 5A', frequency: 'Non-resident taxable persons & OIDAR', period: 'September 2026', dueDate: '13-Oct-2026', status: 'Upcoming' },
    { returnType: 'GSTR-6', frequency: 'Input Service Distributor (ISD)', period: 'September 2026', dueDate: '13-Oct-2026', status: 'Upcoming' },
    { returnType: 'CMP-08', frequency: 'Quarterly statement for Composition Scheme', period: 'Q2 (Jul - Sep 2026)', dueDate: '18-Oct-2026', status: 'Upcoming' },
    { returnType: 'GSTR-3B', frequency: 'Monthly return for regular taxpayers', period: 'September 2026', dueDate: '20-Oct-2026', status: 'Upcoming' },
    { returnType: 'PMT-06', frequency: 'Monthly tax challan under QRMP Scheme', period: 'September 2026', dueDate: '25-Oct-2026', status: 'Upcoming' },
    { returnType: 'GSTR-7 / 8', frequency: 'TDS (Govt) and TCS (e-Commerce) Operators', period: 'September 2026', dueDate: '31-Oct-2026', status: 'Upcoming' },
  ];

  const filteredNews = newsItems.filter(item => {
    const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchSearch = item.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                        item.summary.toLowerCase().includes(searchFilter.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div style={{ background: '#EEF2F6', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb Strip */}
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
            News and Updates
          </span>
        </div>
      </div>

      <div className="container" style={{ padding: '16px 20px 48px 20px' }}>
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '3px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          
          {/* Header Banner */}
          <div style={{
            background: '#0B2E59',
            color: '#FFFFFF',
            padding: '24px 30px',
            borderBottom: '3px solid #17B5BB',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 4px 0', color: '#FFFFFF' }}>
                News, Updates & Advisories
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#E2E8F0' }}>
                Official portal announcements, policy advisories, revenue reports, and compliance deadlines.
              </p>
            </div>

            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                placeholder="Search advisories & news..." 
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  fontSize: '12.5px',
                  border: '1px solid #3B82F6',
                  borderRadius: '4px',
                  background: '#102A45',
                  color: '#FFFFFF',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Critical Maintenance Alert (Font Red & Letters in a bit bold matching previous specification) */}
          <div style={{
            background: '#FEF2F2',
            borderBottom: '1px solid #FCA5A5',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Bell size={18} color="#DC2626" style={{ flexShrink: 0 }} />
            <div style={{
              color: '#DC2626',
              fontWeight: 700,
              fontSize: '13px',
              lineHeight: 1.45
            }}>
              We shall be enhancing services on the GST portal on : 7th October’26 12:00 AM onwards. GST Portal services will not be available until 7th October’26 6:30 AM. The inconvenience caused in regretted.
            </div>
          </div>

          {/* Sub-Category Filter Bar */}
          <div style={{
            background: '#F8FAFC',
            borderBottom: '1px solid #CBD5E1',
            padding: '8px 24px',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto'
          }}>
            {[
              { id: 'all', label: 'All Updates' },
              { id: 'advisory', label: 'Advisories' },
              { id: 'returns', label: 'Returns & ITC' },
              { id: 'registration', label: 'Registration' },
              { id: 'press', label: 'Press Releases' },
              { id: 'maintenance', label: 'Maintenance' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  background: selectedCategory === cat.id ? '#0B2E59' : '#FFFFFF',
                  color: selectedCategory === cat.id ? '#FFFFFF' : '#475569',
                  border: '1px solid #CBD5E1',
                  borderRadius: '16px',
                  padding: '5px 14px',
                  fontSize: '12px',
                  fontWeight: selectedCategory === cat.id ? 700 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Main Grid: Left 65% News Feed, Right 35% Due Dates Calendar */}
          <div style={{ padding: '24px 30px', display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', gap: '30px' }}>
            
            {/* Left Column: Advisories List */}
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 16px 0' }}>
                Latest Advisories & Circulars ({filteredNews.length})
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {filteredNews.map((item) => {
                  const isExpanded = expandedId === item.id;
                  return (
                    <div 
                      key={item.id}
                      style={{
                        background: '#FFFFFF',
                        border: isExpanded ? '1px solid #2563EB' : '1px solid #E2E8F0',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        boxShadow: isExpanded ? '0 4px 12px rgba(37,99,235,0.08)' : '0 1px 3px rgba(0,0,0,0.05)',
                        transition: 'border-color 0.15s, box-shadow 0.15s'
                      }}
                    >
                      {/* Card Header (Clickable to toggle details) */}
                      <div 
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        style={{
                          padding: '14px 18px',
                          cursor: 'pointer',
                          background: isExpanded ? '#F8FAFC' : '#FFFFFF',
                          borderBottom: isExpanded ? '1px solid #E2E8F0' : 'none'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{
                            background: item.isUrgent ? '#FEE2E2' : '#EFF6FF',
                            color: item.isUrgent ? '#DC2626' : '#1D4ED8',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '10px'
                          }}>
                            {item.categoryLabel}
                          </span>
                          <span style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={12} /> {item.date}
                          </span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                          <h3 style={{
                            margin: 0,
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: item.isUrgent ? '#DC2626' : '#0B2E59',
                            lineHeight: 1.35
                          }}>
                            {item.title}
                          </h3>
                          {isExpanded ? <ChevronUp size={16} color="#64748B" /> : <ChevronDown size={16} color="#64748B" />}
                        </div>

                        <p style={{
                          margin: '6px 0 0 0',
                          fontSize: '12px',
                          color: item.isUrgent ? '#B91C1C' : '#475569',
                          lineHeight: 1.45,
                          fontWeight: item.isUrgent ? 600 : 400
                        }}>
                          {item.summary}
                        </p>
                      </div>

                      {/* Expanded Full Details */}
                      {isExpanded && (
                        <div style={{ padding: '14px 18px', background: '#FFFFFF', fontSize: '12.5px', color: '#334155', lineHeight: 1.6 }}>
                          <div style={{ fontWeight: 600, color: '#0B2E59', marginBottom: '4px' }}>Complete Advisory Text:</div>
                          <p style={{ margin: 0, color: '#475569' }}>
                            {item.details}
                          </p>
                          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                            <span>Official Source: GSTN Common Portal Advisory Desk</span>
                            <span style={{ color: '#2563EB', fontWeight: 600 }}>Active in Public Domain</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Upcoming Due Dates Calendar */}
            <div>
              <div style={{
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                padding: '18px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Calendar size={18} color="#0B2E59" />
                  <h2 style={{ fontSize: '14.5px', fontWeight: 700, color: '#0B2E59', margin: 0 }}>
                    Compliance Calendar - October 2026
                  </h2>
                </div>
                <p style={{ margin: '0 0 14px 0', fontSize: '11.5px', color: '#64748B', lineHeight: 1.4 }}>
                  Statutory deadlines for filing GST returns and payments for the tax period of September 2026.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {dueDates.map((d, idx) => (
                    <div 
                      key={idx}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '4px',
                        padding: '10px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#0B2E59', fontSize: '12.5px' }}>
                          Form {d.returnType}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          {d.period}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          background: '#EFF6FF',
                          color: '#1D4ED8',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '11.5px',
                          fontWeight: 700
                        }}>
                          {d.dueDate}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '16px', background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px 12px', borderRadius: '4px', fontSize: '11.5px', color: '#166534', lineHeight: 1.45 }}>
                  <strong>Filing Tip:</strong> Taxpayers are encouraged to file returns well before the due date to avoid network congestion and last-minute system delays.
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
