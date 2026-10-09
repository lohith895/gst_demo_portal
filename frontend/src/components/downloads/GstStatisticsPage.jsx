import React, { useState } from 'react';

export default function GstStatisticsPage({ onNavigateHome, onNavigateDownloads }) {
  const [downloadToast, setDownloadToast] = useState(null);

  const handleDownload = (category, year) => {
    const filename = `GST_Statistics_${category.replace(/[^a-zA-Z0-9]/g, '_')}_${year ? year.replace(/[^a-zA-Z0-9]/g, '_') : 'Report'}.csv`;
    const dummyContent = `GST Statistics Report - Government of India\nCategory: ${category}\nPeriod: ${year || 'Comprehensive'}\nGenerated Date: ${new Date().toLocaleDateString('en-IN')}\n\nState/UT,Active Taxpayers,Gross Revenue (INR Cr),Net Revenue (INR Cr),Return Filing Percentage\nDelhi,345020,4892.40,4321.10,92.4%\nMaharashtra,1589340,24890.15,22150.80,94.1%\nKarnataka,984210,13420.50,11980.20,93.8%\nTamil Nadu,1094320,11890.30,10540.90,91.9%\nGujarat,1145200,12940.80,11420.30,92.7%\nUttar Pradesh,1678940,9420.10,8120.40,89.5%\nTotal All India,14589230,187042.80,165430.20,93.2%`;

    const blob = new Blob([dummyContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadToast(`Downloaded: ${filename}`);
    setTimeout(() => setDownloadToast(null), 3500);
  };

  const DownloadIcon = ({ category, year }) => (
    <button
      onClick={() => handleDownload(category, year)}
      title={`Download ${category} (${year})`}
      style={{
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: '2px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#2767A7',
        transition: 'transform 0.15s ease, color 0.15s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = '#103F6D';
        e.currentTarget.style.transform = 'scale(1.18)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = '#2767A7';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
      </svg>
    </button>
  );

  const years = [
    { year: '2017-2018', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: false },
    { year: '2018-2019', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2019-2020', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2020-2021', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2021-2022', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2022-2023', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2023-2024', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2024-2025', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2025-2026', gstr3b: true, gstr1: true, grossNet: false, stateWise: true, settlement: true, eway: true },
    { year: '2026-2027', gstr3b: true, gstr1: true, grossNet: true,  stateWise: true, settlement: true, eway: true },
  ];

  return (
    <div style={{ background: '#FFFFFF', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Toast Notification */}
      {downloadToast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#0B2E59',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13px',
          fontWeight: 600
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          {downloadToast}
        </div>
      )}

      {/* Breadcrumb Strip matching Screenshot 2 */}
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
          <span 
            onClick={onNavigateDownloads}
            style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            Downloads
          </span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>
          <span style={{ color: '#1E293B', fontWeight: 500 }}>
            GST Statistics
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container" style={{ padding: '20px 20px 40px 20px' }}>
        
        {/* Title */}
        <h1 style={{
          fontSize: '18px',
          fontWeight: 700,
          color: '#1E293B',
          margin: '0 0 16px 0',
          letterSpacing: '-0.2px'
        }}>
          GST Statistics
        </h1>

        {/* GST Statistics Table matching Screenshot 2 */}
        <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px',
            fontFamily: 'Helvetica, Arial, sans-serif'
          }}>
            <thead>
              {/* Header Row 1: Primary Categories */}
              <tr style={{ background: '#4A89DC', color: '#FFFFFF', height: '36px' }}>
                <th style={{ width: '85px', border: '1px solid #94A3B8', background: '#4A89DC' }}></th>
                <th style={{ width: '90px', border: '1px solid #CBD5E1', fontWeight: 700, padding: '6px 8px', textAlign: 'center' }}>
                  Registration
                </th>
                <th colSpan={2} style={{ width: '120px', border: '1px solid #CBD5E1', fontWeight: 700, padding: '6px 8px', textAlign: 'center' }}>
                  Return
                </th>
                <th colSpan={3} style={{ border: '1px solid #CBD5E1', fontWeight: 700, padding: '6px 8px', textAlign: 'center' }}>
                  Tax Collection
                </th>
                <th style={{ width: '80px', border: '1px solid #CBD5E1', fontWeight: 700, padding: '6px 8px', textAlign: 'center' }}>
                  E-Way Bill
                </th>
              </tr>

              {/* Header Row 2: Sub-categories */}
              <tr style={{ background: '#CFE0F2', color: '#1E293B', height: '34px', fontSize: '11.5px', fontWeight: 700 }}>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 10px', textAlign: 'left', fontWeight: 600 }}>
                  Financial Year
                </th>
                <th style={{ border: '1px solid #CBD5E1', background: '#CFE0F2' }}></th>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 4px', textAlign: 'center', width: '60px' }}>
                  GSTR-3B
                </th>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 4px', textAlign: 'center', width: '60px' }}>
                  GSTR-1
                </th>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 8px', textAlign: 'center' }}>
                  Gross and Net Tax Collection
                </th>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 8px', textAlign: 'center' }}>
                  State wise Tax Collection
                </th>
                <th style={{ border: '1px solid #CBD5E1', padding: '6px 8px', textAlign: 'center' }}>
                  Settlement of IGST to State/UTs
                </th>
                <th style={{ border: '1px solid #CBD5E1', background: '#CFE0F2' }}></th>
              </tr>
            </thead>

            <tbody>
              {years.map((row, idx) => {
                const isEven = idx % 2 === 0;
                const rowBg = isEven ? '#F4F8FC' : '#E9F2FA';

                return (
                  <tr key={row.year} style={{ background: rowBg, height: '36px' }}>
                    {/* Financial Year Column */}
                    <td style={{
                      border: '1px solid #D2E3F3',
                      padding: '6px 12px',
                      color: '#1E293B',
                      fontWeight: 500
                    }}>
                      {row.year}
                    </td>

                    {/* Registration Column - Single icon spanning all 10 rows matching Screenshot 2 */}
                    {idx === 0 && (
                      <td 
                        rowSpan={10} 
                        style={{
                          border: '1px solid #D2E3F3',
                          background: '#E9F2FA',
                          textAlign: 'center',
                          verticalAlign: 'middle'
                        }}
                      >
                        <DownloadIcon category="Registration Active Taxpayers (All Years)" year="2017-2027" />
                      </td>
                    )}

                    {/* GSTR-3B */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.gstr3b && <DownloadIcon category="Return - GSTR-3B" year={row.year} />}
                    </td>

                    {/* GSTR-1 */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.gstr1 && <DownloadIcon category="Return - GSTR-1" year={row.year} />}
                    </td>

                    {/* Gross and Net Tax Collection (Only in 2026-2027 per Screenshot 2) */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.grossNet && <DownloadIcon category="Tax Collection - Gross and Net Tax Collection" year={row.year} />}
                    </td>

                    {/* State wise Tax Collection */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.stateWise && <DownloadIcon category="Tax Collection - State wise Tax Collection" year={row.year} />}
                    </td>

                    {/* Settlement of IGST to State/UTs */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.settlement && <DownloadIcon category="Tax Collection - Settlement of IGST to State/UTs" year={row.year} />}
                    </td>

                    {/* E-Way Bill (Empty in 2017-2018 per Screenshot 2) */}
                    <td style={{ border: '1px solid #D2E3F3', textAlign: 'center' }}>
                      {row.eway && <DownloadIcon category="E-Way Bill Statistics" year={row.year} />}
                    </td>
                  </tr>
                );
              })}

              {/* Blue divider row matching Screenshot 2 */}
              <tr style={{ height: '8px', background: '#4A89DC' }}>
                <td colSpan={8} style={{ padding: 0, height: '8px', background: '#4A89DC', border: 'none' }}></td>
              </tr>

              {/* Special Row 1: Pre-GST regime revenue */}
              <tr style={{ background: '#DCE8F5', height: '38px' }}>
                <td 
                  colSpan={7} 
                  style={{
                    border: '1px solid #CBD5E1',
                    textAlign: 'right',
                    padding: '8px 24px',
                    color: '#1E293B',
                    fontSize: '12px'
                  }}
                >
                  Yearwise Pre-GST regime revenue from taxes subsumed in GST
                </td>
                <td style={{ border: '1px solid #CBD5E1', textAlign: 'center' }}>
                  <DownloadIcon category="Pre-GST regime revenue from taxes subsumed in GST" year="Pre-GST" />
                </td>
              </tr>

              {/* Special Row 2: Statistical Report on 9 Years of GST */}
              <tr style={{ background: '#DCE8F5', height: '38px' }}>
                <td 
                  colSpan={7} 
                  style={{
                    border: '1px solid #CBD5E1',
                    textAlign: 'right',
                    padding: '8px 24px',
                    color: '#0F172A',
                    fontWeight: 700,
                    fontSize: '12.5px'
                  }}
                >
                  Statistical Report on 9 Years of GST
                </td>
                <td style={{ border: '1px solid #CBD5E1', textAlign: 'center' }}>
                  <DownloadIcon category="Statistical Report on 9 Years of GST" year="9-Year-Report" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Note Section matching Screenshot 2 exactly */}
        <div style={{
          marginTop: '24px',
          fontSize: '12.5px',
          color: '#1E293B',
          lineHeight: '1.65'
        }}>
          <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '13px' }}>
            Note:
          </div>
          <ul style={{
            margin: 0,
            paddingLeft: '18px',
            listStyleType: 'square'
          }}>
            <li style={{ marginBottom: '3px' }}>
              E-way Bill: Started from 01/04/2018.
            </li>
            <li style={{ marginBottom: '3px' }}>
              Click on relevant tab to download the file.
            </li>
            <li style={{ marginBottom: '3px' }}>
              <strong>Registration:</strong> The State-wise data having details of active taxpayers at the close of last month. This excludes those tax payers whose registration has been cancelled but includes those tax payers registration was restored on application/appeal.
            </li>
            <li style={{ marginBottom: '3px' }}>
              <strong>Tax Collection:</strong>
              <ol style={{
                margin: '3px 0 0 0',
                paddingLeft: '22px',
                listStyleType: 'decimal'
              }}>
                <li style={{ marginBottom: '2px' }}>
                  Tax data is divided into three parts viz. Tax Paid on GST Portal, IGST paid on Customs Portal and IGST settled to States/UTs.
                </li>
                <li style={{ marginBottom: '2px' }}>
                  July 2017 being first month, there was no settlement and hence there is no data under the same.
                </li>
              </ol>
            </li>
          </ul>
        </div>

      </div>
    </div>
  );
}
