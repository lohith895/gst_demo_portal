import React from 'react';
import { Bell } from 'lucide-react';

export default function AlertTicker() {
  const maintenanceText = "We shall be enhancing services on the GST portal on : 7th October’26 12:00 AM onwards. GST Portal services will not be available until 7th October’26 6:30 AM. The inconvenience caused is regretted.";

  const alerts = [
    maintenanceText,
    maintenanceText
  ];

  return (
    <div style={{
      background: '#FFF9D7',
      borderTop: '1px solid #F1E4A8',
      borderBottom: '1px solid #F1E4A8',
      padding: '7px 0',
      display: 'flex',
      alignItems: 'center',
      fontSize: '13px',
      color: '#DC2626',
      fontWeight: 600,
      fontFamily: 'Helvetica, Arial, sans-serif'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        
        {/* Red Bell Icon matching Screenshot 2 */}
        <div style={{ display: 'flex', alignItems: 'center', color: '#DC2626', flexShrink: 0 }}>
          <Bell size={16} fill="#DC2626" color="#DC2626" />
        </div>
        
        {/* Marquee ticker with Red and Bold Font */}
        <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', width: '100%', color: '#DC2626', fontWeight: 600 }}>
          <marquee scrollamount="5" onMouseEnter={(e) => e.target.stop()} onMouseLeave={(e) => e.target.start()}>
            {alerts.join('  \u00A0\u00A0\u00A0\u00A0\u00A0\u2022\u00A0\u00A0\u00A0\u00A0\u00A0  ')}
          </marquee>
        </div>

      </div>
    </div>
  );
}
