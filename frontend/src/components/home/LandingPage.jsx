import React, { useState } from 'react';
import AlertTicker from '../common/AlertTicker';
import { 
  ChevronRight, 
  ExternalLink, 
  Info, 
  Download,
  PlayCircle,
  X
} from 'lucide-react';

export default function LandingPage({ onNavigate, onOpenLogin }) {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeAdvisory, setActiveAdvisory] = useState(null);

  const newsList = [
    {
      id: 1,
      title: 'Advisory on “Multistate Registration” Facility for GST Registration',
      date: 'Oct 1st, 2026',
      module: 'REGISTRATION',
      isOdd: true,
      content: 'Taxpayers having multiple business verticals across states can now leverage simplified Multistate Registration (MSR) with centralized documentation verification.'
    },
    {
      id: 2,
      title: 'Gross and Net GST revenue collections for the month of September, 2026',
      date: 'Oct 1st, 2026',
      module: 'OTHERS',
      isOdd: false,
      content: 'Gross GST revenue collection for September 2026 reached ₹1.87 lakh crore, registering 8.9% year-on-year growth driven by domestic transactions.'
    },
    {
      id: 3,
      title: 'Advisory on use of version 3.3 of emSigner',
      date: 'Sep 19th, 2026',
      module: 'OTHERS',
      isOdd: true,
      content: 'All taxpayers using Digital Signature Certificates (DSC) are advised to upgrade to emSigner version 3.3 for seamless signing on the portal.'
    }
  ];

  const helpTopics = [
    { title: 'How do I register with GST?', target: 'registration' },
    { title: 'How do I apply for refund?', target: 'user-services' },
    { title: 'How do I file returns?', target: 'returns' },
    { title: 'How can I use Returns Offline Tool?', target: 'downloads' },
    { title: 'How do I file an appeal?', target: 'user-services' },
    { title: 'How do I file intimation about voluntary payment?', target: 'payments' }
  ];

  const videos = [
    {
      id: 'uwyubFFLFkU',
      title: 'Know more about Map-based Geocoding in the Registration process. Watch the video.',
      uploadDate: 'Mar 1st, 2024',
      thumb: '/images/yt_uwyubFFLFkU.jpg',
      isOdd: true
    },
    {
      id: 'RgR7XqJr1Tc',
      title: 'How to validate Digital Signature affixed to the downloaded document from the GST Portal?',
      uploadDate: 'Feb 27th, 2024',
      thumb: '/images/yt_RgR7XqJr1Tc.jpg',
      isOdd: false
    },
    {
      id: 'OszCwJymYWc',
      title: 'How to utilise Cash/ITC for payment of demand? Watch video...',
      uploadDate: 'Feb 16th, 2024',
      thumb: '/images/yt_OszCwJymYWc.jpg',
      isOdd: true
    }
  ];

  const downloadPdfNotice = (e) => {
    e.preventDefault();
    alert('Simulating PDF download: GST_Upcoming_Due_Dates_October_2026.pdf');
  };

  return (
    <div style={{ background: '#F8FAFE', minHeight: '100vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* 1. Hero Honeycomb Banner Image matching Screenshot 1 */}
      <div style={{ width: '100%', overflow: 'hidden', background: '#0B2E59', borderBottom: '1px solid #CBD5E1' }}>
        <img 
          src="/images/banner_image1.jpg" 
          alt="GST Collage Banner" 
          style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '420px', objectFit: 'cover' }} 
        />
      </div>

      {/* 2. Advisory Alert Ticker (Placed directly below image) */}
      <AlertTicker />

      {/* Main Content Area */}
      <div className="container" style={{ padding: '24px 15px 40px 15px' }}>
        
        {/* ROW 1: News and Updates (Left ~60%) & Popular Help Topics (Right ~40%) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 1fr)', gap: '28px', marginBottom: '32px' }}>
          
          {/* Left: News and Updates */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#2D2D2D' }}>
                News and Updates
              </h4>
              <a 
                href="#news" 
                onClick={(e) => { e.preventDefault(); setActiveAdvisory(newsList[0]); }}
                style={{ fontSize: '12px', fontWeight: 700, color: '#2C4E86', textTransform: 'uppercase', textDecoration: 'none' }}
              >
                VIEW ALL
              </a>
            </div>

            {/* News Card Box with Light Blue Border */}
            <div style={{
              background: '#FFFFFF',
              border: '0.5px solid #A9CEF3',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              {newsList.map((item, idx) => (
                <div 
                  key={item.id}
                  onClick={() => setActiveAdvisory(item)}
                  style={{
                    background: item.isOdd ? '#FFFFFF' : '#E3EEFF',
                    padding: '16px 20px',
                    borderBottom: idx !== newsList.length - 1 ? '1px solid #EBEBEB' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => { if (item.isOdd) e.currentTarget.style.background = '#F1F7FF'; }}
                  onMouseLeave={(e) => { if (item.isOdd) e.currentTarget.style.background = '#FFFFFF'; }}
                >
                  <p style={{ margin: '0 0 10px 0', lineHeight: 1.35 }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#2C4E86', textDecoration: 'none' }}>
                      {item.title}
                    </span>
                  </p>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      {item.date}
                    </span>
                    <button style={{
                      background: '#EAEAEA',
                      color: '#2D2D2D',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '3px 12px',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      cursor: 'pointer'
                    }}>
                      {item.module}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Popular Help Topics */}
          <div>
            <div style={{ marginBottom: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#2D2D2D' }}>
                Popular Help Topics
              </h4>
            </div>

            {/* List Box */}
            <div style={{
              background: '#FFFFFF',
              border: '0.5px solid #A9CEF3',
              borderRadius: '8px',
              overflow: 'hidden',
              marginBottom: '14px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              {helpTopics.map((topic, idx) => (
                <div 
                  key={idx}
                  onClick={() => onNavigate(topic.target)}
                  style={{
                    padding: '11px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: idx !== helpTopics.length - 1 ? '1px solid #F1F5F9' : 'none',
                    cursor: 'pointer',
                    background: '#FFFFFF',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#A9CEF340'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
                >
                  <span style={{ fontSize: '13px', color: '#2D2D2D' }}>
                    {topic.title}
                  </span>
                  <ChevronRight size={17} color="#2D2D2D" />
                </div>
              ))}
            </div>

            {/* Helpdesk & Grievance Split Box matching Screenshot 2 */}
            <div style={{
              background: '#FFFFFF',
              border: '0.5px solid #A9CEF3',
              borderRadius: '8px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              <div style={{ flex: 1, textAlign: 'center', borderRight: '2px solid #E2E8F0', paddingRight: '12px' }}>
                <span style={{ fontSize: '12px', color: '#2D2D2D', lineHeight: 1.3 }}>
                  Help Desk Number:<br />
                  <b style={{ fontSize: '14px', fontWeight: 700, color: '#2D2D2D' }}>1800-103-4786</b>
                </span>
              </div>
              
              <div style={{ flex: 1.25, textAlign: 'center', paddingLeft: '12px' }}>
                <span style={{ fontSize: '12px', color: '#2D2D2D', lineHeight: 1.3 }}>
                  Log/Track Your Issues here<br />
                  <a 
                    href="https://selfservice.gstsystem.in/" 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ fontSize: '14px', fontWeight: 700, color: '#2C4E86', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Grievance Redressal <ExternalLink size={12} />
                  </a>
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* ROW 2: Upcoming Due Dates (Left ~60%) & GST Media (Right ~40%) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 1fr)', gap: '28px' }}>
          
          {/* Left: Upcoming Due Dates */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#2D2D2D' }}>
                Upcoming Due Dates
              </h4>
              <a 
                href="#pdf" 
                onClick={downloadPdfNotice}
                style={{ fontSize: '13px', fontWeight: 700, color: '#2C4E86', textTransform: 'uppercase', textDecoration: 'none' }}
              >
                DOWNLOAD PDF
              </a>
            </div>

            {/* 4-Column Due Dates Table matching Screenshot 3 */}
            <div style={{
              background: '#FFFFFF',
              border: '0.5px solid #A9CEF3',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              
              {/* Header Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', borderBottom: '0.5px solid #A9CEF3' }}>
                <div style={{ background: '#FFFFFF', padding: '16px 12px', fontWeight: 700, fontSize: '15px', color: '#2D2D2D', borderRight: '0.5px solid #A9CEF3' }}>
                  Monthly
                </div>
                <div style={{ background: '#FFFFFF', padding: '16px 12px', fontWeight: 700, fontSize: '15px', color: '#2D2D2D', borderRight: '0.5px solid #A9CEF3' }}>
                  Quarterly
                </div>
                <div style={{ background: '#E3EEFF', padding: '16px 12px', fontWeight: 700, fontSize: '15px', color: '#2D2D2D', textAlign: 'center' }}>
                  Other Due Dates
                </div>
              </div>

              {/* Table Rows (3 Rows x 4 Columns) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
                
                {/* Row 1 */}
                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-3B (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    Oct 20th, 2026 <Info size={12} color="#64748B" title="Turnover exceeding 5 Cr or opted to file monthly return" style={{ cursor: 'help' }} />
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-3B (Jul-Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    Oct 22nd, 24th, 2026 <Info size={12} color="#64748B" title="Opted for quarterly filing as per QRMP scheme" style={{ cursor: 'help' }} />
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-5 (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 13th, 2026
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderBottom: '0.5px solid #A9CEF3', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-5A (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 20th, 2026
                  </div>
                </div>

                {/* Row 2 */}
                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-1 (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    Oct 11th, 2026 <Info size={12} color="#64748B" title="Outward supplies monthly filing" style={{ cursor: 'help' }} />
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-1 (Jul-Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    Oct 13th, 2026 <Info size={12} color="#64748B" title="QRMP scheme quarterly filing" style={{ cursor: 'help' }} />
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', borderBottom: '0.5px solid #A9CEF3', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-6 (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 13th, 2026
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderBottom: '0.5px solid #A9CEF3', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-7 (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 10th, 2026
                  </div>
                </div>

                {/* Row 3 */}
                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>IFF (Optional) (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    NA <Info size={12} color="#64748B" title="Invoice Furnishing Facility" style={{ cursor: 'help' }} />
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', background: '#FFFFFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>CMP-08 (Jul-Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 18th, 2026
                  </div>
                </div>

                <div style={{ padding: '16px 10px', borderRight: '0.5px solid #A9CEF3', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>GSTR-8 (Sep, 2026)</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2D2D2D' }}>
                    Oct 10th, 2026
                  </div>
                </div>

                <div style={{ padding: '16px 10px', background: '#E3EEFF' }}>
                  <div style={{ fontSize: '12px', color: '#2D2D2D', marginBottom: '4px' }}>RFD-10</div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#2D2D2D', lineHeight: 1.25 }}>
                    2 years from the last day of the quarter in which supply was received
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* Right: GST Media */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#2D2D2D' }}>
                GST Media
              </h4>
              <a 
                href="https://www.youtube.com/channel/UCFYpOk92qurlO5t-Z_y-bOQ" 
                target="_blank" 
                rel="noreferrer"
                style={{ fontSize: '13px', fontWeight: 700, color: '#2C4E86', textTransform: 'uppercase', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
              >
                VIEW ALL <ExternalLink size={12} />
              </a>
            </div>

            {/* Video Cards Box */}
            <div style={{
              background: '#FFFFFF',
              border: '0.5px solid #A9CEF3',
              borderRadius: '8px',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              {videos.map((vid, idx) => (
                <div 
                  key={vid.id}
                  onClick={() => setSelectedVideo(vid)}
                  style={{
                    background: vid.isOdd ? '#FFFFFF' : '#E3EEFF',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    borderBottom: idx !== videos.length - 1 ? '1px solid #EBEBEB' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => { if (vid.isOdd) e.currentTarget.style.background = '#F1F7FF'; }}
                  onMouseLeave={(e) => { if (vid.isOdd) e.currentTarget.style.background = '#FFFFFF'; }}
                >
                  {/* Real YouTube Video Thumbnail */}
                  <div style={{ position: 'relative', width: '104px', height: '62px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', background: '#000' }}>
                    <img 
                      src={vid.thumb} 
                      alt={vid.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.25)' }}>
                      <PlayCircle size={22} color="#FFFFFF" fill="#DC2626" />
                    </div>
                  </div>

                  {/* Video Title and Upload Date */}
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 5px 0', fontSize: '13px', fontWeight: 600, color: '#2C4E86', lineHeight: 1.35 }}>
                      {vid.title}
                    </p>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>
                      Uploaded On: {vid.uploadDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>

      {/* Advisory Modal */}
      {activeAdvisory && (
        <div className="modal-overlay" onClick={() => setActiveAdvisory(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h3>{activeAdvisory.title}</h3>
              <button onClick={() => setActiveAdvisory(null)} style={{ background: 'none', border: 'none', color: '#FFF', fontSize: '1.2rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Date: {activeAdvisory.date}</span>
                <span className="badge badge-info">{activeAdvisory.module}</span>
              </div>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#334155' }}>
                {activeAdvisory.content}
              </p>
              <div style={{ marginTop: '20px', textAlign: 'right' }}>
                <button onClick={() => setActiveAdvisory(null)} className="btn btn-primary" style={{ padding: '6px 16px' }}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {selectedVideo && (
        <div className="modal-overlay" onClick={() => setSelectedVideo(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '720px', padding: '0', overflow: 'hidden' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '600px' }}>
                {selectedVideo.title}
              </h3>
              <button onClick={() => setSelectedVideo(null)} style={{ background: 'none', border: 'none', color: '#FFF', fontSize: '1.2rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
              <iframe 
                src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1`} 
                title={selectedVideo.title}
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
