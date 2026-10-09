import React, { useState } from 'react';
import { 
  Globe, 
  RotateCw, 
  Download, 
  Info, 
  HelpCircle, 
  ChevronRight, 
  CheckCircle2, 
  FileText,
  X 
} from 'lucide-react';

export default function Gstr3bDashboard({
  currentTaxpayer,
  period = 'June',
  financialYear = '2026-27',
  onBack,
  onNavigate,
  initialShowSummaryModal = true
}) {
  const [showSummaryModal, setShowSummaryModal] = useState(initialShowSummaryModal);
  const [showFacilitationModal, setShowFacilitationModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSaveBanner, setShowSaveBanner] = useState(true);

  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  // Dynamic GSTR-3B due date (20th of the succeeding month)
  const getDueDate = (m) => {
    const dueMap = {
      'April': '20/05/2026',
      'May': '20/06/2026',
      'June': '20/07/2026',
      'July': '20/08/2026',
      'August': '20/09/2026',
      'September': '20/10/2026',
      'October': '20/11/2026',
      'November': '20/12/2026',
      'December': '20/01/2027',
      'January': '20/02/2027',
      'February': '20/03/2027',
      'March': '20/04/2027'
    };
    return dueMap[m] || '20/07/2026';
  };

  // Dynamic figures for GSTR-3B tiles matching Image 3
  const getPeriodData = (m) => {
    const dataMap = {
      'September': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' },
        tile61: null
      },
      'August': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' },
        tile61: null
      },
      'July': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' },
        tile61: null
      },
      'June': {
        status: 'Filed',
        tile31: { igst: '7,862.87', cgst: '36,493.25', sgst: '36,493.25', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '34,535.43', cgst: '3,557.22', sgst: '3,557.22', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '784.64', sgst: '825.83', cess: '0.00' },
        tile61: { balance: '0.00', cash: '40,811.00', credit: '41,649.00' }
      },
      'May': {
        status: 'Filed',
        tile31: { igst: '5,420.00', cgst: '28,100.00', sgst: '28,100.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '22,150.00', cgst: '2,450.00', sgst: '2,450.00', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile61: { balance: '0.00', cash: '31,800.00', credit: '27,050.00' }
      },
      'April': {
        status: 'Filed',
        tile31: { igst: '4,200.00', cgst: '22,400.00', sgst: '22,400.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '18,900.00', cgst: '1,980.00', sgst: '1,980.00', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile61: { balance: '0.00', cash: '25,800.00', credit: '22,860.00' }
      }
    };
    return dataMap[m] || dataMap['September'];
  };

  const returnData = getPeriodData(period);
  const isNotFiled = returnData.status === 'Not Filed';

  // File download simulation
  const handleDownloadFiledReturn = () => {
    const summaryText = `FORM GSTR-3B - FILED RETURN DETAILS\n` +
      `GSTIN: ${gstin}\n` +
      `Legal Name: ${legalName}\n` +
      `Financial Year: ${financialYear}\n` +
      `Return Period: ${period}\n` +
      `Status: Filed\n` +
      `Due Date: ${getDueDate(period)}\n\n` +
      `3.1 Outward & Reverse Charge Supplies: IGST ₹${returnData.tile31.igst}, CGST ₹${returnData.tile31.cgst}, SGST ₹${returnData.tile31.sgst}\n` +
      `4. Eligible ITC: IGST ₹${returnData.tile4.igst}, CGST ₹${returnData.tile4.cgst}, SGST ₹${returnData.tile4.sgst}\n` +
      `5.1 Interest & Late Fee: CGST ₹${returnData.tile51.cgst}, SGST ₹${returnData.tile51.sgst}\n` +
      `6.1 Payment of Tax: Cash ₹${returnData.tile61.cash}, Credit ₹${returnData.tile61.credit}\n`;

    const blob = new Blob([summaryText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSTR3B_Filed_${period}_${financialYear}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDraft = () => {
    const draftText = `DRAFT FORM GSTR-3B\n` +
      `GSTIN: ${gstin}\n` +
      `Legal Name: ${legalName}\n` +
      `Financial Year: ${financialYear}\n` +
      `Return Period: ${period}\n` +
      `Status: Not Filed\n` +
      `Due Date: ${getDueDate(period)}\n\n` +
      `3.1 Outward supplies: IGST ₹${returnData.tile31.igst}, CGST ₹${returnData.tile31.cgst}, SGST ₹${returnData.tile31.sgst}\n` +
      `5.1 Interest & Late Fee: CGST ₹${returnData.tile51.cgst}, SGST ₹${returnData.tile51.sgst}\n`;

    const blob = new Blob([draftText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSTR3B_Draft_${period}_${financialYear}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSystemGenerated = () => {
    const systemText = `SYSTEM GENERATED SUMMARY FOR GSTR-3B\n` +
      `GSTIN: ${gstin}\n` +
      `Legal Name: ${legalName}\n` +
      `Return Period: ${period} ${financialYear}\n\n` +
      `Table 3.1 & 3.2 Liability: Generated from GSTR-1/1A (Filed: Yes)\n` +
      `Table 3.1(d) Reverse Charge: Generated from GSTR-2B (Generated: Yes)\n` +
      `Table 4 Eligible ITC: Generated from GSTR-2B (Generated: Yes)\n`;

    const blob = new Blob([systemText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSTR3B_SystemGenerated_${period}_${financialYear}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Top Breadcrumb & Language Bar matching Image 3 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          fontSize: '13px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : onBack()}
              style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}
            >
              Dashboard
            </span>
            <span style={{ color: '#94A3B8' }}>&gt;</span>
            <span 
              onClick={() => onNavigate ? onNavigate('file_returns') : onBack()}
              style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}
            >
              Returns
            </span>
            <span style={{ color: '#94A3B8' }}>&gt;</span>
            <span style={{ color: '#334155', fontWeight: 600 }}>GSTR-3B</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontSize: '13px' }}>
            <Globe size={15} color="#475569" />
            <span>English</span>
          </div>
        </div>

        {/* Title Header Row matching Image 3 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px'
        }}>
          <h2 style={{
            fontSize: '16.5px',
            fontWeight: 700,
            color: '#1E293B',
            margin: 0
          }}>
            GSTR-3B - Monthly Return
          </h2>

          <div>
            <span 
              onClick={() => setShowFacilitationModal(true)}
              style={{
                fontSize: '13px',
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <span>Facilitation in filing GSTR-3B</span>
              <RotateCw size={13} color="#2563EB" />
            </span>
          </div>
        </div>

        {/* Taxpayer Information Card matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '14px 20px',
          marginBottom: '16px',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '8px 24px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>Legal Name - </span>
                <span>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Return Period - </span>
                <span>{period}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>Status - </span>
                <span>{returnData.status}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Due Date - </span>
                <span>{getDueDate(period)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Help Notice Card matching Image 3 */}
        {isNotFiled && (
          <div style={{
            backgroundColor: '#FFFDE7',
            border: '1px solid #FEF08A',
            borderRadius: '2px',
            padding: '12px 18px',
            marginBottom: '14px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13px', marginBottom: '6px', color: '#1E293B' }}>
              Help
            </div>
            <p style={{ margin: 0, lineHeight: 1.55, textAlign: 'left', color: '#334155' }}>
              Please click on a box (tile) and enter relevant details therein. Save and click on the next box to enter relevant details. Once you have filled up the information relating to a tile, you will see gross (summary) figures on the tiles. You can view the preview by clicking on Preview button. You can click on Back button to go to previous screen anytime. Data saved by you will not be deleted.
            </p>
          </div>
        )}

        {/* Green Last Save banner matching Image 3 */}
        {isNotFiled && showSaveBanner && (
          <div style={{
            backgroundColor: '#E8F5E9',
            border: '1px solid #C8E6C9',
            borderRadius: '2px',
            padding: '10px 18px',
            marginBottom: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px',
            color: '#2E7D32'
          }}>
            <span>Last Save request has been processed successfully.</span>
            <button
              type="button"
              onClick={() => setShowSaveBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#2E7D32',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Helper Links Row matching Image 3 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '18px',
          fontSize: '12.5px'
        }}>
          <div>
            <span 
              onClick={() => setShowSummaryModal(true)}
              style={{
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 600,
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Click here
            </span>
            <span style={{ color: '#1E293B', marginLeft: '4px' }}>
              for system generated summary status for GSTR-3B.
            </span>
          </div>

          <div>
            <span 
              onClick={() => setShowHelpModal(true)}
              style={{
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500,
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Help Manual
            </span>
          </div>
        </div>

        {/* 7 GSTR-3B Table Tiles Grid matching Image 3 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '18px',
          marginBottom: '20px'
        }}>
          {/* TILE 1: Table 3.1 Tax on outward and reverse charge inward supplies */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.1 Tax on outward and reverse charge inward supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile31.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile31.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile31.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile31.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 2: Table 3.1.1 Supplies notified under section 9(5) */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.1.1 Supplies notified under section 9(5) of the CGST Act, 2017
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile311.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile311.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile311.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile311.cess}</div>
                </div>
              </div>
            </div>
            {isNotFiled && (
              <div style={{
                backgroundColor: '#1E293B',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 600,
                padding: '4px 8px',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px'
              }}>
                <span>Values of exempt, nil-rated and non-GST inward supplies</span>
                <span style={{ fontSize: '9px' }}>&#9660;</span>
              </div>
            )}
          </div>

          {/* TILE 3: Table 3.2 Inter-state supplies */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.2 Inter-state supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Taxable Value</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile32.taxable}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile32.igst}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 4: Table 4. Eligible ITC */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              4. Eligible ITC
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile4.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile4.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile4.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile4.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 5: Table 5. Exempt, nil and Non GST inward supplies */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              5. Exempt, nil and Non GST inward supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Inter-state supplies</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile5.interstate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Intra-state supplies</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile5.intrastate}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 6: Table 5.1 Interest and Late fee for previous tax period */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#133863',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              5.1 Interest and Late fee for previous tax period
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile51.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile51.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile51.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile51.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 7: Table 6.1 Payment of tax (Only for Filed returns) */}
          {!isNotFiled && returnData.tile61 && (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{
                backgroundColor: '#133863',
                color: '#FFFFFF',
                padding: '10px 14px',
                fontSize: '13px',
                fontWeight: 700,
                minHeight: '44px',
                display: 'flex',
                alignItems: 'center'
              }}>
                6.1 Payment of tax
              </div>
              <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Balance Liability</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile61.balance}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Paid through Cash</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile61.cash}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Paid through Credit</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{returnData.tile61.credit}</div>
                  </div>
                  <div></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Important Message Box matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #60A5FA',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '26px'
        }}>
          <div style={{
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            padding: '7px 14px',
            textAlign: 'center',
            fontSize: '13px',
            fontWeight: 700
          }}>
            Important Message
          </div>
          <div style={{
            padding: '14px 20px',
            fontSize: '12px',
            lineHeight: 1.65,
            color: '#1E293B'
          }}>
            <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
              Once you have filled the relevant tables, please follow the following steps for filing:-
            </p>
            <ul style={{ margin: 0, paddingLeft: '18px', listStyleType: 'disc' }}>
              <li style={{ marginBottom: '4px' }}>Please click on 'Save GSTR3B' on the summary page.</li>
              <li style={{ marginBottom: '4px' }}>You may download and preview/save the draft GSTR-3B.</li>
              <li style={{ marginBottom: '4px' }}>Click on 'Proceed to payment' to offset your liabilities.</li>
              <li style={{ marginBottom: '4px' }}>In case of insufficient cash balance to set off the liabilities, challan creation facility has been provided on the same screen.</li>
              <li>After setting off liabilities, GSTR-3B can be filed by attaching DSC/EVC.</li>
            </ul>
          </div>
        </div>

        {/* Action Buttons at Bottom matching Image 3 */}
        {isNotFiled ? (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            {/* Left Buttons matching Image 3 */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={onBack}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '7px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                BACK
              </button>

              <button
                type="button"
                onClick={handleDownloadSystemGenerated}
                style={{
                  backgroundColor: '#D9534F',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#C9302C'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#D9534F'}
              >
                SYSTEM GENERATED GSTR-3B
              </button>
            </div>

            {/* Right Buttons matching Image 3 */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowSaveBanner(true);
                  alert('Last Save request has been processed successfully.');
                }}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                SAVE GSTR3B
              </button>

              <button
                type="button"
                onClick={handleDownloadDraft}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                PREVIEW DRAFT GSTR-3B
              </button>

              <button
                type="button"
                onClick={() => {
                  alert('Proceeding to payment to offset your liabilities.');
                }}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                PROCEED TO PAYMENT
              </button>
            </div>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '8px 26px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              disabled
              style={{
                backgroundColor: '#CBD5E1',
                color: '#94A3B8',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed'
              }}
            >
              SAVE GSTR3B
            </button>

            <button
              type="button"
              onClick={handleDownloadFiledReturn}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              DOWNLOAD FILED GSTR-3B
            </button>

            <button
              type="button"
              onClick={handleDownloadSystemGenerated}
              style={{
                backgroundColor: '#D9534F',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#C9302C'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#D9534F'}
            >
              SYSTEM GENERATED GSTR-3B
            </button>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL POPUP: System Generated Summary for GSTR-3B (Matching Image 2) */}
      {/* ========================================================================= */}
      {showSummaryModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '920px',
            padding: '22px 24px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            {/* Modal Title matching Image 2 */}
            <h3 style={{
              fontSize: '14.5px',
              fontWeight: 600,
              color: '#1E293B',
              margin: '0 0 14px 0'
            }}>
              System generated summary for GSTR-3B:
            </h3>

            {/* Modal Table matching Image 2 */}
            <div style={{
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '140px', fontWeight: 700, color: '#1E293B' }}>
                      GSTR-3B Table
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '100px', fontWeight: 700, color: '#1E293B' }}>
                      Source Form
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '90px', fontWeight: 700, color: '#1E293B' }}>
                      Form status
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '100px', fontWeight: 700, color: '#1E293B' }}>
                      Summary status
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>
                      Advisory
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {isNotFiled ? (
                    <>
                      {/* Row 1 matching Image 2 */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          3.1(a, b, c, e), 3.1.1 and 3.2 Liability
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-1/1A
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Filed
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Yes
                        </td>
                        {/* Advisory rowSpan={3} matching Image 2 */}
                        <td 
                          rowSpan={3} 
                          style={{ 
                            padding: '16px 18px', 
                            verticalAlign: 'top', 
                            fontSize: '12px', 
                            lineHeight: 1.55, 
                            color: '#1E293B',
                            textAlign: 'left'
                          }}
                        >
                          System has generated summary of Table 3.1 (a, b, c, e), 3.1.1 and Table 3.2 of FORM GSTR-3B based on your GSTR-1/1A filed by you for the current tax period. System has not generated summary of Table 3.1(d) and Table 4 of FORM GSTR-3B based on your GSTR-2B, as the same is not yet generated for the current return period. To view the system generated details, you may click on System generated PDF button available in the GSTR-3B dashboard page. You may continue to save or file your FORM GSTR-3B. If error persists, quote error number &lt;RT-R2BR3B-1104&gt; when you contact customer care for quick resolution.
                        </td>
                      </tr>

                      {/* Row 2 matching Image 2 */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          3.1(d) Reverse Charge
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-2B
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#F8BBD0', color: '#1E293B' }}>
                          Not Generated
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#F8BBD0', color: '#1E293B' }}>
                          No
                        </td>
                      </tr>

                      {/* Row 3 matching Image 2 */}
                      <tr>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          4A(1, 3, 4, 5), 4D(2) Input Tax Credit
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-2B
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#F8BBD0', color: '#1E293B' }}>
                          Not Generated
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#F8BBD0', color: '#1E293B' }}>
                          No
                        </td>
                      </tr>
                    </>
                  ) : (
                    <>
                      {/* Row 1 for Filed returns */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          3.1(a, b, c, e), 3.1.1 and 3.2 Liability
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-1/1A
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Filed
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Yes
                        </td>
                        <td 
                          rowSpan={3} 
                          style={{ 
                            padding: '16px 18px', 
                            verticalAlign: 'top', 
                            fontSize: '12px', 
                            lineHeight: 1.55, 
                            color: '#1E293B',
                            textAlign: 'left'
                          }}
                        >
                          System has generated summary of Table 3.1 (a, b, c, e), 3.1.1 and Table 3.2 of FORM GSTR-3B based on your GSTR-1/1A filed by you for the current return period. System has generated summary of Table 3.1(d) and Table 4 of FORM GSTR-3B based on your GSTR-2B generated for the current return period. To view the system generated details, you may click on System generated PDF button available in the GSTR-3B dashboard page. You may continue to save or file your FORM GSTR-3B.
                        </td>
                      </tr>

                      {/* Row 2 for Filed returns */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          3.1(d) Reverse Charge
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-2B
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Generated
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Yes
                        </td>
                      </tr>

                      {/* Row 3 for Filed returns */}
                      <tr>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                          4A(1, 3, 4, 5), 4D(2) Input Tax Credit
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                          GSTR-2B
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Generated
                        </td>
                        <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                          Yes
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* Close Button matching Image 2 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '7px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#FFFFFF';
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Facilitation modal */}
      {showFacilitationModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '560px',
            padding: '20px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 12px 0' }}>
              Facilitation in Filing GSTR-3B
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#475569', margin: '0 0 16px 0' }}>
              Auto-population of liabilities from GSTR-1/1A and input tax credit from GSTR-2B facilitates accurate filing of GSTR-3B and prevents tax mismatch advisories under Rule 88C and Rule 88D.
            </p>
            <div style={{ textAlign: 'right' }}>
              <button 
                type="button" 
                onClick={() => setShowFacilitationModal(false)}
                style={{ backgroundColor: '#204982', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '560px',
            padding: '20px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 12px 0' }}>
              GSTR-3B Help Manual
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#475569', margin: '0 0 16px 0' }}>
              Table 3.1 captures taxable supplies and tax payable. Table 4 reflects eligible ITC. Table 5.1 calculates statutory interest and late fees. Table 6.1 displays tax liability offset via Electronic Cash & Credit Ledgers.
            </p>
            <div style={{ textAlign: 'right' }}>
              <button 
                type="button" 
                onClick={() => setShowHelpModal(false)}
                style={{ backgroundColor: '#204982', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
