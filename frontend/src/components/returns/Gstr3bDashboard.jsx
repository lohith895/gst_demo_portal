import React, { useState, useEffect } from 'react';
import { 
  RotateCw, 
  X, 
  Info,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  getGstr2bComputedData, 
  normalizeMonthName, 
  getMonthCode 
} from '../../services/returnsFilingState';

export default function Gstr3bDashboard({
  currentTaxpayer,
  period = 'September',
  financialYear = '2026-27',
  onBack,
  onNavigate,
  initialShowSummaryModal = false
}) {
  const [showSummaryModal, setShowSummaryModal] = useState(initialShowSummaryModal);
  const [showFacilitationModal, setShowFacilitationModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSaveBanner, setShowSaveBanner] = useState(true);
  const [activeTileDetail, setActiveTileDetail] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Dynamic taxpayer identity
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  // Dynamic GSTR-3B statutory due date (20th of the succeeding month)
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
    return dueMap[m] || '20/10/2026';
  };

  const normPeriod = normalizeMonthName(period);
  const periodCode = getMonthCode(normPeriod);

  const [reconData, setReconData] = useState(null);
  const [outwardLiability, setOutwardLiability] = useState(null);

  useEffect(() => {
    // 1. Fetch dynamic GSTR-2B reconciliation / ITC data for this taxpayer
    api.getImsGstr2bReconciliation(gstin, periodCode)
      .then(data => {
        if (data) setReconData(data);
      })
      .catch(err => {
        console.warn('GSTR-2B reconciliation fetch notice:', err.message);
      });

    // 2. Fetch dynamic GSTR-1 outward invoices
    api.getGstr1Invoices(gstin, periodCode)
      .then(invoices => {
        if (Array.isArray(invoices) && invoices.length > 0) {
          const sum = invoices.reduce((acc, inv) => {
            acc.igst += Number(inv.igst || 0);
            acc.cgst += Number(inv.cgst || 0);
            acc.sgst += Number(inv.sgst || 0);
            acc.cess += Number(inv.cess || 0);
            return acc;
          }, { igst: 0, cgst: 0, sgst: 0, cess: 0 });
          setOutwardLiability(sum);
        }
      })
      .catch(() => {});
  }, [gstin, periodCode]);

  const formatAmount = (num, fallback = '0.00') => {
    if (num === undefined || num === null || isNaN(num)) return fallback;
    return Number(num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Base dynamic period data
  const getPeriodData = (m) => {
    const dataMap = {
      'September': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '6,609.62', cgst: '6,709.21', sgst: '6,709.21', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' }
      },
      'August': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '6,609.62', cgst: '6,709.21', sgst: '6,709.21', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' }
      },
      'October': {
        status: 'Not Filed',
        tile31: { igst: '1,342.37', cgst: '23,490.00', sgst: '23,490.00', cess: '0.00' },
        tile311: { igst: '0.00', cgst: '0.00', sgst: '0.00', cess: '0.00' },
        tile32: { taxable: '0.00', igst: '0.00' },
        tile4: { igst: '6,609.62', cgst: '6,709.21', sgst: '6,709.21', cess: '0.00' },
        tile5: { interstate: '0.00', intrastate: '0.00' },
        tile51: { igst: '0.00', cgst: '37.16', sgst: '41.35', cess: '0.00' }
      }
    };
    return dataMap[m] || dataMap['September'];
  };

  const returnData = getPeriodData(period);
  const computed2b = getGstr2bComputedData(normPeriod, gstin);

  // Dynamic Tile 4: Eligible ITC directly linked with GSTR-2B data
  const dynamicTile4 = {
    igst: reconData?.eligibleItcIgst != null 
      ? formatAmount(reconData.eligibleItcIgst)
      : (computed2b?.eligibleIgst != null 
          ? formatAmount(computed2b.eligibleIgst) 
          : returnData.tile4.igst),
    cgst: reconData?.eligibleItcCgst != null 
      ? formatAmount(reconData.eligibleItcCgst)
      : (computed2b?.eligibleCgst != null 
          ? formatAmount(computed2b.eligibleCgst) 
          : returnData.tile4.cgst),
    sgst: reconData?.eligibleItcSgst != null 
      ? formatAmount(reconData.eligibleItcSgst)
      : (computed2b?.eligibleSgst != null 
          ? formatAmount(computed2b.eligibleSgst) 
          : returnData.tile4.sgst),
    cess: reconData?.eligibleItcCess != null 
      ? formatAmount(reconData.eligibleItcCess)
      : (computed2b?.eligibleCess != null 
          ? formatAmount(computed2b.eligibleCess) 
          : returnData.tile4.cess)
  };

  // Dynamic Tile 3.1: Outward Tax Liability from GSTR-1
  const dynamicTile31 = {
    igst: outwardLiability 
      ? formatAmount(outwardLiability.igst)
      : returnData.tile31.igst,
    cgst: outwardLiability 
      ? formatAmount(outwardLiability.cgst)
      : returnData.tile31.cgst,
    sgst: outwardLiability 
      ? formatAmount(outwardLiability.sgst)
      : returnData.tile31.sgst,
    cess: outwardLiability 
      ? formatAmount(outwardLiability.cess)
      : returnData.tile31.cess
  };

  const isNotFiled = returnData.status === 'Not Filed';

  // File download handlers
  const handleDownloadDraft = () => {
    const draftText = `DRAFT FORM GSTR-3B\n` +
      `GSTIN: ${gstin}\n` +
      `Legal Name: ${legalName}\n` +
      `Financial Year: ${financialYear}\n` +
      `Return Period: ${period}\n` +
      `Status: Not Filed\n` +
      `Due Date: ${getDueDate(period)}\n\n` +
      `3.1 Outward supplies: IGST ₹${dynamicTile31.igst}, CGST ₹${dynamicTile31.cgst}, SGST ₹${dynamicTile31.sgst}\n` +
      `4. Eligible ITC: IGST ₹${dynamicTile4.igst}, CGST ₹${dynamicTile4.cgst}, SGST ₹${dynamicTile4.sgst}\n` +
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
    setShowSummaryModal(true);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Title Header Row matching User Image */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: 700,
            color: '#1E293B',
            margin: 0
          }}>
            GSTR-3B - Monthly Return
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span 
              onClick={() => setShowFacilitationModal(true)}
              style={{
                fontSize: '13px',
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              Facilitation in filing GSTR-3B
            </span>
            <button
              type="button"
              onClick={() => setShowFacilitationModal(true)}
              style={{
                backgroundColor: '#1E3A5F',
                border: 'none',
                borderRadius: '2px',
                padding: '5px 7px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF'
              }}
              title="Facilitation in filing GSTR-3B"
            >
              <RotateCw size={13} color="#FFFFFF" />
            </button>
          </div>
        </div>

        {/* Taxpayer Information Card matching User Image */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          padding: '14px 20px',
          marginBottom: '16px',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px 24px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>Legal Name - </span>
                <span>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Return Period - </span>
                <span>{period}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '8px' }}>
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

        {/* Help Notice Card matching User Image */}
        <div style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '2px',
          padding: '12px 18px',
          marginBottom: '14px',
          fontSize: '12.5px',
          color: '#1E293B'
        }}>
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13.5px', marginBottom: '6px', color: '#1E293B' }}>
            Help
          </div>
          <p style={{ margin: 0, lineHeight: 1.55, textAlign: 'left', color: '#1E293B' }}>
            Please click on a box (tile) and enter relevant details therein. Save and click on the next box to enter relevant details. Once you have filled up the information relating to a tile, you will see gross (summary) figures on the tiles. You can view the preview by clicking on Preview button. You can click on Back button to go to previous screen anytime. Data saved by you will not be deleted.
          </p>
        </div>

        {/* Green Save Success banner matching User Image */}
        {showSaveBanner && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #86EFAC',
            borderRadius: '2px',
            padding: '10px 18px',
            marginBottom: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px',
            color: '#15803D'
          }}>
            <span>GSTR3B details saved successfully.</span>
            <button
              type="button"
              onClick={() => setShowSaveBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#15803D',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Helper Links Row matching User Image */}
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

        {/* 6 GSTR-3B Table Tiles Grid matching User Image */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          marginBottom: '20px'
        }}>
          {/* TILE 1: Table 3.1 Tax on outward and reverse charge inward supplies */}
          <div 
            onClick={() => setActiveTileDetail('3.1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 2: Table 3.1.1 Supplies notified under section 9(5) of the CGST Act, 2017 */}
          <div 
            onClick={() => setActiveTileDetail('3.1.1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.1.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
          </div>

          {/* TILE 3: Table 3.2 Inter-state supplies */}
          <div 
            onClick={() => setActiveTileDetail('3.2')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.2"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
          <div 
            onClick={() => setActiveTileDetail('4')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 4 (Eligible ITC)"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 5: Table 5. Exempt, nil and Non GST inward supplies */}
          <div 
            onClick={() => setActiveTileDetail('5')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 5"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
          <div 
            onClick={() => setActiveTileDetail('5.1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 5.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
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
        </div>

        {/* Important Message Box matching User Image */}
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
            color: '#1E293B',
            backgroundColor: '#F8FAFC'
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

        {/* Bottom Action Buttons matching User Image */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}>
          {/* BACK */}
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #1E293B',
              padding: '8px 24px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
          >
            BACK
          </button>

          {/* SYSTEM GENERATED GSTR-3B */}
          <button
            type="button"
            onClick={handleDownloadSystemGenerated}
            style={{
              backgroundColor: '#D32F2F',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 22px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#B71C1C'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#D32F2F'}
          >
            SYSTEM GENERATED GSTR-3B
          </button>

          {/* SAVE GSTR3B */}
          <button
            type="button"
            onClick={() => {
              setShowSaveBanner(true);
            }}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 22px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#132845'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A5F'}
          >
            SAVE GSTR3B
          </button>

          {/* PREVIEW DRAFT GSTR-3B */}
          <button
            type="button"
            onClick={handleDownloadDraft}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 22px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#132845'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A5F'}
          >
            PREVIEW DRAFT GSTR-3B
          </button>

          {/* PROCEED TO PAYMENT */}
          <button
            type="button"
            onClick={() => setShowPaymentModal(true)}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 22px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#132845'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A5F'}
          >
            PROCEED TO PAYMENT
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL POPUP: System Generated Summary for GSTR-3B */}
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
            <h3 style={{
              fontSize: '14.5px',
              fontWeight: 600,
              color: '#1E293B',
              margin: '0 0 14px 0'
            }}>
              System generated summary for GSTR-3B:
            </h3>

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
                      System has generated summary of Table 3.1 (a, b, c, e), 3.1.1 and Table 3.2 of FORM GSTR-3B based on your GSTR-1/1A filed by you for the current tax period. System has auto-drafted summary of Table 3.1(d) and Table 4 of FORM GSTR-3B based on your GSTR-2B generated for the current return period. To view the system generated details, you may click on Preview Draft GSTR-3B button.
                    </td>
                  </tr>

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
                </tbody>
              </table>
            </div>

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
                  cursor: 'pointer'
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Tile Detail View / Editor */}
      {/* ========================================================================= */}
      {activeTileDetail && (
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
            maxWidth: '850px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '22px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A5F', margin: 0 }}>
                {activeTileDetail === '3.1' && '3.1 Details of Outward Supplies and inward supplies liable to reverse charge'}
                {activeTileDetail === '3.1.1' && '3.1.1 Details of supplies notified under section 9(5) of the CGST Act, 2017'}
                {activeTileDetail === '3.2' && '3.2 Inter-state supplies made to unregistered persons, composition dealers and UIN holders'}
                {activeTileDetail === '4' && '4. Eligible Input Tax Credit (ITC)'}
                {activeTileDetail === '5' && '5. Values of exempt, nil-rated and non-GST inward supplies'}
                {activeTileDetail === '5.1' && '5.1 Interest and Late fee for previous tax period'}
              </h3>
              <button 
                type="button" 
                onClick={() => setActiveTileDetail(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Tile 4 Detail View */}
            {activeTileDetail === '4' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Details</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }}>
                      <td colSpan={5} style={{ padding: '6px 10px' }}>(A) ITC Available (whether in full or part)</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(1) Import of goods</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(3) Inward supplies liable to reverse charge</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(4) Inward supplies from ISD</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px', fontWeight: 600 }}>(5) All other ITC (Auto-drafted from GSTR-2B)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile4.igst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile4.cgst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile4.sgst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile4.cess}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }}>
                      <td colSpan={5} style={{ padding: '6px 10px' }}>(B) ITC Reversed</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(2) Others</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>(C) Net ITC Available (A) - (B)</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 3.1 Detail View */}
            {activeTileDetail === '3.1' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Nature of Supplies</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Taxable Value (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td style={{ padding: '8px 10px' }}>(a) Outward taxable supplies (other than zero rated, nil rated and exempted)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>2,68,450.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile31.igst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile31.cgst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile31.sgst}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{dynamicTile31.cess}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(b) Outward taxable supplies (zero rated)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(d) Inward supplies (liable to reverse charge)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total Tax Liability</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>2,68,450.00</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Other detail views */}
            {activeTileDetail !== '4' && activeTileDetail !== '3.1' && (
              <div style={{ padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '4px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No additional sub-records reported for Table {activeTileDetail} in the current return period.
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setActiveTileDetail(null)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTileDetail(null);
                  setShowSaveBanner(true);
                }}
                style={{
                  backgroundColor: '#1E3A5F',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                CONFIRM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Proceed to Payment / Offset Liabilities */}
      {/* ========================================================================= */}
      {showPaymentModal && (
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
            maxWidth: '620px',
            padding: '22px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A5F', margin: '0 0 12px 0' }}>
              Payment of Tax — Offset Liabilities
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#475569', margin: '0 0 16px 0' }}>
              Your output tax liability will be offset against eligible ITC from Electronic Credit Ledger. Any balance remaining will be paid via Electronic Cash Ledger.
            </p>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 16px', borderRadius: '4px', marginBottom: '18px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Total Tax Liability:</span>
                <span style={{ fontWeight: 700 }}>₹48,322.37</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#15803D' }}>
                <span>Paid via ITC (Credit Ledger):</span>
                <span style={{ fontWeight: 700 }}>₹{dynamicTile4.igst}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1E293B', fontWeight: 700, borderTop: '1px solid #E2E8F0', paddingTop: '6px' }}>
                <span>Net Cash Payable:</span>
                <span style={{ color: '#2563EB' }}>₹41,712.75</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                type="button" 
                onClick={() => setShowPaymentModal(false)}
                style={{ backgroundColor: '#FFF', color: '#1E293B', border: '1px solid #1E293B', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}
              >
                CANCEL
              </button>
              <button 
                type="button" 
                onClick={() => {
                  setShowPaymentModal(false);
                  alert('Tax liabilities offset successfully! GSTR-3B is ready for filing with DSC/EVC.');
                }}
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 24px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}
              >
                SET-OFF LIABILITIES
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
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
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
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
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
