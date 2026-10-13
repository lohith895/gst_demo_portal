import React from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { EMBLEM_DATA_URI, QR_CODE_DATA_URI } from './certificateAssets';

// Format date to DD/MM/YYYY
export const formatDisplayDate = (rawDate) => {
  if (!rawDate) return '04/12/2019';
  if (rawDate.includes('/')) return rawDate;
  const parts = rawDate.split('-');
  if (parts.length === 3) {
    return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
  }
  return rawDate;
};

// Parse principal address breakdown dynamically from taxpayer profile
export const parseAddressDetails = (tp) => {
  if (!tp) {
    return {
      floorNo: 'Ground Floor',
      buildingNo: 'Plot No. 14',
      street: 'Industrial Area',
      locality: 'Khammam',
      city: 'Khammam',
      district: 'Khammam',
      state: 'Telangana',
      pincode: '507001'
    };
  }

  const p = (tp.placesOfBusiness && tp.placesOfBusiness.find(pb => pb.type === 'Principal')) 
    || (tp.placesOfBusiness && tp.placesOfBusiness[0]) 
    || {};

  const floorNo = p.floorNo || tp.floorNo || 'Ground Floor';
  let buildingNo = p.buildingFlatNo || p.premisesBuildingName || tp.buildingNo || '';
  let street = p.roadStreet || p.nearbyLandmark || tp.street || '';
  let locality = p.locality || p.wardCircleChargeUnit || tp.locality || '';
  let city = p.cityTownVillage || tp.city || tp.district || '';
  const district = p.district || tp.district || city || '';
  const state = p.state || tp.stateName || 'Telangana';
  const pincode = p.pincode || tp.pincode || '500001';

  const rawAddr = p.address || tp.address || '';
  if (!buildingNo || !street) {
    const clean = rawAddr.replace(/PIN:?\s*\d+/gi, '').trim();
    const parts = clean.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 4) {
      buildingNo = buildingNo || parts[0];
      street = street || parts[1];
      locality = locality || parts[2];
      city = city || parts[3].split('-')[0].trim();
    } else if (parts.length === 3) {
      buildingNo = buildingNo || parts[0];
      street = street || parts[1];
      locality = locality || parts[1];
      city = city || parts[2].split('-')[0].trim();
    } else if (parts.length === 2) {
      buildingNo = buildingNo || parts[0];
      street = street || parts[1];
      locality = locality || parts[1];
    } else if (parts.length === 1) {
      buildingNo = buildingNo || parts[0];
      street = street || parts[0];
    }
  }

  return {
    floorNo: floorNo || 'Ground Floor',
    buildingNo: buildingNo || 'Plot No. 14',
    street: street || 'Main Road',
    locality: locality || district || 'City Area',
    city: city || district || 'City',
    district: district || 'District',
    state: state || 'State',
    pincode: pincode || '500001'
  };
};

// Promoters / Directors - WITHOUT any person photos!
export const getPromotersList = (tp) => {
  if (!tp) {
    return [
      {
        srNo: 1,
        name: 'BHUKYA NAVEEN KUMAR',
        designation: 'PROPRIETOR',
        state: 'Telangana'
      }
    ];
  }

  if (tp.promoters && tp.promoters.length > 0) {
    return tp.promoters.map((p, idx) => ({
      srNo: idx + 1,
      name: (p.name || '').toUpperCase(),
      designation: (p.designation || (tp.constitution === 'Proprietorship' ? 'PROPRIETOR' : 'DIRECTOR')).toUpperCase(),
      state: p.state || p.residentialAddress?.split(',').slice(-2, -1)[0]?.trim() || tp.stateName || 'Telangana'
    }));
  }

  if (tp.authorizedSignatories && tp.authorizedSignatories.length > 0) {
    return tp.authorizedSignatories.map((sig, idx) => ({
      srNo: idx + 1,
      name: (sig.name || '').toUpperCase(),
      designation: (sig.designation || (tp.constitution === 'Proprietorship' ? 'PROPRIETOR' : 'DIRECTOR')).toUpperCase(),
      state: tp.stateName || 'Telangana'
    }));
  }

  const defaultDesig = tp.constitution === 'Proprietorship' ? 'PROPRIETOR' 
    : tp.constitution === 'Partnership' ? 'PARTNER' 
    : 'MANAGING DIRECTOR';

  return [
    {
      srNo: 1,
      name: (tp.legalName || 'BHUKYA NAVEEN KUMAR').toUpperCase(),
      designation: defaultDesig,
      state: tp.stateName || 'Telangana'
    }
  ];
};

/**
 * Bulletproof 3-Page Direct PDF Generator
 * Renders each page separately onto an exact A4 page with high resolution.
 */
export async function downloadRegistrationCertificatePdf(taxpayer, prefixId = '') {
  const gstin = taxpayer?.gstin || 'CERTIFICATE';
  const p1Id = prefixId ? `${prefixId}-p1` : 'gst-reg06-page-1';
  const p2Id = prefixId ? `${prefixId}-p2` : 'gst-reg06-page-2';
  const p3Id = prefixId ? `${prefixId}-p3` : 'gst-reg06-page-3';

  const pageIds = [p1Id, p2Id, p3Id];
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  for (let i = 0; i < pageIds.length; i++) {
    const el = document.getElementById(pageIds[i]);
    if (!el) {
      throw new Error(`Certificate page element not found: ${pageIds[i]}`);
    }

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#FFFFFF',
      windowWidth: 1200
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  pdf.save(`Registration_Certificate_Form_GST_REG-06_${gstin}.pdf`);
  return true;
}

/**
 * 3-Page Form GST REG-06 Certificate Template
 * Page 1: Form GST REG-06 Registration Certificate
 * Page 2: Annexure A (Additional Places of Business)
 * Page 3: Annexure B (Promoters / Directors without person photos)
 */
export default function GstRegistrationCertificatePages({ taxpayer, idPrefix = '' }) {
  const tp = taxpayer || {
    gstin: '36CBLPB4378Q1ZY',
    legalName: 'BHUKYA NAVEEN KUMAR',
    tradeName: 'NP ENGINEERING WORKS',
    constitution: 'Proprietorship',
    taxpayerType: 'Regular',
    regDate: '2019-12-04',
    stateName: 'Telangana',
    district: 'Khammam'
  };

  const address = parseAddressDetails(tp);
  const promoters = getPromotersList(tp);
  const issueDate = formatDisplayDate(tp.regDate);
  const additionalPlacesCount = tp.placesOfBusiness 
    ? tp.placesOfBusiness.filter(p => p.type !== 'Principal').length 
    : 0;

  const approvingOfficer = tp.officerName || 'Superintendent of Central Tax';
  const jurisdictionalOffice = tp.centerJurisdiction || tp.stateJurisdiction || (tp.district ? `${tp.district} Circle, ${tp.stateName}` : 'Central Tax Division');

  // Digital Signature Timestamp formatted from issueDate
  const sigDateParts = issueDate.split('/');
  const sigDateFormatted = sigDateParts.length === 3 
    ? `${sigDateParts[2]}.${sigDateParts[1]}.${sigDateParts[0]}` 
    : '2019.12.04';

  const p1Id = idPrefix ? `${idPrefix}-p1` : 'gst-reg06-page-1';
  const p2Id = idPrefix ? `${idPrefix}-p2` : 'gst-reg06-page-2';
  const p3Id = idPrefix ? `${idPrefix}-p3` : 'gst-reg06-page-3';

  return (
    <div className="gst-certificate-3pages" style={{ backgroundColor: '#FFFFFF', color: '#002D62', fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
      
      {/* ========================================================================= */}
      {/* PAGE 1: Form GST REG-06 Registration Certificate                         */}
      {/* ========================================================================= */}
      <div 
        id={p1Id}
        className="pdf-page-container" 
        style={{
          width: '794px',
          height: '1123px',
          maxHeight: '1123px',
          backgroundColor: '#FFFFFF',
          padding: '36px 36px 30px 36px',
          boxSizing: 'border-box',
          position: 'relative',
          color: '#002D62',
          overflow: 'hidden'
        }}
      >
        {/* Diagonal Faint Watermark */}
        <div 
          className="watermark"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%) rotate(-45deg)',
            fontSize: '52px',
            fontWeight: 700,
            color: 'rgba(180, 195, 215, 0.28)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 0,
            userSelect: 'none',
            letterSpacing: '2px'
          }}
        >
          Goods and Services Tax
        </div>

        <div className="content-layer" style={{ position: 'relative', zIndex: 1 }}>
          
          {/* Top Right (Amended) */}
          <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 700, color: '#002D62', marginBottom: '4px' }}>
            (Amended)
          </div>

          {/* Ashoka Lion Emblem */}
          <div style={{ textAlign: 'center', marginBottom: '4px' }}>
            <img 
              src={EMBLEM_DATA_URI} 
              alt="Emblem of India" 
              style={{ width: '48px', height: '62px', objectFit: 'contain' }} 
            />
          </div>

          {/* Main Titles matching Government of India Certificate */}
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#002D62', lineHeight: 1.25 }}>
              Government of India
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#002D62', lineHeight: 1.25, marginTop: '2px' }}>
              Form GST REG-06
            </div>
            <div style={{ fontSize: '11.5px', fontStyle: 'italic', color: '#002D62', lineHeight: 1.25, marginTop: '1px' }}>
              [See Rule 10(1)]
            </div>
            <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#002D62', lineHeight: 1.25, marginTop: '3px' }}>
              Registration Certificate
            </div>
            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#002D62', marginTop: '6px' }}>
              Registration Number : {tp.gstin}
            </div>
          </div>

          {/* 9-Row Main Details Table */}
          <table 
            className="border-table" 
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '11.5px',
              lineHeight: 1.35,
              border: '1px solid #002D62'
            }}
          >
            <tbody>
              {/* Row 1 */}
              <tr>
                <td style={{ border: '1px solid #002D62', width: '32px', textAlign: 'center', fontWeight: 700, padding: '5px' }}>1.</td>
                <td style={{ border: '1px solid #002D62', width: '220px', fontWeight: 700, padding: '5px 8px' }}>Legal Name</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }}>{tp.legalName}</td>
              </tr>
              {/* Row 2 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>2.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Trade Name, if any</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }}>{tp.tradeName || tp.legalName}</td>
              </tr>
              {/* Row 3 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>3.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Additional trade names, if any</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{tp.additionalTradeNames || ''}</td>
              </tr>
              {/* Row 4 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>4.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Constitution of Business</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{tp.constitution || 'Proprietorship'}</td>
              </tr>
              {/* Row 5: Address Breakdown */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '6px' }}>5.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '6px 8px', verticalAlign: 'top' }}>
                  Address of Principal Place of Business
                </td>
                <td style={{ border: '1px solid #002D62', padding: '6px 8px' }}>
                  <div><strong>Floor No.:</strong> {address.floorNo}</div>
                  <div><strong>Building No./Flat No.:</strong> {address.buildingNo}</div>
                  <div><strong>Road/Street:</strong> {address.street}</div>
                  <div><strong>Locality/Sub Locality:</strong> {address.locality}</div>
                  <div><strong>City/Town/Village:</strong> {address.city}</div>
                  <div><strong>District:</strong> {address.district}</div>
                  <div><strong>State:</strong> {address.state}</div>
                  <div><strong>PIN Code:</strong> {address.pincode}</div>
                </td>
              </tr>
              {/* Row 6 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>6.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Date of Liability</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{issueDate}</td>
              </tr>
              {/* Row 7 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>7.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Date of Validity</td>
                <td style={{ border: '1px solid #002D62', padding: '0px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '50px', padding: '5px 8px', borderRight: '1px solid #002D62' }}>From</td>
                        <td style={{ width: '110px', padding: '5px 8px', borderRight: '1px solid #002D62' }}>{issueDate}</td>
                        <td style={{ width: '40px', padding: '5px 8px', borderRight: '1px solid #002D62' }}>To</td>
                        <td style={{ padding: '5px 8px' }}>Not Applicable</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              {/* Row 8: Type of Registration with QR Code */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>8.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Type of Registration</td>
                <td style={{ border: '1px solid #002D62', padding: '4px 8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{tp.taxpayerType || 'Regular'}</span>
                    <img 
                      src={QR_CODE_DATA_URI} 
                      alt="Verification QR" 
                      style={{ width: '38px', height: '38px', objectFit: 'contain' }}
                    />
                  </div>
                </td>
              </tr>
              {/* Row 9 */}
              <tr>
                <td style={{ border: '1px solid #002D62', textAlign: 'center', fontWeight: 700, padding: '5px' }}>9.</td>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '5px 8px' }}>Particulars of Approving</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>Centre Goods and Services Tax Act, 2017</td>
              </tr>
              {/* Signature Row */}
              <tr>
                <td style={{ border: '1px solid #002D62', fontWeight: 700, padding: '8px', verticalAlign: 'top' }} colSpan={2}>
                  Signature
                </td>
                <td style={{ border: '1px solid #002D62', padding: '8px 12px', textAlign: 'center' }}>
                  <div style={{ display: 'inline-block', textAlign: 'center', margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        backgroundColor: '#EAB308',
                        color: '#000000',
                        fontWeight: 900,
                        fontSize: '12px'
                      }}>?</span>
                      <span style={{ fontWeight: 700, fontSize: '12px', color: '#0F172A' }}>
                        Signature Not Verified
                      </span>
                    </div>
                    <div style={{ fontSize: '9.5px', color: '#1E293B', marginTop: '3px' }}>
                      Digitally signed by DS GOODS AND SERVICES TAX NETWORK 15
                    </div>
                    <div style={{ fontSize: '9.5px', color: '#1E293B' }}>
                      Date: {sigDateFormatted} 19:00:18 IST
                    </div>
                  </div>
                </td>
              </tr>
              {/* Approving Officer Name */}
              <tr>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }} colSpan={2}>Name</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{approvingOfficer}</td>
              </tr>
              {/* Designation */}
              <tr>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }} colSpan={2}>Designation</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>Superintendent</td>
              </tr>
              {/* Jurisdictional Office */}
              <tr>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }} colSpan={2}>Jurisdictional Office</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{jurisdictionalOffice}</td>
              </tr>
              {/* Date of Issue */}
              <tr>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px', fontWeight: 700 }} colSpan={2}>Date of issue of Certificate</td>
                <td style={{ border: '1px solid #002D62', padding: '5px 8px' }}>{issueDate}</td>
              </tr>
            </tbody>
          </table>

          {/* Statutory Note */}
          <div style={{ fontSize: '11px', color: '#002D62', marginTop: '8px', lineHeight: 1.35 }}>
            <strong>Note:</strong> The registration certificate is required to be prominently displayed at all places of Business/Office(s) in the State.
          </div>

          {/* System Generated Disclaimer */}
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#002D62', marginTop: '14px', lineHeight: 1.35 }}>
            This is a system generated digitally signed Registration Certificate issued based on the approval of application granted on {issueDate} by the jurisdictional authority.
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* PAGE 2: Annexure A (Details of Additional Place of Business)              */}
      {/* ========================================================================= */}
      <div 
        id={p2Id}
        className="pdf-page-container" 
        style={{
          width: '794px',
          height: '1123px',
          maxHeight: '1123px',
          backgroundColor: '#FFFFFF',
          padding: '36px 36px 30px 36px',
          boxSizing: 'border-box',
          position: 'relative',
          color: '#002D62',
          overflow: 'hidden'
        }}
      >
        {/* Diagonal Faint Watermark */}
        <div 
          className="watermark"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%) rotate(-45deg)',
            fontSize: '52px',
            fontWeight: 700,
            color: 'rgba(180, 195, 215, 0.28)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 0,
            userSelect: 'none',
            letterSpacing: '2px'
          }}
        >
          Goods and Services Tax
        </div>

        <div className="content-layer" style={{ position: 'relative', zIndex: 1 }}>
          
          {/* Top Right Annexure A */}
          <div style={{ textAlign: 'right', fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '4px' }}>
            Annexure A
          </div>

          {/* Ashoka Lion Emblem */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img 
              src={EMBLEM_DATA_URI} 
              alt="Emblem of India" 
              style={{ width: '48px', height: '62px', objectFit: 'contain' }} 
            />
          </div>

          {/* Identification Lines */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '18px' }}>
              Goods and Services Tax Identification Number: {tp.gstin}
            </div>

            <div style={{ fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '22px' }}>
              Details of Additional Place of Business(s)
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', rowGap: '12px', fontSize: '12.5px' }}>
              <div style={{ fontWeight: 700, color: '#002D62' }}>Legal Name</div>
              <div style={{ fontWeight: 700, color: '#002D62' }}>{tp.legalName}</div>

              <div style={{ fontWeight: 700, color: '#002D62' }}>Trade Name, if any</div>
              <div style={{ fontWeight: 700, color: '#002D62' }}>{tp.tradeName || tp.legalName}</div>

              <div style={{ fontWeight: 700, color: '#002D62' }}>Additional trade names, if any</div>
              <div style={{ color: '#002D62' }}>{tp.additionalTradeNames || ''}</div>
            </div>
          </div>

          {/* Summary Count Line */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            maxWidth: '520px',
            fontSize: '13px',
            fontWeight: 700,
            color: '#002D62',
            marginTop: '36px'
          }}>
            <span>Total Number of Additional Places of Business(s) in the State</span>
            <span style={{ fontSize: '14px' }}>{additionalPlacesCount}</span>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* PAGE 3: Annexure B (Key Managerial Persons / Directors - NO PHOTOS)       */}
      {/* ========================================================================= */}
      <div 
        id={p3Id}
        className="pdf-page-container" 
        style={{
          width: '794px',
          height: '1123px',
          maxHeight: '1123px',
          backgroundColor: '#FFFFFF',
          padding: '36px 36px 30px 36px',
          boxSizing: 'border-box',
          position: 'relative',
          color: '#002D62',
          overflow: 'hidden'
        }}
      >
        {/* Diagonal Faint Watermark */}
        <div 
          className="watermark"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%) rotate(-45deg)',
            fontSize: '52px',
            fontWeight: 700,
            color: 'rgba(180, 195, 215, 0.28)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 0,
            userSelect: 'none',
            letterSpacing: '2px'
          }}
        >
          Goods and Services Tax
        </div>

        <div className="content-layer" style={{ position: 'relative', zIndex: 1 }}>
          
          {/* Top Right Annexure B */}
          <div style={{ textAlign: 'right', fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '4px' }}>
            Annexure B
          </div>

          {/* Ashoka Lion Emblem */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img 
              src={EMBLEM_DATA_URI} 
              alt="Emblem of India" 
              style={{ width: '48px', height: '62px', objectFit: 'contain' }} 
            />
          </div>

          {/* Identification Lines */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '18px' }}>
              Goods and Services Tax Identification Number: {tp.gstin}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', rowGap: '12px', fontSize: '12.5px', marginBottom: '24px' }}>
              <div style={{ fontWeight: 700, color: '#002D62' }}>Legal Name</div>
              <div style={{ fontWeight: 700, color: '#002D62' }}>{tp.legalName}</div>

              <div style={{ fontWeight: 700, color: '#002D62' }}>Trade Name, if any</div>
              <div style={{ fontWeight: 700, color: '#002D62' }}>{tp.tradeName || tp.legalName}</div>

              <div style={{ fontWeight: 700, color: '#002D62' }}>Additional trade names, if any</div>
              <div style={{ color: '#002D62' }}>{tp.additionalTradeNames || ''}</div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 700, color: '#002D62', marginBottom: '18px' }}>
              Details of Managing / Whole-time Directors and Key Managerial Persons
            </div>
          </div>

          {/* Directors / Persons List - STRICTLY WITHOUT ANY PERSON IMAGES */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {promoters.map((person) => (
              <div 
                key={person.srNo}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '24px',
                  padding: '10px 0',
                  borderBottom: '1px solid #E2E8F0'
                }}
              >
                {/* Serial Number */}
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#002D62', width: '24px' }}>
                  {person.srNo}
                </div>

                {/* Person Details Grid - Clean, neat text without any person photos */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '170px 1fr',
                  rowGap: '6px',
                  fontSize: '12.5px',
                  flex: 1
                }}>
                  <div style={{ color: '#002D62', fontWeight: 600 }}>Name</div>
                  <div style={{ fontWeight: 700, color: '#002D62' }}>{person.name}</div>

                  <div style={{ color: '#002D62', fontWeight: 600 }}>Designation/Status</div>
                  <div style={{ fontWeight: 700, color: '#002D62' }}>{person.designation}</div>

                  <div style={{ color: '#002D62', fontWeight: 600 }}>Resident of State</div>
                  <div style={{ fontWeight: 700, color: '#002D62' }}>{person.state}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

    </div>
  );
}
