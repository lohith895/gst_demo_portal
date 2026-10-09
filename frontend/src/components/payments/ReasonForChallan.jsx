import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Globe, HelpCircle, Info, X } from 'lucide-react';

export default function ReasonForChallan({ currentTaxpayer, onNavigate, onProceed, initialData }) {
  const [selectedReason, setSelectedReason] = useState(initialData?.reason || ''); // 'monthly' or 'any_other'
  const [financialYear, setFinancialYear] = useState(initialData?.financialYear || '2026-27');
  const [period, setPeriod] = useState(initialData?.period || 'August');
  const [challanType, setChallanType] = useState(initialData?.challanType || ''); // '35_percent' or 'self_assessment'
  const [showLedgerBalance, setShowLedgerBalance] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Check if Proceed is enabled
  const isProceedEnabled = 
    selectedReason === 'any_other' || 
    (selectedReason === 'monthly' && !!challanType);

  const handleProceedClick = () => {
    if (!isProceedEnabled) return;
    onProceed({
      reason: selectedReason,
      reasonLabel: selectedReason === 'any_other' 
        ? 'Any other payment' 
        : 'Monthly payment for quarterly return',
      financialYear,
      period,
      challanType
    });
  };

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 40px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Breadcrumb & Language Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '14px',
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
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => onNavigate && onNavigate('payments')}
            style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Payment
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span style={{ color: '#334155' }}>Reason for challan</span>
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
        padding: '24px 30px',
        minHeight: '480px'
      }}>
        
        {/* Header row: Title on left, Help button on right */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '14px',
          marginBottom: '16px'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 700,
            color: '#1B3F73'
          }}>
            Reason For Challan
          </h2>

          <button
            onClick={() => setShowHelpModal(true)}
            style={{
              backgroundColor: '#1B3F73',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '3px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <span>HELP</span>
            <HelpCircle size={14} />
          </button>
        </div>

        {/* Mandatory Note */}
        <div style={{ textAlign: 'right', marginBottom: '22px', fontSize: '13px' }}>
          <span style={{ color: '#DC2626', fontWeight: 900, marginRight: '4px' }}>●</span>
          <span style={{ color: '#334155', fontStyle: 'italic' }}>indicates mandatory fields</span>
        </div>

        {/* Form Body */}
        <div style={{ marginBottom: '28px' }}>
          
          {/* Reason For Challan selection row */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '18px',
            fontSize: '14px'
          }}>
            <div style={{ width: '220px', fontWeight: 700, color: '#0F172A', paddingTop: '2px' }}>
              Reason For Challan<span style={{ color: '#DC2626' }}>*</span> :
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              {/* Radio 1: Monthly payment for quarterly return */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                color: '#1E293B',
                fontWeight: 500
              }}>
                <input
                  type="radio"
                  name="reasonForChallan"
                  value="monthly"
                  checked={selectedReason === 'monthly'}
                  onChange={() => setSelectedReason('monthly')}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: '#16A34A',
                    cursor: 'pointer'
                  }}
                />
                <span>Monthly payment for quarterly return</span>
              </label>

              {/* Radio 2: Any other payment */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                color: '#1E293B',
                fontWeight: 500
              }}>
                <input
                  type="radio"
                  name="reasonForChallan"
                  value="any_other"
                  checked={selectedReason === 'any_other'}
                  onChange={() => {
                    setSelectedReason('any_other');
                    setChallanType('');
                  }}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: '#16A34A',
                    cursor: 'pointer'
                  }}
                />
                <span>Any other payment</span>
              </label>

            </div>
          </div>

          {/* Conditional Fields when "Monthly payment for quarterly return" is selected (Image 3) */}
          {selectedReason === 'monthly' && (
            <div style={{ paddingLeft: '220px', marginBottom: '20px' }}>
              
              {/* Financial Year & Period Dropdowns */}
              <div style={{ display: 'flex', gap: '28px', marginBottom: '20px', flexWrap: 'wrap' }}>
                
                {/* Financial Year */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                    Financial Year<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={financialYear}
                    onChange={(e) => setFinancialYear(e.target.value)}
                    style={{
                      border: '1px solid #CBD5E1',
                      borderRadius: '3px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      color: '#1E293B',
                      backgroundColor: '#FFFFFF',
                      minWidth: '220px',
                      cursor: 'pointer',
                      outline: 'none'
                    }}
                  >
                    <option value="2026-27">2026-27</option>
                    <option value="2025-26">2025-26</option>
                    <option value="2024-25">2024-25</option>
                  </select>
                </div>

                {/* Period */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                    Period<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    style={{
                      border: '1px solid #CBD5E1',
                      borderRadius: '3px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      color: '#1E293B',
                      backgroundColor: '#FFFFFF',
                      minWidth: '220px',
                      cursor: 'pointer',
                      outline: 'none'
                    }}
                  >
                    <option value="August">August</option>
                    <option value="July">July</option>
                    <option value="September">September</option>
                    <option value="October">October</option>
                    <option value="November">November</option>
                    <option value="December">December</option>
                    <option value="January">January</option>
                    <option value="February">February</option>
                    <option value="March">March</option>
                    <option value="April">April</option>
                    <option value="May">May</option>
                    <option value="June">June</option>
                  </select>
                </div>

              </div>

              {/* Challan Type Radios */}
              <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '18px' }}>
                <div style={{ width: '150px', fontWeight: 700, fontSize: '13px', color: '#0F172A', paddingTop: '2px' }}>
                  Challan Type<span style={{ color: '#DC2626' }}>*</span> :
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px', color: '#1E293B' }}>
                    <input
                      type="radio"
                      name="challanType"
                      value="35_percent"
                      checked={challanType === '35_percent'}
                      onChange={() => setChallanType('35_percent')}
                      style={{
                        width: '17px',
                        height: '17px',
                        accentColor: '#16A34A',
                        cursor: 'pointer'
                      }}
                    />
                    <span>35 % Challan</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px', color: '#1E293B' }}>
                    <input
                      type="radio"
                      name="challanType"
                      value="self_assessment"
                      checked={challanType === 'self_assessment'}
                      onChange={() => setChallanType('self_assessment')}
                      style={{
                        width: '17px',
                        height: '17px',
                        accentColor: '#16A34A',
                        cursor: 'pointer'
                      }}
                    />
                    <span>Challan on self-assessment basis</span>
                  </label>
                </div>
              </div>

              {/* Info banner when 35% Challan is selected */}
              {challanType === '35_percent' && (
                <div style={{
                  backgroundColor: '#E0F2FE',
                  border: '1px solid #BAE6FD',
                  borderRadius: '3px',
                  padding: '10px 14px',
                  color: '#0369A1',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  <Info size={16} color="#0284C7" />
                  <span>
                    As per Law, no interest shall be levied for the selected month if payment is made by 25th of the next month or the extended date, if any
                  </span>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Buttons Row: VIEW LEDGER BALANCE on left, PROCEED on right */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: showLedgerBalance ? '18px' : '28px'
        }}>
          
          {/* Toggle Ledger Balance button */}
          <button
            onClick={() => setShowLedgerBalance(prev => !prev)}
            style={{
              backgroundColor: '#1B3F73',
              color: '#FFFFFF',
              border: showLedgerBalance ? '2px solid #60A5FA' : 'none',
              borderRadius: '3px',
              padding: '8px 16px',
              fontSize: '13px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
          >
            <span>VIEW LEDGER BALANCE</span>
            {showLedgerBalance ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {/* PROCEED button */}
          <button
            onClick={handleProceedClick}
            disabled={!isProceedEnabled}
            style={{
              backgroundColor: isProceedEnabled ? '#1B3F73' : '#BAC7D5',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '3px',
              padding: '8px 28px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: isProceedEnabled ? 'pointer' : 'not-allowed',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
              boxShadow: isProceedEnabled ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
              transition: 'background-color 0.2s ease'
            }}
          >
            PROCEED
          </button>
        </div>

        {/* Ledger Balance Table (Image 2) */}
        {showLedgerBalance && (
          <div style={{
            borderTop: '1px solid #E2E8F0',
            paddingTop: '16px',
            marginBottom: '26px'
          }}>
            <h4 style={{
              margin: '0 0 12px 0',
              fontSize: '14px',
              fontWeight: 700,
              color: '#0F172A'
            }}>
              Ledger Balance as on date : 08-10-2026
            </h4>

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                border: '1px solid #CBD5E1',
                fontSize: '13px'
              }}>
                <thead>
                  {/* Top Header Row */}
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #CBD5E1' }}>
                    <th 
                      rowSpan={1}
                      style={{
                        padding: '10px 14px',
                        textAlign: 'left',
                        fontWeight: 700,
                        color: '#0F172A',
                        borderRight: '1px solid #CBD5E1',
                        width: '26%'
                      }}
                    >
                      Type of Ledger
                    </th>
                    <th 
                      colSpan={5}
                      style={{
                        padding: '10px 14px',
                        textAlign: 'center',
                        fontWeight: 700,
                        color: '#0F172A'
                      }}
                    >
                      Available Balance (₹)
                    </th>
                  </tr>

                  {/* Sub Header Row */}
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ borderRight: '1px solid #CBD5E1' }}></th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#334155', borderRight: '1px solid #E2E8F0', width: '15%' }}>
                      Integrated Tax (₹)
                    </th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#334155', borderRight: '1px solid #E2E8F0', width: '15%' }}>
                      Central Tax (₹)
                    </th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#334155', borderRight: '1px solid #E2E8F0', width: '15%' }}>
                      State Tax (₹)
                    </th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#334155', borderRight: '1px solid #E2E8F0', width: '14%' }}>
                      CESS (₹)
                    </th>
                    <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#334155', width: '15%' }}>
                      Total (₹)
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* Row 1: Electronic Cash Ledger */}
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 500, color: '#1E293B', borderRight: '1px solid #CBD5E1' }}>
                      Electronic Cash Ledger
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span 
                        onClick={() => onNavigate && onNavigate('ledgers', { subTab: 'cash' })}
                        style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
                        onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                        onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                      >
                        0.00
                      </span>
                    </td>
                  </tr>

                  {/* Row 2: Electronic Credit Ledger */}
                  <tr style={{ backgroundColor: '#FFFFFF' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 500, color: '#1E293B', borderRight: '1px solid #CBD5E1' }}>
                      Electronic Credit Ledger
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      20,056.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      34,542.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                      0.00
                    </td>
                    <td style={{ padding: '10px 12px', color: '#1E293B', fontWeight: 500 }}>
                      54,598.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Note section at bottom */}
        <div style={{
          fontSize: '13px',
          color: '#1E293B',
          lineHeight: '1.6',
          marginTop: '16px'
        }}>
          <p style={{ margin: '0 0 8px 0' }}>
            <strong>Note:</strong> For taxpayer filing GSTR-3B on quarterly basis:
          </p>

          <p style={{ margin: '0 0 8px 0' }}>
            1. To make payment for the first (M1) and second (M2) months of the quarter, please select reason as 'Monthly Payment for Quarterly Return' and the relevant period (financial year, month) and choose whether to pay through 35% challan or self-assessment challan.
          </p>

          <p style={{ margin: '0 0 8px 0' }}>
            2. To make payment for the third month of the Quarter (M3), please use 'Create Challan' option in payment Table-6 of Form GSTR-3B Quarterly. An auto-populated challan amounting to liabilities for the quarter net off credit utilization and existing cash balance can be generated and used to offset liabilities.
          </p>

          <p style={{ margin: '0 0 8px 0' }}>
            <span 
              onClick={() => onNavigate && onNavigate('returns')}
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Click here
            </span>{' '}
            for navigation to 'Return Dashboard' and prepare GSTR-3B Quarterly. Filing of GSTR-3B Quarterly available in the third month of the quarter is mandatory.
          </p>

          <p style={{ margin: '0', color: '#64748B' }}>
            *For adding cash to Electronic Cash Ledger, already established procedure may be followed.
          </p>
        </div>

      </div>

      {/* Help Modal */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            width: '90%',
            maxWidth: '650px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#1B3F73',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Help - Reason For Challan</h3>
              <button
                onClick={() => setShowHelpModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px', fontSize: '13.5px', color: '#334155', lineHeight: '1.6', maxHeight: '70vh', overflowY: 'auto' }}>
              <h4 style={{ color: '#1B3F73', marginTop: 0 }}>1. Monthly Payment for Quarterly Return (QRMP Scheme)</h4>
              <p>
                Taxpayers registered under the Quarterly Return Monthly Payment (QRMP) Scheme are required to make monthly tax deposits for the first two months (M1 & M2) of each quarter.
              </p>
              <ul style={{ paddingLeft: '20px' }}>
                <li><strong>35% Challan (Fixed Sum Method):</strong> An auto-generated challan pre-filling 35% of the tax paid in cash in the previous quarterly return or 100% of tax paid in cash in the preceding month. No interest is charged if deposited by the 25th of the succeeding month.</li>
                <li><strong>Self-Assessment Basis:</strong> Allows the taxpayer to assess actual tax liability on outward supplies net of available input tax credit for that specific month.</li>
              </ul>

              <h4 style={{ color: '#1B3F73', marginTop: '16px' }}>2. Any Other Payment</h4>
              <p>
                Select this option for regular monthly filers, voluntary deposits into the Electronic Cash Ledger, demand settlement (DRC-03), advance payments, or liability discharge outside the QRMP monthly scheme.
              </p>

              <h4 style={{ color: '#1B3F73', marginTop: '16px' }}>3. Electronic Cash & Credit Ledgers</h4>
              <p>
                Use the <strong>VIEW LEDGER BALANCE</strong> button to inspect your current cash and credit ledger balances before generating a challan to avoid unnecessary deposits.
              </p>
            </div>

            <div style={{ padding: '12px 20px', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', textAlign: 'right' }}>
              <button
                onClick={() => setShowHelpModal(false)}
                style={{
                  backgroundColor: '#1B3F73',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '6px 18px',
                  fontSize: '13px',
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
