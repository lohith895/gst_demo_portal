import React, { useState } from 'react';
import { ExternalLink, HelpCircle, FileText, Download, CheckCircle2 } from 'lucide-react';

export default function EWayBillSystem({ onNavigateHome }) {
  const [modalContent, setModalContent] = useState(null);

  const tableRows = [
    {
      title: 'Movement of Goods under GST',
      linkText: 'Click here to go to e-Way Bill Portal',
      url: 'https://ewaybillgst.gov.in',
      isExternal: true
    },
    {
      title: 'CGST Rules Chapter XVI Rule 138 & Annexure of exempted goods',
      linkText: 'Click here to go to Go to CGST Rules',
      url: 'https://www.cbic.gov.in',
      isExternal: true
    },
    {
      title: 'e-Way Bill Portal FAQs',
      linkText: 'Click here to go to FAQs on e-Way Bill System',
      isModal: true,
      modalType: 'faqs'
    },
    {
      title: 'e-Way Bill Portal User Manual',
      linkText: 'Click here to go to UM on e-Way Bill System',
      isModal: true,
      modalType: 'manual'
    }
  ];

  const handleRowClick = (row) => {
    if (row.isExternal) {
      window.open(row.url, '_blank', 'noopener,noreferrer');
    } else if (row.isModal) {
      setModalContent(row);
    }
  };

  return (
    <div style={{ background: '#FFFFFF', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb matching Screenshot 2: Home > e-Way Bill System */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '10px 0', fontSize: '13px' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center' }}>
          <span 
            onClick={onNavigateHome} 
            style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
          >
            Home
          </span>
          <span style={{ margin: '0 8px', color: '#64748B' }}>&gt;</span>
          <span style={{ color: '#64748B' }}>e-Way Bill System</span>
        </div>
      </div>

      <div className="container" style={{ padding: '24px 15px 50px 15px' }}>
        
        {/* Title Row with Heading & "Three years of e-Way Bill" Banner matching Screenshot 2 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 700,
            color: '#1E293B',
            margin: 0,
            fontFamily: 'Helvetica, Arial, sans-serif'
          }}>
            e-Way Bill System
          </h1>

          <div style={{
            fontSize: '18px',
            fontWeight: 700,
            fontStyle: 'italic',
            color: '#D97706',
            letterSpacing: '0.2px'
          }}>
            Three years of e-Way Bill
          </div>
        </div>

        {/* 4-Row Information Table matching Screenshot 2 */}
        <div style={{
          border: '1px solid #CBD5E1',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '30px',
          background: '#FFFFFF'
        }}>
          {tableRows.map((row, idx) => (
            <div 
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1fr',
                borderBottom: idx < tableRows.length - 1 ? '1px solid #E2E8F0' : 'none',
                background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                fontSize: '13.5px',
                lineHeight: 1.5
              }}
            >
              {/* Left Column: Title */}
              <div style={{
                padding: '11px 16px',
                color: '#2D3748',
                fontWeight: 500,
                borderRight: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center'
              }}>
                {row.title}
              </div>

              {/* Right Column: Clickable Link */}
              <div style={{
                padding: '11px 16px',
                display: 'flex',
                alignItems: 'center'
              }}>
                <span 
                  onClick={() => handleRowClick(row)}
                  style={{
                    color: '#2563EB',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 500
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                >
                  {row.linkText}
                  <ExternalLink size={13} style={{ flexShrink: 0 }} />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 3-Column Feature Cards Matrix matching Screenshot 2 & 3 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '32px',
          alignItems: 'stretch'
        }}>
          
          {/* Card 1: Use of e-Way Bill */}
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              background: '#2C4E86',
              color: '#FFFFFF',
              padding: '11px 18px',
              fontWeight: 700,
              fontSize: '14.5px',
              letterSpacing: '0.2px'
            }}>
              Use of e-Way Bill
            </div>
            <div style={{
              padding: '18px 20px',
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.6,
              flex: 1
            }}>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <li>e-Way Bill is mandatory for Inter-State movement of goods of consignment value exceeding Rs.50,000/- in motorized conveyance.</li>
                <li>Registered GST Taxpayers can register in the e-Way Bill Portal using GSTIN.</li>
                <li>Unregistered Persons/ Transporters can enroll in the e-Way Bill System by providing their PAN and Aadhaar.</li>
                <li>Supplier/ Recipient/ Transporter can generate the e-Way Bill.</li>
                <li>Vehicle number can be entered/updated in PART - B of Form EWB - 01 by those who have generated the e-Way Bill or by the Transporter.</li>
                <li>QR code is provided in the e-Way Bill to facilitate quick verification.</li>
                <li>Certain goods have been exempted from e-Way Bill and the list is available as Annexure to Rule 138 of CGST Rules. e-Way Bill is not required for transport through non-motorized conveyance.</li>
              </ul>
            </div>
          </div>

          {/* Card 2: Modes of Generation */}
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              background: '#2C4E86',
              color: '#FFFFFF',
              padding: '11px 18px',
              fontWeight: 700,
              fontSize: '14.5px',
              letterSpacing: '0.2px'
            }}>
              Modes of Generation
            </div>
            <div style={{
              padding: '18px 20px',
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.6,
              flex: 1
            }}>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <li>
                  Various Modes of Generating e-Way Bill:<br />
                  <strong>a)</strong> Web (Online)<br />
                  <strong>b)</strong> Android App - The IMEI of the phone and the registered mobile number has to be given.<br />
                  <strong>c)</strong> SMS based (through registered Mobile Number).<br />
                  <strong>d)</strong> Excel based upload is provided for bulk generation.
                </li>
                <li>If the e-Way Bill is generated with wrong information it can be cancelled and new e-Way Bill can be generated.</li>
                <li>Provision for Cancellation of e-Way Bill within 24 hours by the person who have generated the e-Way Bill.</li>
                <li>The Recipient can reject the e-Way Bill within 72 hours of generation.</li>
                <li>Alert messages are also issued to the Users through Online and SMS.</li>
              </ul>
            </div>
          </div>

          {/* Card 3: Contents, validity of e-Way Bill */}
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '4px',
            overflow: 'hidden',
            boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              background: '#2C4E86',
              color: '#FFFFFF',
              padding: '11px 18px',
              fontWeight: 700,
              fontSize: '14.5px',
              letterSpacing: '0.2px'
            }}>
              Contents, validity of e-Way Bill
            </div>
            <div style={{
              padding: '18px 20px',
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.6,
              flex: 1
            }}>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <li>Contents of PART - A of the Form EWB - 01 can't be edited or modified once generated. PART - B can be updated with Vehicle details/ RR/Airway Bill etc.</li>
                <li>Consolidated e-Way Bill can be generated for vehicle carrying multiple consignments.</li>
                <li>The Validity of e-Way Bill is fixed as one day for every 200 Kms or part thereof. The validity can be extended online before the expiry.</li>
                <li>The e-Way Bill with consignment should have the latest vehicle number which is carrying the said consignment.</li>
                <li>The Users can create their own masters like the list of Customers, Suppliers, Products, and HSN etc.</li>
                <li>For detailed User Manual, FAQs, CBT, and Legal Provision on e-Way Bill.</li>
              </ul>
            </div>
          </div>

        </div>

        {/* Center Helpdesk Blue Box matching Screenshot 3 */}
        <div style={{
          maxWidth: '560px',
          margin: '24px auto 35px auto',
          background: '#2C4E86',
          color: '#FFFFFF',
          textAlign: 'center',
          padding: '10px 24px',
          fontWeight: 700,
          fontSize: '14.5px',
          borderRadius: '2px',
          letterSpacing: '0.5px',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
        }}>
          Helpdesk : 1800-103-4786
        </div>

      </div>

      {/* Info Modal for User Manual and FAQs */}
      {modalContent && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '600px',
            width: '100%',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              background: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#FFFFFF' }}>
                {modalContent.title}
              </h3>
              <button 
                onClick={() => setModalContent(null)}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: '24px', fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
              {modalContent.modalType === 'faqs' ? (
                <div>
                  <h4 style={{ color: '#0B2E59', margin: '0 0 10px 0' }}>Frequently Asked Questions (FAQs):</h4>
                  <p><strong>Q1: What is an e-Way Bill?</strong><br />An e-Way Bill is an electronic document generated on the GST portal evidencing movement of goods.</p>
                  <p><strong>Q2: When is it mandatory?</strong><br />Whenever there is a movement of goods of consignment value exceeding ₹50,000.</p>
                  <p><strong>Q3: What is the validity period?</strong><br />Validity is 1 day for every 200 km (or part thereof) for normal cargo, and 1 day for every 20 km for Over Dimensional Cargo (ODC).</p>
                </div>
              ) : (
                <div>
                  <h4 style={{ color: '#0B2E59', margin: '0 0 10px 0' }}>User Manual Reference (Form GST EWB-01):</h4>
                  <p>Comprehensive step-by-step guidance on logging into the e-Way Bill portal, generating Part A & Part B, updating vehicle number, and generating consolidated e-Way Bills (Form GST EWB-02).</p>
                  <p>You can also access offline JSON bulk generation tools and API integration specifications for ERPs on <a href="https://ewaybillgst.gov.in" target="_blank" rel="noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>ewaybillgst.gov.in</a>.</p>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button 
                  onClick={() => setModalContent(null)}
                  style={{
                    background: '#2C4E86',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 20px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
