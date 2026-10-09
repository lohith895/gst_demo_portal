import React, { useState } from 'react';
import { Globe, Download, FileText, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function AnnualReturnModule({ currentTaxpayer, onNavigate }) {
  const [financialYear, setFinancialYear] = useState('2025-26');
  const [hasSearched, setHasSearched] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showNilQuestionnaire, setShowNilQuestionnaire] = useState(false);
  const [isNilReturn, setIsNilReturn] = useState('No');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
  };

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 40px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 999999,
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMessage}</span>
        </div>
      )}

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
            style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>
          <span style={{ color: '#475569', fontWeight: 500 }}>Annual Return</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', fontSize: '13px' }}>
          <Globe size={15} color="#1E293B" />
          <span>English</span>
        </div>
      </div>

      {/* Main Content Box */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #CBD5E1',
        borderRadius: '2px',
        padding: '24px 28px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>

        {/* Header Title with Mandatory Indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '14px',
          marginBottom: '20px'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 600,
            color: '#1E293B'
          }}>
            File Annual Returns
          </h2>
          <div style={{
            fontSize: '12.5px',
            color: '#212529',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#EF4444', fontSize: '16px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>
        </div>

        {/* Search Bar matching Image 1 */}
        <form onSubmit={handleSearch} style={{ marginBottom: hasSearched ? '24px' : '10px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '18px', flexWrap: 'wrap' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                color: '#212529',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Financial Year<span style={{ color: '#EF4444', marginLeft: '3px' }}>•</span>
              </label>
              <select
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                style={{
                  width: '280px',
                  padding: '7px 10px',
                  fontSize: '13.5px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#212529',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
                <option value="2022-23">2022-23</option>
                <option value="2021-22">2021-22</option>
              </select>
            </div>

            <button
              type="submit"
              style={{
                background: '#234982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 28px',
                fontSize: '13px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px',
                height: '35px'
              }}
            >
              SEARCH
            </button>
          </div>
        </form>

        {/* ========================================================================= */}
        {/* SEARCH RESULTS: EXACT IMAGE 2 & IMAGE 3 */}
        {/* ========================================================================= */}
        {hasSearched && (
          <div style={{ marginTop: '24px' }}>

            {/* 1. HELP BOX matching Image 2 */}
            <div style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '2px',
              padding: '18px 24px',
              marginBottom: '20px',
              fontSize: '12.5px',
              color: '#0F172A',
              lineHeight: '1.65'
            }}>
              <h3 style={{
                textAlign: 'center',
                margin: '0 0 14px 0',
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#0F172A',
                textDecoration: 'underline'
              }}>
                Help
              </h3>

              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 700 }}>1. NIL</span> GSTR-9 RETURN can be filed, if you have:
                <ul style={{ margin: '6px 0 6px 20px', padding: 0, listStyleType: 'disc' }}>
                  <li>Not made any outward supply (commonly known as sale); AND</li>
                  <li>Not received any inward supplies (commonly known as purchase) of goods/services; AND</li>
                  <li>No liability of any kind; AND</li>
                  <li>Not claimed any Credit during the Financial Year; AND</li>
                  <li>Not received any order creating demand; AND</li>
                  <li>Not claimed any refund.</li>
                </ul>
                <div style={{ marginLeft: '16px', fontStyle: 'italic', color: '#334155' }}>
                  during the Financial Year
                </div>
              </div>

              <div style={{ marginBottom: '6px' }}>
                <strong>2.</strong> GSTR-9 can be filed online. It can also be prepared on Offline tool and then uploaded on the Portal and filed.
              </div>

              <div style={{ marginBottom: '6px' }}>
                <strong>3.</strong> Annual return in Form GSTR-9 is required to be filed by every taxpayer registered as normal taxpayer during the relevant financial year unless exempted by Government through notification.
              </div>

              <div style={{ marginBottom: '6px' }}>
                <strong>4.</strong> All applicable statements of Forms GSTR-1/IFF and returns in Form GSTR-3B of the financial year should have been filed before filing GSTR-9.
              </div>

              <div>
                <strong>5.</strong> In case, you are required to file GSTR-9C (Reconciliation statement and Certification), the same shall be enabled on the dashboard post filing of GSTR-9.
              </div>
            </div>

            {/* 2. PINK / RED STATUTORY WARNING CALLOUT matching Image 2 */}
            <div style={{
              backgroundColor: '#FDF2F2',
              border: '1px solid #FECACA',
              borderRadius: '2px',
              padding: '14px 20px',
              marginBottom: '24px',
              color: '#991B1B',
              fontSize: '12px',
              lineHeight: '1.6'
            }}>
              <div>1. Annual return in Form GSTR-9 once filed cannot be revised.</div>
              <div>2. Computation of ITC has been made based on GSTR-1/IFF/GSTR-5 filed by your corresponding suppliers upto 30/11/2025. GSTR-1/IFF/GSTR-5 filed after the updation date will be covered in the next updation.</div>
            </div>

            {/* 3. TWO TILE CARDS SIDE BY SIDE matching Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 340px))',
              gap: '24px',
              marginBottom: '32px'
            }}>

              {/* Card 1: Annual Return GSTR-9 */}
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}>
                <div style={{
                  backgroundColor: '#234982',
                  color: '#FFFFFF',
                  padding: '14px 16px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>Annual Return</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px' }}>GSTR-9</div>
                </div>

                <div style={{ minHeight: '65px', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {/* Empty body matching screenshot */}
                </div>

                <div style={{
                  display: 'flex',
                  gap: '8px',
                  padding: '10px 14px',
                  borderTop: '1px solid #F1F5F9'
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNilQuestionnaire(true);
                      showToast('Opening GSTR-9 Preparation Workspace...');
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: '#234982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '7px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.2px',
                      textTransform: 'uppercase'
                    }}
                  >
                    PREPARE-ONLINE
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      showToast('GSTR-9 Offline JSON Template downloaded.');
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: '#234982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '7px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.2px',
                      textTransform: 'uppercase'
                    }}
                  >
                    PREPARE OFFLINE
                  </button>
                </div>
              </div>

              {/* Card 2: Reconciliation Statement GSTR-9C */}
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}>
                <div style={{
                  backgroundColor: '#234982',
                  color: '#FFFFFF',
                  padding: '14px 16px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>Reconciliation Statement</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '2px' }}>GSTR-9C</div>
                </div>

                <div style={{ minHeight: '65px', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#008080',
                    textAlign: 'center'
                  }}>
                    Due Date - 31/12/2025
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '8px',
                  padding: '10px 14px',
                  borderTop: '1px solid #F1F5F9'
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      showToast('Initiating Form GSTR-9C filing...');
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: '#234982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '7px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.2px',
                      textTransform: 'uppercase'
                    }}
                  >
                    INITIATE-FILING
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      showToast('GSTR-9C Offline JSON Template downloaded.');
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: '#234982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '7px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.2px',
                      textTransform: 'uppercase'
                    }}
                  >
                    PREPARE OFFLINE
                  </button>
                </div>
              </div>

            </div>

            {/* 4. IMPORTANT MESSAGE BOX matching Image 2 & Image 3 */}
            <div style={{
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              {/* Blue Header Banner */}
              <div style={{
                backgroundColor: '#2B78C5',
                color: '#FFFFFF',
                padding: '9px 16px',
                textAlign: 'center',
                fontSize: '13.5px',
                fontWeight: 600,
                letterSpacing: '0.2px'
              }}>
                Important Message
              </div>

              {/* Body Content */}
              <div style={{
                padding: '20px 24px',
                fontSize: '12.5px',
                color: '#212529',
                lineHeight: '1.65'
              }}>

                {/* Section A: Prepare Online */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>
                    Prepare Online:-
                  </div>
                  <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                    Steps to be taken:
                  </div>
                  <ul style={{ margin: '0 0 0 20px', padding: 0, listStyleType: 'disc' }}>
                    <li style={{ marginBottom: '4px' }}>
                      Click on <strong>Prepare Online</strong>;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Select from the questionnaire page, whether you wish to file NIL Annual return;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      You may download the draft of system generated GSTR-9, annual summary of GSTR-1/GSTR-1A/IFF and annual summary of GSTR-3B from GSTR-9 dashboard for reference.
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      If number of records/lines are less than or equal to 500 records per table in Table 17 and Table 18, then you may use the online facility;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Fill in the details in different tables and click on <strong>Compute Liabilities</strong>; and
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Click on <strong>Proceed to file</strong> and <strong>File GSTR-9</strong> with DSC/EVC.
                    </li>
                    <li>
                      Additional liability, if any, declared in this return can be paid through Form GST DRC-03 by selecting as <strong>Annual Return</strong> from the cause of payment dropdown in the said form.
                    </li>
                  </ul>
                </div>

                {/* Section B: Prepare Offline */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>
                    Prepare Offline:-
                  </div>
                  <div style={{ fontWeight: 700, marginBottom: '6px', lineHeight: '1.5' }}>
                    If number of records/lines either in Table-17 or Table-18 are more than 500 records per table, then you should prepare your return by using the offline utility only and the same can be subsequently uploaded on Common Portal.
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    You can download the GSTR-9 offline tool from the <strong>Downloads</strong> section in the pre-login page on the portal and install it on your computer.
                  </div>
                  <ul style={{ margin: '0 0 0 20px', padding: 0, listStyleType: 'disc' }}>
                    <li style={{ marginBottom: '4px' }}>
                      Click on <strong>Prepare Offline</strong>;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Click on <strong>Download</strong> to download auto-drafted GSTR-9 details, if any;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Import downloaded json into offline tool;
                    </li>
                    <li style={{ marginBottom: '4px' }}>
                      Follow instructions in <strong>GSTR-9 offline tool</strong> to add details and generate JSON file for upload; and
                    </li>
                    <li>
                      Click on <strong>Upload</strong> to upload JSON file and file the return with the help of instruction available on GSTR-9 dashboard.
                    </li>
                  </ul>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>

      {/* Optional NIL Return Questionnaire Modal */}
      {showNilQuestionnaire && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '560px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#234982',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontWeight: 700, fontSize: '14.5px' }}>GSTR-9 Online Questionnaire</span>
              <span 
                onClick={() => setShowNilQuestionnaire(false)}
                style={{ cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}
              >
                ✕
              </span>
            </div>

            <div style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: '13.5px', color: '#1E293B', marginBottom: '14px', fontWeight: 600 }}>
                Do you want to file Nil return?
              </div>
              <div style={{ display: 'flex', gap: '24px', marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13.5px' }}>
                  <input 
                    type="radio" 
                    name="nilOption" 
                    value="Yes" 
                    checked={isNilReturn === 'Yes'} 
                    onChange={() => setIsNilReturn('Yes')} 
                  />
                  <span>Yes</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13.5px' }}>
                  <input 
                    type="radio" 
                    name="nilOption" 
                    value="No" 
                    checked={isNilReturn === 'No'} 
                    onChange={() => setIsNilReturn('No')} 
                  />
                  <span>No</span>
                </label>
              </div>

              {isNilReturn === 'Yes' && (
                <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', fontSize: '12px', color: '#1E3A8A', marginBottom: '18px' }}>
                  By selecting Yes, you confirm that you have not made any outward supply, received any inward supplies, have no liability, and have not claimed any ITC or refund for FY {financialYear}.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowNilQuestionnaire(false)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#234982',
                    border: '1px solid #234982',
                    padding: '6px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNilQuestionnaire(false);
                    showToast(isNilReturn === 'Yes' ? 'Nil GSTR-9 Ready for Declaration & Verification.' : 'GSTR-9 Online Form Loaded with 19 Tables.');
                  }}
                  style={{
                    backgroundColor: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '6px 20px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  NEXT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
