import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { lookupDistrictCoordinates } from '../../data/indianDistrictCoordinates';

export default function GstInteractiveMap({
  latitude,
  longitude,
  district = '',
  state = '',
  city = '',
  searchPlaceholder = 'Enter Address or Latitude, Longitude',
  height = '260px',
  onLocationChange,
  showSearch = true,
  interactive = true,
  style = {}
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const isInternalUpdateRef = useRef(false);

  const [searchVal, setSearchVal] = useState('');
  const [popupVisible, setPopupVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(13);

  // Helper to parse default lat/lng safely
  const parseCoords = useCallback(() => {
    let lat = parseFloat(latitude);
    let lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) {
      // Try district lookup
      const dMatch = lookupDistrictCoordinates(district || city);
      if (dMatch) {
        lat = dMatch.lat;
        lng = dMatch.lng;
      } else {
        // Default to Vijayawada / NTR (16.5062, 80.6480)
        lat = 16.5062;
        lng = 80.6480;
      }
    }
    return [lat, lng];
  }, [latitude, longitude, district, city]);

  // Create custom GST green map pin icon with optional tooltip popup
  const createPinIcon = useCallback((showTooltip) => {
    return L.divIcon({
      className: 'gst-interactive-marker',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;user-select:none;">
          ${showTooltip ? `
            <div id="gst-marker-prefilled-popup" style="background:#FFFFFF;border:1px solid #CBD5E1;border-radius:3px;padding:5px 12px;font-size:11px;color:#262626;box-shadow:0 2px 6px rgba(0,0,0,0.22);white-space:nowrap;margin-bottom:6px;position:relative;display:flex;align-items:center;gap:8px;font-family:sans-serif;">
              <span>Marker pointing the prefilled address</span>
              <span id="gst-marker-close-btn" style="cursor:pointer;color:#64748B;font-size:11px;font-weight:bold;line-height:1;">×</span>
            </div>
          ` : ''}
          <div style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));cursor:grab;">
            <svg width="28" height="36" viewBox="0 0 24 32">
              <path d="M12 0C6.48 0 2 4.48 2 10c0 7.5 10 20 10 20s10-12.5 10-20c0-5.52-4.48-10-10-10z" fill="#1F6327" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="12" cy="10" r="4" fill="#FFFFFF" />
            </svg>
          </div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const [initLat, initLng] = parseCoords();

    // Prevent re-initialization if already created
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    const map = L.map(mapContainerRef.current, {
      center: [initLat, initLng],
      zoom: 13,
      zoomControl: false, // We supply custom GST matching zoom controls
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // Use OpenStreetMap standard tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c']
    }).addTo(map);

    // Add Draggable Marker
    const marker = L.marker([initLat, initLng], {
      icon: createPinIcon(popupVisible),
      draggable: interactive
    }).addTo(map);

    markerRef.current = marker;

    // Click on map to move marker
    if (interactive) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        isInternalUpdateRef.current = true;
        if (onLocationChange) {
          onLocationChange({
            lat: lat.toFixed(7),
            lng: lng.toFixed(7)
          });
        }
      });

      // Drag marker event
      marker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        isInternalUpdateRef.current = true;
        if (onLocationChange) {
          onLocationChange({
            lat: lat.toFixed(7),
            lng: lng.toFixed(7)
          });
        }
      });
    }

    // Zoom change listener
    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    // Handle close button on popup
    const containerElem = mapContainerRef.current;
    const handlePopupCloseClick = (e) => {
      if (e.target && e.target.id === 'gst-marker-close-btn') {
        e.stopPropagation();
        setPopupVisible(false);
      }
    };
    containerElem.addEventListener('click', handlePopupCloseClick);

    // Initial resize trigger after container layout
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      containerElem.removeEventListener('click', handlePopupCloseClick);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []); // Run once on mount

  // Update marker icon when popupVisible changes
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setIcon(createPinIcon(popupVisible));
    }
  }, [popupVisible, createPinIcon]);

  // Respond to District or City changes from the parent form
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }

    const query = district || city;
    if (!query) return;

    const match = lookupDistrictCoordinates(query);
    if (match) {
      const newLat = match.lat;
      const newLng = match.lng;
      const newZoom = match.zoom || 13;

      markerRef.current.setLatLng([newLat, newLng]);
      mapInstanceRef.current.flyTo([newLat, newLng], newZoom, {
        duration: 0.8
      });

      if (onLocationChange) {
        onLocationChange({
          lat: newLat.toFixed(7),
          lng: newLng.toFixed(7),
          district: match.name || query
        });
      }
    }
  }, [district, city]);

  // Respond to external latitude / longitude prop changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
      const curLatLng = markerRef.current.getLatLng();
      const dist = Math.abs(curLatLng.lat - lat) + Math.abs(curLatLng.lng - lng);
      if (dist > 0.0001) {
        markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.setView([lat, lng]);
      }
    }
  }, [latitude, longitude]);

  // Handle Search Execution (by coordinates or district/place name)
  const handleExecuteSearch = (queryStr) => {
    const q = (queryStr || searchVal).trim();
    if (!q || !mapInstanceRef.current || !markerRef.current) return;

    // 1. Check if user entered Lat, Lng e.g. "16.5062, 80.6480"
    const coordParts = q.split(',');
    if (coordParts.length === 2) {
      const lat = parseFloat(coordParts[0].trim());
      const lng = parseFloat(coordParts[1].trim());
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.flyTo([lat, lng], 15, { duration: 0.8 });
        if (onLocationChange) {
          onLocationChange({
            lat: lat.toFixed(7),
            lng: lng.toFixed(7),
            address: q
          });
        }
        return;
      }
    }

    // 2. Check Indian Districts & Cities database
    const match = lookupDistrictCoordinates(q);
    if (match) {
      const lat = match.lat;
      const lng = match.lng;
      markerRef.current.setLatLng([lat, lng]);
      mapInstanceRef.current.flyTo([lat, lng], match.zoom || 14, { duration: 0.8 });
      if (onLocationChange) {
        onLocationChange({
          lat: lat.toFixed(7),
          lng: lng.toFixed(7),
          district: match.name,
          address: q
        });
      }
      return;
    }

    // 3. Fallback: Search Nominatim OpenStreetMap API
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ', India')}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          markerRef.current.setLatLng([lat, lng]);
          mapInstanceRef.current.flyTo([lat, lng], 14, { duration: 0.8 });
          if (onLocationChange) {
            onLocationChange({
              lat: lat.toFixed(7),
              lng: lng.toFixed(7),
              address: data[0].display_name
            });
          }
        }
      })
      .catch(() => {
        // Fallback silently if offline or blocked
      });
  };

  // Zoom control helpers
  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  // Toggle Fullscreen mode
  const handleToggleFullscreen = () => {
    const container = mapContainerRef.current?.parentElement;
    if (!container) return;

    if (!document.fullscreenElement) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }

    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 250);
  };

  return (
    <div 
      style={{
        position: 'relative',
        width: '100%',
        height: isFullscreen ? '100vh' : height,
        border: '1px solid #CBD5E1',
        marginBottom: '12px',
        overflow: 'hidden',
        background: '#E2E8F0',
        borderRadius: '2px',
        ...style
      }}
    >
      {/* Real Interactive Leaflet Map Container */}
      <div 
        ref={mapContainerRef} 
        style={{ 
          width: '100%', 
          height: '100%', 
          zIndex: 1 
        }} 
      />

      {/* Top-Left Map Search Bar matching exact Screenshot */}
      {showSearch && (
        <div 
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            padding: '4px 8px',
            width: '270px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
            zIndex: 1000
          }}
        >
          <span 
            onClick={() => handleExecuteSearch()}
            style={{ fontSize: '13px', color: '#475569', marginRight: '6px', cursor: 'pointer' }}
            title="Search Location"
          >
            🔍
          </span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchVal}
            onChange={(e) => {
              setSearchVal(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleExecuteSearch();
              }
            }}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '11.5px',
              color: '#262626',
              background: 'transparent'
            }}
          />
          {searchVal && (
            <span
              onClick={() => {
                setSearchVal('');
              }}
              style={{ fontSize: '13px', color: '#94A3B8', cursor: 'pointer', marginLeft: '4px', fontWeight: 'bold' }}
              title="Clear"
            >
              ×
            </span>
          )}
        </div>
      )}

      {/* Top-Right Fullscreen Icon matching exact Screenshot */}
      <button
        type="button"
        onClick={handleToggleFullscreen}
        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px',
          color: '#334155',
          cursor: 'pointer',
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          zIndex: 1000,
          padding: 0
        }}
      >
        ⛶
      </button>

      {/* Right Zoom Controls (+ / −) matching exact Screenshot */}
      <div 
        style={{
          position: 'absolute',
          right: '8px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(71, 85, 105, 0.9)',
          borderRadius: '2px',
          overflow: 'hidden',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          zIndex: 1000
        }}
      >
        <button 
          type="button" 
          onClick={handleZoomIn}
          title="Zoom In"
          style={{ 
            width: '26px', 
            height: '26px', 
            border: 'none', 
            borderBottom: '1px solid rgba(255,255,255,0.3)', 
            background: 'transparent', 
            color: '#FFFFFF', 
            fontSize: '15px',
            fontWeight: 700, 
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          +
        </button>
        <button 
          type="button" 
          onClick={handleZoomOut}
          title="Zoom Out"
          style={{ 
            width: '26px', 
            height: '26px', 
            border: 'none', 
            background: 'transparent', 
            color: '#FFFFFF', 
            fontSize: '15px',
            fontWeight: 700, 
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          −
        </button>
      </div>

      {/* Bottom-Left Scale Bar matching Screenshot */}
      <div 
        style={{
          position: 'absolute',
          bottom: '6px',
          left: '8px',
          background: 'rgba(255,255,255,0.85)',
          border: '1px solid #64748B',
          borderTop: 'none',
          padding: '1px 8px',
          fontSize: '9.5px',
          color: '#1E293B',
          fontFamily: 'sans-serif',
          zIndex: 1000,
          pointerEvents: 'none'
        }}
      >
        {currentZoom > 14 ? '500 m' : currentZoom > 11 ? '5 km' : currentZoom > 8 ? '50 km' : '500 km'}
      </div>

      {/* Bottom-Right MAPPLS | MapmyIndia Branding matching Screenshot */}
      <div 
        style={{
          position: 'absolute',
          bottom: '4px',
          right: '8px',
          textAlign: 'right',
          zIndex: 1000,
          pointerEvents: 'none'
        }}
      >
        <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.3px', background: 'rgba(255,255,255,0.7)', padding: '0 4px', borderRadius: '2px' }}>
          <span style={{ color: '#0284C7' }}>MAPPLS</span>
          <span style={{ color: '#64748B', margin: '0 3px' }}>|</span>
          <span style={{ color: '#EA580C' }}>MapmyIndia</span>
        </div>
        <div style={{ fontSize: '9px', color: '#1E293B', background: 'rgba(255,255,255,0.75)', padding: '0 4px', marginTop: '1px' }}>
          Map data ©2026 MapmyIndia
        </div>
      </div>
    </div>
  );
}
