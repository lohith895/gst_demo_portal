import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function Footer({ onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer style={{ marginTop: 'auto', background: '#113458', color: '#CBD5E1', fontFamily: 'Helvetica, Arial, sans-serif', position: 'relative' }}>
      
      {/* Expand / Collapse Footer Tab on Right matching Screenshot */}
      <div className="container" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-16px', position: 'relative', zIndex: 10 }}>
        <button 
          onClick={() => setCollapsed(!collapsed)}
          title="Expand/Collapse Footer"
          style={{
            background: '#0B2E59',
            color: '#FFFFFF',
            border: 'none',
            borderTopLeftRadius: '4px',
            borderTopRightRadius: '4px',
            padding: '4px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 -2px 5px rgba(0,0,0,0.2)'
          }}
        >
          {collapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {!collapsed && (
        <div className="container" style={{ padding: '30px 15px 35px 15px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '30px' }}>
            
            {/* Col 1: About GST */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                About GST
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li><a href="#council" onClick={(e) => { e.preventDefault(); onNavigate('help'); }} style={{ color: '#CBD5E1', textDecoration: 'none' }}>GST Council Structure</a></li>
                <li><a href="#history" onClick={(e) => { e.preventDefault(); onNavigate('help'); }} style={{ color: '#CBD5E1', textDecoration: 'none' }}>GST History</a></li>
              </ul>
            </div>

            {/* Col 2: Website Policies */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Website Policies
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li><a href="#policy" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Website Policy</a></li>
                <li><a href="#terms" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Terms and Conditions</a></li>
                <li><a href="#hyperlink" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Hyperlink Policy</a></li>
                <li><a href="#disclaimer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Disclaimer</a></li>
              </ul>
            </div>

            {/* Col 3: Related Sites */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Related Sites
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li><a href="https://www.cbic.gov.in" target="_blank" rel="noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Central Board of Indirect Taxes and Customs</a></li>
                <li><a href="#statevat" style={{ color: '#CBD5E1', textDecoration: 'none' }}>State Tax Websites</a></li>
                <li><a href="https://www.india.gov.in" target="_blank" rel="noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>National Portal</a></li>
              </ul>
            </div>

            {/* Col 4: Help and Taxpayer Facilities */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Help and Taxpayer Facilities
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li><a href="#system" onClick={(e) => { e.preventDefault(); onNavigate('help'); }} style={{ color: '#CBD5E1', textDecoration: 'none' }}>System Requirements</a></li>
                <li><a href="#knowledge" onClick={(e) => { e.preventDefault(); onNavigate('help'); }} style={{ color: '#CBD5E1', textDecoration: 'none' }}>GST Knowledge Portal</a></li>
                <li><a href="https://www.youtube.com/channel/UCFYpOk92qurlO5t-Z_y-bOQ" target="_blank" rel="noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>GST Media</a></li>
                <li><a href="#sitemap" onClick={(e) => { e.preventDefault(); onNavigate('help'); }} style={{ color: '#CBD5E1', textDecoration: 'none' }}>Site Map</a></li>
                <li><a href="#grievanceOfficers" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Grievance Nodal Officers</a></li>
                <li><a href="https://gstn.org.in/empaneled-companies" target="_blank" rel="noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Free Accounting and Billing Services</a></li>
                <li><a href="https://gstn.org.in/gsp-ecosystem" target="_blank" rel="noreferrer" style={{ color: '#CBD5E1', textDecoration: 'none' }}>GST Suvidha Providers</a></li>
              </ul>
            </div>

            {/* Col 5: Contact Us */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Contact Us
              </h4>
              <div style={{ fontSize: '13px', lineHeight: 1.8 }}>
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ color: '#CBD5E1' }}>Help Desk Number:</div>
                  <div style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '14px' }}>1800-103-4786</div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ color: '#CBD5E1' }}>Log/Track Your Issue:</div>
                  <a 
                    href="https://selfservice.gstsystem.in/" 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ color: '#CBD5E1', textDecoration: 'none' }}
                  >
                    Grievance Redressal Portal for GST
                  </a>
                </div>

                {/* Social Media Icons row matching Screenshot 4 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '16px' }}>
                  <a href="https://www.facebook.com/Goods-and-Services-Tax-1674179706229522/" target="_blank" rel="noreferrer" title="Facebook">
                    <img src="/images/Facebook.svg" alt="Facebook" style={{ width: '22px', height: '22px' }} />
                  </a>
                  <a href="https://www.youtube.com/channel/UCFYpOk92qurlO5t-Z_y-bOQ" target="_blank" rel="noreferrer" title="YouTube">
                    <img src="/images/Youtube.svg" alt="YouTube" style={{ width: '22px', height: '22px' }} />
                  </a>
                  <a href="https://twitter.com/Infosys_GSTN" target="_blank" rel="noreferrer" title="X (Twitter)">
                    <img src="/images/X.svg" alt="X" style={{ width: '20px', height: '20px' }} />
                  </a>
                  <a href="https://www.linkedin.com/company/gstn-official/" target="_blank" rel="noreferrer" title="LinkedIn">
                    <img src="/images/Linkedin.svg" alt="LinkedIn" style={{ width: '20px', height: '20px' }} />
                  </a>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* Sub-Footer Strip 1 matching Screenshot 4 */}
      <div style={{ background: '#0C2640', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '12px', color: '#94A3B8' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            &copy; 2026-27 Goods and Services Tax Network <span style={{ fontSize: '11px', color: '#94A3B8' }}>(Subjected and Completely it is under <strong style={{ fontWeight: 800, color: '#FFFFFF' }}>EDUCATIONAL</strong> purpose only)</span>
          </div>
          <div>
            Site Last Updated on 28-09-2026
          </div>
          <div>
            Stepway Trainings
          </div>
        </div>
      </div>

      {/* Sub-Footer Strip 2 matching Screenshot 4 */}
      <div style={{ background: '#071A2C', padding: '9px 0', textAlign: 'center', fontSize: '11px', color: '#64748B' }}>
        <div className="container">
          Site best viewed at 1024 x 768 resolution in Microsoft Edge, Google Chrome 49+, Firefox 45+ and Safari 6+
        </div>
      </div>

      {/* Floating "Top" Circular Button on Bottom-Right matching Screenshots 2, 3, 4 */}
      <button 
        onClick={scrollToTop} 
        title="Scroll to Top"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '46px',
          height: '46px',
          borderRadius: '50%',
          background: '#CBD5E1',
          border: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#1E293B',
          zIndex: 999
        }}
      >
        <ChevronUp size={16} strokeWidth={3} />
        <span style={{ fontSize: '10px', fontWeight: 700, marginTop: '-2px' }}>Top</span>
      </button>

    </footer>
  );
}
