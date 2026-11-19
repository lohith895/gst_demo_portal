import React from 'react';
import AlertTicker from '../common/AlertTicker';

export default function LandingPage() {
  return (
    <div style={{ background: '#F8FAFE', minHeight: '80vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* 1. Hero Honeycomb Banner Image */}
      <div style={{ width: '100%', overflow: 'hidden', background: '#0B2E59', borderBottom: '1px solid #CBD5E1' }}>
        <img 
          src="/images/banner_image1.jpg" 
          alt="GST Collage Banner" 
          style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '420px', objectFit: 'cover' }} 
        />
      </div>

      {/* 2. Advisory Alert Ticker (Placed directly below image) */}
      <AlertTicker />

    </div>
  );
}
