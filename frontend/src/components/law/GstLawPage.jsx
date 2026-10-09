import React from 'react';
import { ExternalLink, X, ShieldCheck, Building } from 'lucide-react';

export default function GstLawPage({ onNavigateHome }) {
  const col1 = [
    { name: 'CBIC', url: 'https://www.cbic.gov.in' },
    { name: 'Arunachal Pradesh', url: 'https://tax.arunachal.gov.in' },
    { name: 'Chandigarh', url: 'https://chandigarhctd.gov.in' },
    { name: 'Daman and Diu', url: 'https://dnhctd.gov.in' },
    { name: 'Gujarat', url: 'https://commercialtax.gujarat.gov.in' },
    { name: 'Jammu and Kashmir', url: 'https://jkcomtax.gov.in' },
    { name: 'Kerala', url: 'https://keralataxes.gov.in' },
    { name: 'Maharashtra', url: 'https://mahagst.gov.in' },
    { name: 'Mizoram', url: 'https://zotax.mizoram.gov.in' },
    { name: 'Puducherry', url: 'https://gst.py.gov.in' },
    { name: 'Sikkim', url: 'https://sikkimtax.gov.in' },
    { name: 'Tripura', url: 'https://taxes.tripura.gov.in' },
    { name: 'West Bengal', url: 'https://wbcomtax.nic.in' }
  ];

  const col2 = [
    { name: 'Andaman and Nicobar Islands', url: 'https://andaman.gov.in' },
    { name: 'Assam', url: 'https://tax.assam.gov.in' },
    { name: 'Chhattisgarh', url: 'https://comtax.cg.nic.in' },
    { name: 'Delhi', url: 'https://dvat.gov.in' },
    { name: 'Haryana', url: 'https://haryanatax.gov.in' },
    { name: 'Jharkhand', url: 'https://jharkhandcomtax.gov.in' },
    { name: 'Lakshadweep', url: 'https://lakshadweep.gov.in' },
    { name: 'Manipur', url: 'https://manipurtax.gov.in' },
    { name: 'Nagaland', url: 'https://nagalandtax.nic.in' },
    { name: 'Punjab', url: 'https://taxation.punjab.gov.in' },
    { name: 'Tamil Nadu', url: 'https://ctd.tn.gov.in' },
    { name: 'Uttarakhand', url: 'https://comtax.uk.gov.in' }
  ];

  const col3 = [
    { name: 'Andhra Pradesh', url: 'https://apct.gov.in' },
    { name: 'Bihar', url: 'https://commercialtax.bihar.gov.in' },
    { name: 'Dadra and Nagar Haveli', url: 'https://dnhctd.gov.in' },
    { name: 'Goa', url: 'https://goagst.gov.in' },
    { name: 'Himachal Pradesh', url: 'https://hptax.gov.in' },
    { name: 'Karnataka', url: 'https://karnataka.gov.in/ctd' },
    { name: 'Madhya Pradesh', url: 'https://mptax.mp.gov.in' },
    { name: 'Meghalaya', url: 'https://megexcise.gov.in' },
    { name: 'Odisha', url: 'https://odishatax.gov.in' },
    { name: 'Rajasthan', url: 'https://rajtax.gov.in' },
    { name: 'Telangana', url: 'https://tgct.gov.in' },
    { name: 'Uttar Pradesh', url: 'https://comtax.up.nic.in' }
  ];

  const [selectedState, setSelectedState] = React.useState(null);

  const renderLink = (item) => (
    <div key={item.name} style={{ marginBottom: '6px' }}>
      <span 
        onClick={() => setSelectedState(item)}
        style={{
          color: '#2563EB',
          fontSize: '13.5px',
          fontWeight: 500,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px'
        }}
        onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
        onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
      >
        <span>{item.name}</span>
        <ExternalLink size={12} color="#2563EB" style={{ flexShrink: 0, marginTop: '1px' }} />
      </span>
    </div>
  );

  return (
    <div style={{ background: '#EAEFF5', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Top faint Home reference matching Screenshot */}
      <div style={{ padding: '8px 0 6px 0', fontSize: '13px' }}>
        <div className="container" style={{ paddingLeft: '20px' }}>
          <span 
            onClick={onNavigateHome} 
            style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
          >
            Home
          </span>
        </div>
      </div>

      <div className="container" style={{ padding: '0 20px 50px 20px' }}>
        
        {/* Main White Card matching Screenshot */}
        <div style={{
          background: '#FFFFFF',
          padding: '24px 30px 32px 30px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
        }}>
          
          {/* Breadcrumb matching Screenshot: Home > GST LAW inside white card */}
          <div style={{ fontSize: '13px', marginBottom: '14px', display: 'flex', alignItems: 'center' }}>
            <span 
              onClick={onNavigateHome} 
              style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
            >
              Home
            </span>
            <span style={{ margin: '0 6px', color: '#64748B' }}>&gt;</span>
            <span style={{ color: '#334155' }}>GST LAW</span>
          </div>

          {/* Top Instructions Rounded Box matching Screenshot */}
          <div style={{
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '16px 22px',
            fontSize: '13px',
            lineHeight: 1.55,
            color: '#1E293B',
            marginBottom: '20px'
          }}>
            Act, Rule, Amendment, Notifications, etc. relating to GST Law issued by Central and/or State Government may be accessed from the websites of Centre and State respectively through the links provided below.
          </div>

          {/* 3-Column State & Centre Portal Links Matrix matching Screenshot */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
            marginBottom: '22px',
            paddingLeft: '4px'
          }}>
            {/* Column 1 */}
            <div>
              {col1.map(renderLink)}
            </div>

            {/* Column 2 */}
            <div>
              {col2.map(renderLink)}
            </div>

            {/* Column 3 */}
            <div>
              {col3.map(renderLink)}
            </div>
          </div>

          {/* Bottom Legal Note Rounded Box matching Screenshot */}
          <div style={{
            border: '1px solid #1E293B',
            borderRadius: '16px',
            padding: '16px 22px',
            fontSize: '13px',
            lineHeight: 1.6,
            color: '#1E293B'
          }}>
            GST Law* : GST Law comprising (i) Central Goods and Services Tax Act, 2017 including Central Goods and Services Tax (Extension to Jammu and Kashmir) Act, 2017, (ii) State Goods and Services Tax Act, 2017 as notified by respective States, (iii) Union Territory Goods and Services Tax Act, 2017, (iv) Integrated Goods and Services Tax Act, 2017 including Integrated Goods and Services Tax (Extension to Jammu and Kashmir Act, 2017), (v) Goods and Services Tax (Compensation to States) Act, 2017 (hereinafter referred as CGST, SGST, UTGST, IGST and CESS respectively at the GST portal) and (vi) Rules, Notifications, Amendments and Circulars issued under the respective Acts.
          </div>

        </div>

      </div>

      {/* State / Central Authority Portal Info Modal (Hardcoded display) */}
      {selectedState && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '560px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            <div style={{
              background: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#FFFFFF' }}>
                {selectedState.name} - GST Authority & Legal Portal
              </h3>
              <button 
                onClick={() => setSelectedState(null)}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px', fontSize: '13px', color: '#334155' }}>
              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 16px', borderRadius: '4px', marginBottom: '16px' }}>
                <div style={{ fontWeight: 700, color: '#1E40AF', marginBottom: '2px' }}>Applicable Legislation:</div>
                <div style={{ fontSize: '12.5px', color: '#1E3A8A' }}>
                  {selectedState.name === 'CBIC' 
                    ? 'Central Goods and Services Tax Act, 2017 & Integrated GST Act, 2017' 
                    : `${selectedState.name} Goods and Services Tax Act, 2017 (SGST)`}
                </div>
              </div>

              <div style={{ marginBottom: '16px', lineHeight: 1.6 }}>
                <strong>Statutory Administrative Body:</strong> {selectedState.name === 'CBIC' ? 'Central Board of Indirect Taxes and Customs, Department of Revenue, Ministry of Finance' : `Office of the Commissioner of State Tax, Government of ${selectedState.name}`}.
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '4px', marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>OFFICIAL PORTAL REPOSITORY:</div>
                <div style={{ color: '#2563EB', fontWeight: 600, marginTop: '2px', fontFamily: 'monospace' }}>
                  {selectedState.url}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                  Contains official state gazette notifications, circulars, advance rulings, and local jurisdictional contact directories.
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  onClick={() => setSelectedState(null)}
                  style={{ background: '#0B2E59', color: '#FFFFFF', border: 'none', padding: '8px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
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
