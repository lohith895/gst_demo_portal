import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, X } from 'lucide-react';

export default function Footer({ onNavigate: _onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const lastUpdated = (() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  })();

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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '30px' }}>
            
            {/* Col 1: About Stepway Trainings */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                About Stepway Trainings
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li>
                  <a 
                    href="https://www.stepwaytrainings.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    About Stepway Trainings <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
                <li>
                  <a 
                    href="https://www.stepwaytrainings.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Portal Access (www.stepwaytrainings.com) <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
                <li>
                  <a 
                    href="https://azxtj.courses.store/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Live Classes &amp; Interactive Training <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 2: Website Policies */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Website Policies
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li>
                  <a 
                    href="#terms" 
                    onClick={(e) => { e.preventDefault(); setTermsModalOpen(true); }} 
                    style={{ color: '#38BDF8', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    Terms and Conditions of this Project
                  </a>
                </li>
                <li>
                  <a href="#policy" onClick={(e) => { e.preventDefault(); }} style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer' }}>
                    Website Policy
                  </a>
                </li>
                <li>
                  <a href="#hyperlink" onClick={(e) => { e.preventDefault(); }} style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer' }}>
                    Hyperlink Policy
                  </a>
                </li>
                <li>
                  <a href="#disclaimer" onClick={(e) => { e.preventDefault(); }} style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer' }}>
                    Disclaimer
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Related Sites (Redirects to www.stepwaytrainings.com) */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Related Sites
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '13px', lineHeight: 2.1 }}>
                <li>
                  <a 
                    href="https://www.stepwaytrainings.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Stepway Trainings Official Site <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
                <li>
                  <a 
                    href="https://www.stepwaytrainings.com" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Student Portal (www.stepwaytrainings.com) <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
                <li>
                  <a 
                    href="https://azxtj.courses.store/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Live Classes Store <ExternalLink size={12} color="#94A3B8" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Contact Us */}
            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 700, margin: '0 0 16px 0' }}>
                Contact Us
              </h4>
              <div style={{ fontSize: '13px', lineHeight: 1.8 }}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ color: '#CBD5E1' }}>Help Desk Number:</div>
                  <div style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '15px', letterSpacing: '0.5px' }}>9010952291</div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ color: '#CBD5E1' }}>Log/Track Your Issue:</div>
                  <a 
                    href="#grievance" 
                    onClick={(e) => { e.preventDefault(); }}
                    style={{ color: '#CBD5E1', textDecoration: 'none', cursor: 'pointer' }}
                  >
                    Grievance Redressal Portal for GST
                  </a>
                </div>

                {/* Issues Reporting Form Link */}
                <div style={{
                  marginBottom: '14px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '9px 12px',
                  borderRadius: '4px',
                  border: '1px solid rgba(255, 255, 255, 0.15)'
                }}>
                  <div style={{ color: '#F8FAFC', fontSize: '12px', lineHeight: '1.5' }}>
                    if found any issues in the website click on the form and fill it here{' '}
                    <a 
                      href="https://forms.gle/WYmBoehZS9mZDJsv6"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#38BDF8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                    >
                      click here
                    </a>
                  </div>
                </div>

                {/* Direct Training & Live Class Quick Links */}
                <div style={{ marginBottom: '12px', fontSize: '12.5px', lineHeight: '1.6' }}>
                  <div>
                    <span style={{ color: '#94A3B8' }}>Live Class: </span>
                    <a 
                      href="https://azxtj.courses.store/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ color: '#38BDF8', textDecoration: 'underline' }}
                    >
                      azxtj.courses.store
                    </a>
                  </div>
                  <div>
                    <span style={{ color: '#94A3B8' }}>Portal Access: </span>
                    <a 
                      href="https://www.stepwaytrainings.com" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ color: '#38BDF8', textDecoration: 'underline' }}
                    >
                      www.stepwaytrainings.com
                    </a>
                  </div>
                </div>

                {/* Social Media Icons row with User's specific links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '10px' }}>
                  <a 
                    href="https://www.instagram.com/stepway__trainings/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="Instagram - @stepway__trainings" 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <img src="/images/Instagram.svg" alt="Instagram" style={{ width: '21px', height: '21px' }} />
                  </a>
                  <a 
                    href="https://www.facebook.com/STEPWAYTRAININGS/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="Facebook - STEPWAYTRAININGS" 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <img src="/images/Facebook.svg" alt="Facebook" style={{ width: '22px', height: '22px' }} />
                  </a>
                  <a 
                    href="https://www.linkedin.com/company/stepwaysolutions-gncsprivatelimited/?originalSubdomain=in" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="LinkedIn - Stepway Solutions" 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <img src="/images/Linkedin.svg" alt="LinkedIn" style={{ width: '20px', height: '20px' }} />
                  </a>
                  <a 
                    href="https://www.youtube.com/@stepwaytrainings" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    title="YouTube - @stepwaytrainings" 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <img src="/images/Youtube.svg" alt="YouTube" style={{ width: '22px', height: '22px' }} />
                  </a>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* Sub-Footer Strip 1 */}
      <div style={{ background: '#0C2640', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '12px', color: '#94A3B8' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            &copy; 2026-27 Goods and Services Tax Network <span style={{ fontSize: '11px', color: '#94A3B8' }}>(Subjected and Completely it is under <strong style={{ fontWeight: 800, color: '#FFFFFF' }}>EDUCATIONAL</strong> purpose only)</span>
          </div>
          <div style={{ color: '#E2E8F0', fontSize: '12px' }}>
            if found any issues in the website click on the form and fill it here{' '}
            <a 
              href="https://forms.gle/WYmBoehZS9mZDJsv6"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#38BDF8', fontWeight: 700, textDecoration: 'underline' }}
            >
              click here
            </a>
          </div>
          <div>
            Stepway Trainings &bull; Site Last Updated on {lastUpdated}
          </div>
        </div>
      </div>

      {/* Sub-Footer Strip 2 matching Screenshot 4 */}
      <div style={{ background: '#071A2C', padding: '9px 0', textAlign: 'center', fontSize: '11px', color: '#64748B' }}>
        <div className="container">
          Site best viewed at 1024 x 768 resolution in Microsoft Edge, Google Chrome 49+, Firefox 45+ and Safari 6+
        </div>
      </div>

      {/* Floating "Top" Circular Button on Bottom-Right */}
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

      {/* Terms and Conditions of this Project Modal */}
      {termsModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '16px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '640px',
            width: '100%',
            padding: '24px 28px',
            boxShadow: '0 10px 35px rgba(0,0,0,0.3)',
            maxHeight: '85vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#113458' }}>
                Terms and Conditions of this Project
              </h3>
              <button 
                onClick={() => setTermsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.7' }}>
              <p style={{ margin: '0 0 12px 0' }}>
                Welcome to the <strong>GST Portal Interactive Simulation Project</strong>, developed for <strong>Stepway Trainings</strong>. By using this application, students and trainees agree to the following terms and conditions:
              </p>

              <ol style={{ paddingLeft: '20px', margin: '0 0 16px 0' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Educational &amp; Practical Training Scope:</strong> This portal is built exclusively for training and hands-on simulation. It allows students to experience end-to-end GST workflows including registration, returns filing (GSTR-1, GSTR-3B), invoice creation, and ledgers management.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>No Real Legal or Tax Liabilities:</strong> All submissions, TRNs, ARNs, and tax computations within this project are simulated for educational demonstration. They do not constitute official legal filings with the Goods and Services Tax Network (GSTN) or the Government of India.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Demonstration Data Only:</strong> Any sample PANs, GSTINs, addresses, or financial data entered are for practice scenarios and classroom exercises.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Intellectual Property &amp; Portal Access:</strong> All course content, simulation modules, and training curriculum are proprietary materials of Stepway Trainings (<a href="https://www.stepwaytrainings.com" target="_blank" rel="noopener noreferrer" style={{ color: '#2C4E86', fontWeight: 600 }}>www.stepwaytrainings.com</a>).
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Student Support &amp; Live Classes:</strong> For questions regarding training programs, live batches, or technical clarifications, please visit <a href="https://azxtj.courses.store/" target="_blank" rel="noopener noreferrer" style={{ color: '#2C4E86', fontWeight: 600 }}>azxtj.courses.store</a> or contact the training desk at <strong>9010952291</strong>.
                </li>
              </ol>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', borderTop: '1px solid #E2E8F0', paddingTop: '14px' }}>
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                style={{
                  background: '#2C4E86',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '8px 24px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                I UNDERSTAND &amp; CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </footer>
  );
}
