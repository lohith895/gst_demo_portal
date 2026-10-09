import React, { useState } from 'react';
import { Globe, RotateCw, Info, X } from 'lucide-react';

export default function Gstr3bOfflineUpload({
  currentTaxpayer,
  period = 'September',
  financialYear = '2026-27',
  onBack,
  onNavigate
}) {
  const [showErrorNotice, setShowErrorNotice] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileName(e.target.files[0].name);
      setUploadSuccess(true);
    }
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Top Breadcrumbs matching Image 4 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '13px',
          color: '#3B82F6',
          marginBottom: '10px'
        }}>
          <div>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : null} 
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Returns
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>GSTR</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Cyan/Teal Header Bar matching Image 4 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          padding: '11px 18px',
          borderRadius: '2px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            Offline Upload for GSTR3B
          </h2>

          <div>
            <button
              type="button"
              title="Refresh"
              style={{
                background: 'none',
                border: 'none',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px'
              }}
            >
              <RotateCw size={17} />
            </button>
          </div>
        </div>

        {/* Sub-bar with Upload Tab matching Image 4 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '0 18px',
          marginBottom: '20px'
        }}>
          <div style={{
            display: 'inline-block',
            padding: '10px 14px',
            fontSize: '13px',
            fontWeight: 600,
            color: '#0F172A',
            borderBottom: '3px solid #00BFA5',
            cursor: 'pointer'
          }}>
            Upload
          </div>
        </div>

        {/* Pink Error Notification Banner matching Image 4 */}
        {showErrorNotice && (
          <div style={{
            backgroundColor: '#FDE8E8',
            border: '1px solid #FCD4D4',
            borderRadius: '2px',
            padding: '11px 16px',
            marginBottom: '30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px',
            color: '#B91C1C'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: '#B91C1C',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 700
              }}>
                i
              </span>
              <span>No offline transaction for the given return period</span>
            </div>

            <button
              type="button"
              onClick={() => setShowErrorNotice(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#B91C1C',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Centered Upload Content Area matching Image 4 */}
        <div style={{
          padding: '30px 20px 50px 20px',
          textAlign: 'center',
          maxWidth: '750px',
          margin: '0 auto'
        }}>
          <p style={{
            fontSize: '13.5px',
            color: '#334155',
            margin: '0 0 24px 0',
            textAlign: 'right'
          }}>
            In case uploaded data fails validation, the error message will be displayed...
          </p>

          <h3 style={{
            fontSize: '16px',
            fontWeight: 700,
            color: '#1E3A62',
            margin: '0 0 16px 0'
          }}>
            Returns File Upload
          </h3>

          {/* File input */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: '22px'
          }}>
            <input 
              type="file" 
              accept=".json,.zip"
              onChange={handleFileChange}
              style={{ fontSize: '12.5px', color: '#1E293B', cursor: 'pointer' }}
            />
          </div>

          {uploadSuccess && (
            <div style={{
              backgroundColor: '#DCFCE7',
              border: '1px solid #86EFAC',
              color: '#15803D',
              padding: '10px 14px',
              borderRadius: '2px',
              fontSize: '12.5px',
              marginBottom: '20px'
            }}>
              File "{selectedFileName}" selected. Ready for processing.
            </div>
          )}

          {/* Blue Note */}
          <p style={{
            fontSize: '11.5px',
            color: '#1E3A8A',
            margin: '0 auto',
            lineHeight: 1.5,
            maxWidth: '620px'
          }}>
            <span style={{ fontWeight: 700, marginRight: '4px' }}>&#9432;</span>
            Upon successful file upload any previous saved GSTR-3B return data would be lost.Tables and Preview would reflect only the last uploaded details
          </p>
        </div>

        {/* Bottom Right BACK TO FILE RETURNS Button matching Image 4 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '40px' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #1E293B',
              padding: '8px 24px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.2px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
          >
            BACK TO FILE RETURNS
          </button>
        </div>

      </div>
    </div>
  );
}
