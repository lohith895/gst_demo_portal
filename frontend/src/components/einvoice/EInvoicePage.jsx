import React, { useState } from 'react';
import { 
  FileText, 
  CheckCircle, 
  QrCode, 
  ExternalLink, 
  ShieldCheck, 
  Server, 
  HelpCircle, 
  Clock, 
  FileSpreadsheet,
  AlertTriangle,
  Building,
  ArrowRight
} from 'lucide-react';

export default function EInvoicePage({ onNavigateHome }) {
  const [activeTab, setActiveTab] = useState('overview');

  const irpPortals = [
    { id: 1, name: 'NIC IRP 1', url: 'https://einvoice1.gst.gov.in', status: 'Operational', uptime: '99.98%', operator: 'National Informatics Centre (NIC)' },
    { id: 2, name: 'NIC IRP 2', url: 'https://einvoice2.gst.gov.in', status: 'Operational', uptime: '99.95%', operator: 'National Informatics Centre (NIC - DR Site)' },
    { id: 3, name: 'Cygnet IRP', url: 'https://einvoice3.gst.gov.in', status: 'Operational', uptime: '99.96%', operator: 'Cygnet Infotech Pvt Ltd' },
    { id: 4, name: 'Clear IRP', url: 'https://einvoice4.gst.gov.in', status: 'Operational', uptime: '99.99%', operator: 'Clear (DefMacro Software Pvt Ltd)' },
    { id: 5, name: 'EY IRP', url: 'https://einvoice5.gst.gov.in', status: 'Operational', uptime: '99.94%', operator: 'Ernst & Young LLP' },
    { id: 6, name: 'IRIS IRP', url: 'https://einvoice6.gst.gov.in', status: 'Operational', uptime: '99.97%', operator: 'IRIS Business Services Ltd' },
  ];

  const exemptions = [
    { entity: 'Special Economic Zone (SEZ) Units', rule: 'Notification No. 13/2020 - Central Tax', detail: 'SEZ Units are exempt from issuing e-invoices (SEZ Developers must comply).' },
    { entity: 'Insurers & Banking Companies', rule: 'Rule 54(2) of CGST Rules', detail: 'Banking companies, NBFCs, and financial institutions are exempted.' },
    { entity: 'Goods Transport Agencies (GTA)', rule: 'Rule 54(3) of CGST Rules', detail: 'GTAs supplying road transportation services.' },
    { entity: 'Passenger Transportation Services', rule: 'Rule 54(4) of CGST Rules', detail: 'Suppliers providing passenger transportation services.' },
    { entity: 'Multiplex Cinema Exhibition', rule: 'Rule 54(4A) of CGST Rules', detail: 'Suppliers of services by way of admission to exhibition of cinematograph films in multiplex screens.' },
  ];

  return (
    <div style={{ background: '#EEF2F6', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb Strip matching official GST Portal */}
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
            e-Invoice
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
            background: 'linear-gradient(135deg, #0B2E59 0%, #1E427B 100%)',
            color: '#FFFFFF',
            padding: '24px 30px',
            borderBottom: '3px solid #17B5BB'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <span style={{
                  background: 'rgba(23,181,187,0.2)',
                  border: '1px solid #17B5BB',
                  color: '#A5F3FC',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Electronic Invoicing System under GST
                </span>
                <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '8px 0 4px 0', color: '#FFFFFF' }}>
                  e-Invoice System (Rule 48(4) of CGST Rules)
                </h1>
                <p style={{ margin: 0, fontSize: '13px', color: '#E2E8F0', maxWidth: '750px', lineHeight: 1.5 }}>
                  Statutory framework for reporting standard B2B and export invoices to the Invoice Registration Portal (IRP) for real-time validation, IRN generation, and QR-code authentication.
                </p>
              </div>

              <div style={{
                background: 'rgba(255,255,255,0.08)',
                padding: '12px 18px',
                borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.15)',
                textAlign: 'right'
              }}>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>Current Applicability Threshold</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#38BDF8' }}>AATO &gt; ₹5.00 Crore</div>
                <div style={{ fontSize: '11px', color: '#CBD5E1' }}>For all B2B and Export Supplies</div>
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div style={{
            background: '#F8FAFC',
            borderBottom: '1px solid #CBD5E1',
            display: 'flex',
            alignItems: 'stretch',
            overflowX: 'auto'
          }}>
            {[
              { id: 'overview', label: 'Overview & Legal Mandate' },
              { id: 'workflow', label: 'e-Invoice Workflow' },
              { id: 'sample', label: 'Sample e-Invoice & QR' },
              { id: 'irp', label: 'Empanelled IRP Portals' },
              { id: 'exemptions', label: 'Exemptions & Guidelines' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: activeTab === tab.id ? '#FFFFFF' : 'transparent',
                  color: activeTab === tab.id ? '#0B2E59' : '#475569',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '3px solid #0B2E59' : '3px solid transparent',
                  padding: '12px 22px',
                  fontSize: '13px',
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div style={{ padding: '28px 32px 40px 32px' }}>
            
            {/* TAB 1: Overview */}
            {activeTab === 'overview' && (
              <div>
                <div style={{
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '4px',
                  padding: '16px 20px',
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px'
                }}>
                  <ShieldCheck size={24} color="#1D4ED8" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', fontSize: '14.5px', fontWeight: 700, color: '#1E40AF' }}>
                      Key Mandate: Rule 48(4) of the Central Goods and Services Tax Rules, 2017
                    </h3>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#1E3A8A', lineHeight: 1.6 }}>
                      Taxpayers having aggregate turnover exceeding ₹5 Crores in any financial year from 2017-18 onwards are mandatorily required to report their Business-to-Business (B2B), Business-to-Government (B2G), and export invoices to the Invoice Registration Portal (IRP). Invoices issued without IRN are legally invalid and recipients cannot claim Input Tax Credit (ITC).
                    </p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '4px', padding: '18px' }}>
                    <div style={{ color: '#0B2E59', fontWeight: 700, fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle size={16} color="#059669" /> Auto-population in Form GSTR-1
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>
                      Data registered on IRP is automatically populated into the supplier's Form GSTR-1, eliminating manual entry and transcription errors.
                    </p>
                  </div>

                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '4px', padding: '18px' }}>
                    <div style={{ color: '#0B2E59', fontWeight: 700, fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle size={16} color="#059669" /> Seamless e-Way Bill Integration
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>
                      When transportation details are furnished during e-invoice registration, Part-A and Part-B of the e-Way Bill are auto-generated simultaneously.
                    </p>
                  </div>

                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '4px', padding: '18px' }}>
                    <div style={{ color: '#0B2E59', fontWeight: 700, fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle size={16} color="#059669" /> Real-time GSTR-2B & IMS Match
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55 }}>
                      Invoices reflect in the buyer's Invoice Management System (IMS) and auto-drafted Form GSTR-2B for seamless ITC reconciliation.
                    </p>
                  </div>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 14px 0' }}>
                  Phased Implementation of e-Invoicing in India
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1' }}>
                      <th style={{ padding: '10px 12px' }}>Phase</th>
                      <th style={{ padding: '10px 12px' }}>Effective Date</th>
                      <th style={{ padding: '10px 12px' }}>Turnover Limit (AATO)</th>
                      <th style={{ padding: '10px 12px' }}>Notification Reference</th>
                      <th style={{ padding: '10px 12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { phase: 'Phase I', date: '01-Oct-2020', turnover: '₹ 500 Crore and above', notif: '13/2020-CT', status: 'Mandatory' },
                      { phase: 'Phase II', date: '01-Jan-2021', turnover: '₹ 100 Crore and above', notif: '88/2020-CT', status: 'Mandatory' },
                      { phase: 'Phase III', date: '01-Apr-2021', turnover: '₹ 50 Crore and above', notif: '05/2021-CT', status: 'Mandatory' },
                      { phase: 'Phase IV', date: '01-Apr-2022', turnover: '₹ 20 Crore and above', notif: '01/2022-CT', status: 'Mandatory' },
                      { phase: 'Phase V', date: '01-Oct-2022', turnover: '₹ 10 Crore and above', notif: '17/2022-CT', status: 'Mandatory' },
                      { phase: 'Phase VI', date: '01-Aug-2023', turnover: '₹ 5 Crore and above', notif: '10/2023-CT', status: 'Current Rule' },
                    ].map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0', background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 600 }}>{row.phase}</td>
                        <td style={{ padding: '10px 12px' }}>{row.date}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0B2E59' }}>{row.turnover}</td>
                        <td style={{ padding: '10px 12px', color: '#64748B' }}>{row.notif}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{ background: '#DCFCE7', color: '#166534', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Workflow */}
            {activeTab === 'workflow' && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 16px 0' }}>
                  Standard e-Invoice End-to-End Workflow Architecture
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px' }}>
                  {[
                    { step: '1', title: 'Generation of Invoice in ERP / Accounting Software', desc: 'Seller prepares invoice payload according to Schema INV-01 with mandatory parameters (GSTIN, HSN, Line Items, Taxes, Place of Supply).' },
                    { step: '2', title: 'Submission of JSON Payload to IRP', desc: 'JSON payload is transmitted to one of the 6 empanelled IRP portals via direct API, GSP gateway, or offline utility tool.' },
                    { step: '3', title: 'Validation & IRN Hash Generation', desc: 'IRP validates deduplication, verifies GSTIN status, generates unique 64-character SHA-256 IRN hash, and digitally signs the payload.' },
                    { step: '4', title: 'QR Code Affixation & Signed Output Return', desc: 'IRP returns the signed JSON containing IRN, digital signature, and encrypted 500-character QR code back to the seller ERP.' },
                    { step: '5', title: 'Distribution to Buyer & Auto-population in GST System', desc: 'IRP forwards validated invoice data directly to the GST Common Portal (GSTR-1, IMS) and National e-Way Bill system.' }
                  ].map((s, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '16px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '4px',
                      padding: '16px'
                    }}>
                      <div style={{
                        background: '#0B2E59',
                        color: '#FFFFFF',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '14px',
                        flexShrink: 0
                      }}>
                        {s.step}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#1E293B', marginBottom: '4px' }}>
                          {s.title}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                          {s.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', padding: '16px', borderRadius: '4px', fontSize: '12.5px', color: '#92400E' }}>
                  <strong>Important Rule on Document Types:</strong> e-Invoicing applies to (1) Tax Invoices, (2) Credit Notes, and (3) Debit Notes issued for B2B supplies, B2G supplies, exports, and supplies to SEZ developers. Delivery Challans and Bill of Supply do not require an IRN.
                </div>
              </div>
            )}

            {/* TAB 3: Sample e-Invoice & QR */}
            {activeTab === 'sample' && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 16px 0' }}>
                  Official Specimen e-Invoice Record with Valid IRN & QR Code
                </h3>

                <div style={{
                  border: '2px solid #0B2E59',
                  borderRadius: '6px',
                  background: '#FFFFFF',
                  padding: '24px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  maxWidth: '820px'
                }}>
                  {/* Specimen Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #CBD5E1', paddingBottom: '16px', marginBottom: '16px', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Tax Invoice (e-Invoice)</span>
                      <h2 style={{ margin: '2px 0 0 0', fontSize: '18px', color: '#0B2E59', fontWeight: 700 }}>RELIANCE RETAIL LIMITED</h2>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Plot No. 4B, BKC, Bandra East, Mumbai - 400051</div>
                      <div style={{ fontSize: '12px', color: '#0B2E59', fontWeight: 600 }}>GSTIN: 27AABCT9981G1Z5</div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        background: '#F0FDF4',
                        border: '1px solid #BBF7D0',
                        color: '#166534',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        <CheckCircle size={14} color="#166534" /> IRN VALIDATED & SIGNED
                      </div>
                      <div style={{ fontSize: '12px', color: '#475569', marginTop: '6px' }}><strong>Invoice No:</strong> INV/2026-27/0892</div>
                      <div style={{ fontSize: '12px', color: '#475569' }}><strong>Invoice Date:</strong> 07-Oct-2026</div>
                    </div>
                  </div>

                  {/* IRN Bar */}
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px 14px', borderRadius: '4px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>INVOICE REFERENCE NUMBER (IRN - 64 DIGITS):</div>
                    <div style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: '#1E40AF', wordBreak: 'break-all' }}>
                      3a8f9b4c2e1d0f5e7a9b8c6d4e2f1a3b5c7d9e0f2a4b6c8d0e2f4a6b8c0d2e4f
                    </div>
                    <div style={{ display: 'flex', gap: '20px', marginTop: '6px', fontSize: '11.5px', color: '#475569' }}>
                      <span><strong>Ack No:</strong> 11261098452109</span>
                      <span><strong>Ack Date & Time:</strong> 07-Oct-2026 11:24:18 AM</span>
                      <span><strong>Signed by:</strong> NIC IRP-1 Digital Signer CA</span>
                    </div>
                  </div>

                  {/* Buyer Details */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '12.5px', marginBottom: '16px', background: '#F1F5F9', padding: '12px 16px', borderRadius: '4px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>DETAILS OF RECIPIENT / BILLED TO:</div>
                      <div style={{ fontWeight: 700, color: '#1E293B' }}>BHARAT ENTERPRISES PRIVATE LIMITED</div>
                      <div>Plot 14, Okhla Industrial Area Phase-III, New Delhi - 110020</div>
                      <div><strong>GSTIN:</strong> 07AABCB2041F1Z8 | <strong>POS:</strong> Delhi (07)</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>DETAILS OF DISPATCH / SHIPPED TO:</div>
                      <div style={{ fontWeight: 700, color: '#1E293B' }}>BHARAT ENTERPRISES WAREHOUSE</div>
                      <div>Plot 14, Okhla Industrial Area Phase-III, New Delhi - 110020</div>
                      <div><strong>State Code:</strong> 07 (Inter-State Supply)</div>
                    </div>
                  </div>

                  {/* Items Table */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left', marginBottom: '16px' }}>
                    <thead>
                      <tr style={{ background: '#E2E8F0', borderBottom: '2px solid #CBD5E1' }}>
                        <th style={{ padding: '8px' }}>#</th>
                        <th style={{ padding: '8px' }}>Item Description</th>
                        <th style={{ padding: '8px' }}>HSN</th>
                        <th style={{ padding: '8px' }}>Qty</th>
                        <th style={{ padding: '8px' }}>Rate (₹)</th>
                        <th style={{ padding: '8px' }}>Taxable Amt (₹)</th>
                        <th style={{ padding: '8px' }}>IGST Rate</th>
                        <th style={{ padding: '8px' }}>Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '8px' }}>1</td>
                        <td style={{ padding: '8px', fontWeight: 600 }}>Commercial LED Display Panels 55"</td>
                        <td style={{ padding: '8px' }}>8528</td>
                        <td style={{ padding: '8px' }}>5 Nos</td>
                        <td style={{ padding: '8px' }}>25,000.00</td>
                        <td style={{ padding: '8px' }}>1,25,000.00</td>
                        <td style={{ padding: '8px' }}>18% (₹ 22,500)</td>
                        <td style={{ padding: '8px', fontWeight: 700 }}>1,47,500.00</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Summary & QR Code */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', borderTop: '2px solid #CBD5E1', paddingTop: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{
                        width: '90px',
                        height: '90px',
                        background: '#F8FAFC',
                        border: '1px solid #CBD5E1',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column'
                      }}>
                        <QrCode size={64} color="#0B2E59" />
                        <span style={{ fontSize: '9px', fontWeight: 700, color: '#64748B' }}>SIGNED QR</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#475569', maxWidth: '300px' }}>
                        This invoice contains a digital signature issued by the National Informatics Centre (NIC) and can be verified via the official GST e-Invoice QR Code Verifier mobile app.
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', minWidth: '220px' }}>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>Taxable Amount: <strong>₹ 1,25,000.00</strong></div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>IGST (18%): <strong>₹ 22,500.00</strong></div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#0B2E59', marginTop: '4px', borderTop: '1px solid #E2E8F0', paddingTop: '4px' }}>
                        Total Invoice Value: ₹ 1,47,500.00
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB 4: Empanelled IRP Portals */}
            {activeTab === 'irp' && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 16px 0' }}>
                  Official Empanelled Invoice Registration Portals (IRP 1 through 6)
                </h3>
                <p style={{ fontSize: '12.5px', color: '#475569', marginBottom: '20px', lineHeight: 1.5 }}>
                  The GST Council has empanelled multiple independent IRP providers to distribute transaction loads, provide redundancy, and eliminate system bottlenecks. Taxpayers can report invoices to any active IRP.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                  {irpPortals.map(p => (
                    <div key={p.id} style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '4px',
                      padding: '16px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: '#0B2E59' }}>{p.name}</span>
                        <span style={{
                          background: '#DCFCE7',
                          color: '#166534',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '10px'
                        }}>
                          {p.status} ({p.uptime})
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
                        <strong>Operator:</strong> {p.operator}
                      </div>
                      <div style={{ fontSize: '12px', color: '#2563EB', fontFamily: 'monospace' }}>
                        {p.url}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: Exemptions */}
            {activeTab === 'exemptions' && (
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 16px 0' }}>
                  Statutory Exemptions from e-Invoicing Compliance
                </h3>
                <p style={{ fontSize: '12.5px', color: '#475569', marginBottom: '20px', lineHeight: 1.5 }}>
                  Pursuant to Notification No. 13/2020 - Central Tax as amended from time to time, the following categories of registered persons are exempt from the requirement of generating an IRN, regardless of annual aggregate turnover:
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {exemptions.map((ex, i) => (
                    <div key={i} style={{
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      borderRadius: '4px',
                      padding: '14px 18px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: '#0B2E59', fontSize: '13.5px' }}>{ex.entity}</span>
                        <span style={{ fontSize: '11px', color: '#64748B', background: '#E2E8F0', padding: '2px 8px', borderRadius: '4px' }}>{ex.rule}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                        {ex.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>
      </div>

    </div>
  );
}
