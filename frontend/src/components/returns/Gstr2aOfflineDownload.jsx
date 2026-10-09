import React, { useState } from 'react';
import { Globe, RotateCw, CheckCircle2 } from 'lucide-react';

export default function Gstr2aOfflineDownload({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  quarter = 'Quarter 3 (Oct - Dec)',
  onBack,
  onNavigate
}) {
  const [downloadMsg, setDownloadMsg] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  // Format return period code
  const getFpCode = (m) => {
    const codeMap = {
      'April': '042026', 'May': '052026', 'June': '062026',
      'July': '072026', 'August': '082026', 'September': '092026',
      'October': '102026', 'November': '112026', 'December': '122026',
      'January': '012027', 'February': '022027', 'March': '032027'
    };
    return codeMap[m] || '102026';
  };

  const handleGenerateJson = () => {
    setIsGenerating(true);
    setDownloadMsg('');

    setTimeout(() => {
      // Authentic GSTR-2A offline JSON format
      const gstr2aData = {
        gstin: gstin,
        fp: getFpCode(period),
        version: 'GSTR2A_1.4',
        b2b: [
          {
            ctin: '29AAHCG3435D1ZQ',
            cfs: 'Y',
            cname: 'GYANKAAR TECHNOLOGIES PRIVATE LIMITED',
            inv: [
              {
                inum: 'INV-27-G-003744',
                idt: '04-06-2026',
                val: 5900.00,
                pos: '29',
                rchrg: 'N',
                inv_typ: 'R',
                chksum: 'A2B3C4D5E6F7',
                itms: [
                  { num: 1, itm_det: { txval: 5000.00, rt: 18.0, iamt: 900.00, camt: 0.0, samt: 0.0, csamt: 0.0 } }
                ]
              }
            ]
          },
          {
            ctin: '37AABCB1518L1ZR',
            cfs: 'Y',
            cname: 'BAJAJ FINANCE LTD',
            inv: [
              {
                inum: '37CFIP0787083839',
                idt: '18-06-2026',
                val: 16580.00,
                pos: '37',
                rchrg: 'N',
                inv_typ: 'R',
                chksum: 'B3C4D5E6F7A2',
                itms: [
                  { num: 1, itm_det: { txval: 14050.50, rt: 18.0, iamt: 0.0, camt: 1264.75, samt: 1264.75, csamt: 0.0 } }
                ]
              }
            ]
          }
        ]
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(gstr2aData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `GSTR2A_${gstin}_${getFpCode(period)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setIsGenerating(false);
      setDownloadMsg('GSTR-2A JSON file generated and downloaded successfully.');
    }, 450);
  };

  const handleGenerateExcel = () => {
    setIsGenerating(true);
    setDownloadMsg('');

    setTimeout(() => {
      // Authentic GSTR-2A Excel/CSV export
      const csvData = [
        `GSTIN,${gstin}`,
        `Legal Name,${legalName}`,
        `Return Period,${period} ${financialYear}`,
        `Form,GSTR-2A Auto Drafted Details`,
        ``,
        `S.No.,Supplier GSTIN,Supplier Legal Name,Invoice Number,Invoice Type,Invoice Date,Invoice Value,Place of Supply,Supply Attract Reverse Charge,Integrated Tax (₹),Central Tax (₹),State/UT Tax (₹),Cess (₹),GSTR-1/1A Filing Status,Filing Date`,
        `1,29AAHCG3435D1ZQ,"GYANKAAR TECHNOLOGIES PRIVATE LIMITED",INV-27-G-003744,Regular,04/06/2026,5900.00,29,N,900.00,0.00,0.00,0.00,Filed,11/07/2026`,
        `2,37AABCB1518L1ZR,"BAJAJ FINANCE LTD",37CFIP0787083839,Regular,18/06/2026,16580.00,37,N,0.00,1264.75,1264.75,0.00,Filed,10/07/2026`,
        `3,36AAACA8049G1ZQ,"JUST DIAL",TSAC11SEB0002141,Regular,10/06/2026,5310.00,36,N,810.00,0.00,0.00,0.00,Filed,09/07/2026`,
        `4,29AACFW2560P1ZK,"WINMAN SOFTWARE INDIA LLP",G42253,Regular,12/06/2026,9990.00,29,N,1523.90,0.00,0.00,0.00,Filed,11/07/2026`,
        `5,37AAACT3373J1Z5,"M/S THE KARUR VYSYA BANK LIMITED",3701062600238638,Regular,30/06/2026,59.00,37,N,0.00,4.50,4.50,0.00,Filed,08/07/2026`,
        `6,37AZTPD7433L1ZR,"DARAS",DA/00038/26-27,Regular,30/05/2026,30000.00,37,N,0.00,2287.97,2287.97,0.00,Filed,10/07/2026`
      ].join('\n');

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", url);
      downloadAnchor.setAttribute("download", `GSTR2A_${gstin}_${getFpCode(period)}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      URL.revokeObjectURL(url);

      setIsGenerating(false);
      setDownloadMsg('GSTR-2A Excel file generated and downloaded successfully.');
    }, 450);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Breadcrumb matching Image 3 */}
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
            <span style={{ color: '#334155', fontWeight: 600 }}>GSTR</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontSize: '13px' }}>
            <Globe size={15} color="#475569" />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Image 3 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '2px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{
            fontSize: '15.5px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            Offline Download for
          </h2>
          <div>
            <RotateCw size={16} color="#FFFFFF" style={{ cursor: 'pointer' }} />
          </div>
        </div>

        {/* Help Notice Box matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFDF5',
          border: '1px solid #FEF08A',
          borderRadius: '2px',
          padding: '16px 22px',
          marginBottom: '28px',
          textAlign: 'center'
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: 700,
            color: '#1E293B',
            margin: '0 0 8px 0'
          }}>
            Help
          </h3>
          <p style={{
            fontSize: '12.5px',
            lineHeight: 1.6,
            color: '#1E293B',
            margin: 0,
            maxWidth: '1080px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}>
            Inward supplies details in GSTR-2A, auto drafted on the basis of GSTR-1/IFF/1A/5/6/7/8 , can be downloaded as either Json file to view in offline tool or can be downloaded as Excel file
          </p>
        </div>

        {/* Download Section Header matching Image 3 */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h3 style={{
            fontSize: '15px',
            fontWeight: 700,
            color: '#1E3A8A',
            margin: '0 0 6px 0'
          }}>
            Download data for GSTR2A
          </h3>
          <p style={{
            fontSize: '13px',
            fontWeight: 600,
            color: '#1E3A8A',
            margin: 0
          }}>
            Note:Please refer help section for more details.
          </p>
        </div>

        {/* Download Action Buttons (Vertically stacked and centered matching Image 3) */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          marginBottom: '36px'
        }}>
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateJson}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              padding: '9px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: isGenerating ? 'wait' : 'pointer',
              letterSpacing: '0.3px',
              minWidth: '310px',
              transition: 'background-color 0.15s ease'
            }}
            onMouseEnter={(e) => !isGenerating && (e.target.style.backgroundColor = '#163661')}
            onMouseLeave={(e) => !isGenerating && (e.target.style.backgroundColor = '#204982')}
          >
            {isGenerating ? 'GENERATING JSON...' : 'GENERATE JSON FILE TO DOWNLOAD'}
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateExcel}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              padding: '9px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: isGenerating ? 'wait' : 'pointer',
              letterSpacing: '0.3px',
              minWidth: '310px',
              transition: 'background-color 0.15s ease'
            }}
            onMouseEnter={(e) => !isGenerating && (e.target.style.backgroundColor = '#163661')}
            onMouseLeave={(e) => !isGenerating && (e.target.style.backgroundColor = '#204982')}
          >
            {isGenerating ? 'GENERATING EXCEL...' : 'GENERATE EXCEL FILE TO DOWNLOAD'}
          </button>
        </div>

        {/* Feedback message if downloaded */}
        {downloadMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            color: '#15803D',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '24px'
          }}>
            <CheckCircle2 size={16} />
            <span>{downloadMsg}</span>
          </div>
        )}

        {/* Bottom Right Back Button matching Image 3 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '40px' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #94A3B8',
              padding: '7px 26px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
          >
            BACK
          </button>
        </div>

      </div>
    </div>
  );
}
