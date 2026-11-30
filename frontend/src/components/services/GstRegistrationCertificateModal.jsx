import React, { useRef } from 'react';
import { X, Download, Printer } from 'lucide-react';
import GstRegistrationCertificatePages, { downloadRegistrationCertificatePdf } from './GstRegistrationCertificateTemplate';

export default function GstRegistrationCertificateModal({ taxpayer, onClose, showToast }) {
  const contentRef = useRef(null);
  const tp = taxpayer || {};

  const handleDownloadPdf = async () => {
    if (showToast) showToast('Generating official 3-page Form GST REG-06 PDF...');
    try {
      await downloadRegistrationCertificatePdf(tp, 'modal-reg06');
      if (showToast) showToast('Registration Certificate PDF downloaded successfully!');
    } catch (err) {
      console.error('Modal PDF generation error, fallback to print window:', err);
      handlePrint();
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      if (showToast) showToast('Please allow popups to open print preview.');
      return;
    }

    const printHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Form GST REG-06 - ${tp.gstin || 'Certificate'}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
            color: #002D62;
            background: #FFFFFF;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .pdf-page-container {
            width: 210mm;
            height: 297mm;
            max-height: 297mm;
            box-sizing: border-box;
            padding: 16mm 16mm;
            position: relative;
            page-break-after: always;
            break-after: page;
            background: #FFFFFF;
            overflow: hidden;
          }
          .pdf-page-container:last-child {
            page-break-after: avoid;
            break-after: avoid;
          }
          .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 52px;
            font-weight: 700;
            color: rgba(180, 195, 215, 0.28);
            white-space: nowrap;
            pointer-events: none;
            z-index: 0;
            user-select: none;
            letter-spacing: 2px;
          }
          .content-layer {
            position: relative;
            z-index: 1;
          }
          table {
            border-collapse: collapse;
            width: 100%;
          }
          .border-table th, .border-table td {
            border: 1px solid #002D62;
          }
          @media print {
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        ${contentRef.current ? contentRef.current.innerHTML : ''}
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
    if (showToast) showToast('Print dialog opened. Select "Save as PDF" to save.');
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999999,
      padding: '16px'
    }}>
      <div style={{
        backgroundColor: '#F1F5F9',
        borderRadius: '6px',
        maxWidth: '920px',
        width: '100%',
        maxHeight: '94vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
        overflow: 'hidden'
      }}>
        
        {/* Top Control Header */}
        <div style={{
          backgroundColor: '#0B2E59',
          color: '#FFFFFF',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', letterSpacing: '0.3px' }}>
              Registration Certificate (Form GST REG-06) - 3 Pages
            </span>
            <span style={{
              backgroundColor: '#0284C7',
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '3px',
              fontWeight: 600
            }}>
              {tp.gstin}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#0B2E59',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '3px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Printer size={14} /> Print / Save as PDF
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              style={{
                backgroundColor: '#0284C7',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 16px',
                borderRadius: '3px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Download size={14} /> Download PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Document Container */}
        <div style={{
          overflowY: 'auto',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          backgroundColor: '#64748B'
        }}>
          {/* Printable Container with 3 Pages */}
          <div ref={contentRef} id="gst-reg06-modal-content" style={{ width: '100%', maxWidth: '794px' }}>
            <GstRegistrationCertificatePages taxpayer={tp} idPrefix="modal-reg06" />
          </div>
        </div>

      </div>
    </div>
  );
}
