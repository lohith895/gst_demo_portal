import React, { useState } from 'react';
import { Globe, ArrowLeft, CheckCircle2, Clock, XCircle, Download, FileSpreadsheet } from 'lucide-react';

export default function ImsDashboard({ currentTaxpayer, onNavigate, onOpenInwardOnline }) {
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' | 'outward_view'

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 40px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Breadcrumb Navigation & Language Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
        fontSize: '13px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span 
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => onNavigate && onNavigate('returns')}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Returns
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span style={{ color: '#334155' }}>IMS Dashboard</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', cursor: 'pointer' }}>
          <Globe size={15} color="#334155" />
          <span style={{ fontWeight: 500 }}>English</span>
        </div>
      </div>

      {/* Main Container Card */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '4px',
        border: '1px solid #CBD5E1',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        
        {/* Cyan/Teal Header Banner matching Screenshot (#00A99D / #17B5BB) */}
        <div style={{
          backgroundColor: '#00A99D',
          color: '#FFFFFF',
          padding: '12px 20px',
          fontWeight: 700,
          fontSize: '16px'
        }}>
          Invoice Management System (IMS) Dashboard
        </div>

        {viewMode === 'dashboard' ? (
          <div style={{ padding: '36px 30px' }}>
            
            {/* Two Side-by-Side Cards matching exact screenshot */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '30px',
              maxWidth: '850px',
              marginBottom: '36px'
            }}>
              
              {/* Card 1: Inward Supplies */}
              <div style={{
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #CBD5E1'
              }}>
                <div style={{
                  backgroundColor: '#2A4B7C',
                  color: '#FFFFFF',
                  padding: '24px 20px',
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '17px'
                }}>
                  Inward Supplies
                </div>

                <div style={{
                  backgroundColor: '#F1F5F9',
                  padding: '30px 20px',
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '14px'
                }}>
                  <button
                    onClick={() => {
                      if (onOpenInwardOnline) {
                        onOpenInwardOnline();
                      } else if (onNavigate) {
                        onNavigate('returns', { subTab: 'ims' });
                      }
                    }}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 24px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    ONLINE
                  </button>

                  <button
                    onClick={() => alert('IMS Inward Supplies Offline Tool: Download JSON/Excel summary.')}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 24px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    OFFLINE
                  </button>
                </div>
              </div>

              {/* Card 2: Outward Supplies */}
              <div style={{
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #CBD5E1'
              }}>
                <div style={{
                  backgroundColor: '#2A4B7C',
                  color: '#FFFFFF',
                  padding: '24px 20px',
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '17px'
                }}>
                  Outward Supplies
                </div>

                <div style={{
                  backgroundColor: '#F1F5F9',
                  padding: '30px 20px',
                  display: 'flex',
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={() => setViewMode('outward_view')}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 28px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    VIEW
                  </button>
                </div>
              </div>

            </div>

            {/* Note Section matching exact screenshot */}
            <div style={{
              fontSize: '13px',
              color: '#1E293B',
              lineHeight: '1.6',
              maxWidth: '900px'
            }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: 700 }}>
                Note:
              </p>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                  Inward Supplies:
                </div>
                <div style={{ color: '#334155' }}>
                  Dashboard to view and act on Imports and inward supplies reported by your supplier in IFF/GSTR-1/1A/5/6.
                </div>
              </div>

              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                  Outward Supplies:
                </div>
                <div style={{ color: '#334155' }}>
                  Dashboard to view status of outward supplies reported based on action taken by your recipient.
                </div>
              </div>
            </div>

          </div>
        ) : (
          /* Outward Supplies Recipient Action Status View */
          <div style={{ padding: '24px 30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#1B3F73', fontWeight: 700 }}>
                  Recipient Action on Outward Supplies
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                  Live status of outward invoices reported by you and acted upon by buyers.
                </p>
              </div>

              <button
                onClick={() => setViewMode('dashboard')}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1B3F73',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer'
                }}
              >
                <ArrowLeft size={14} /> Back to IMS Dashboard
              </button>
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Invoice No</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Invoice Date</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Recipient GSTIN</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Recipient Trade Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700 }}>Taxable Value (₹)</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700 }}>Tax Amount (₹)</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Recipient Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#1B3F73' }}>INV-2026-0891</td>
                    <td style={{ padding: '10px 12px' }}>02/08/2026</td>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>36AAACG1452D1ZL</td>
                    <td style={{ padding: '10px 12px' }}>Tech Mahindra Ltd</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>2,50,000.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>45,000.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      <span style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>
                        ACCEPTED
                      </span>
                    </td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#1B3F73' }}>INV-2026-0892</td>
                    <td style={{ padding: '10px 12px' }}>04/08/2026</td>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>36AABCB2211C1ZX</td>
                    <td style={{ padding: '10px 12px' }}>Infosys BPM Limited</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>1,80,000.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>32,400.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      <span style={{ backgroundColor: '#FEF3C7', color: '#92400E', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>
                        PENDING
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#1B3F73' }}>INV-2026-0893</td>
                    <td style={{ padding: '10px 12px' }}>05/08/2026</td>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>36AABCC9988D1Z9</td>
                    <td style={{ padding: '10px 12px' }}>Wipro Enterprises</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>95,000.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>17,100.00</td>
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                      <span style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>
                        ACCEPTED
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
