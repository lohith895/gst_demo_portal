import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  X, 
  Download,
  Key,
  Lock,
  CheckSquare
} from 'lucide-react';
import { api } from '../../services/api';

export default function MyProfilePage({ currentTaxpayer, onNavigate, initialTab = 'profile' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [taxpayerData, setTaxpayerData] = useState(currentTaxpayer);
  const [loading, setLoading] = useState(false);

  // Accordion toggle states
  const [openAccordions, setOpenAccordions] = useState({
    promoters: false,
    activities: false,
    coreActivity: false,
    contactsPromoters: false,
    contactsSignatory: false,
    contactsPractitioner: false,
    otherWithinState: false,
    otherOutsideState: false
  });
  
  const [activeModal, setActiveModal] = useState(null);

  // Fetch taxpayer data from database via API
  useEffect(() => {
    const fetchTaxpayerFromDb = async () => {
      const gstin = currentTaxpayer?.gstin || '27AABCA1234F1Z8';
      try {
        setLoading(true);
        const data = await api.getTaxpayerProfile(gstin);
        if (data) {
          setTaxpayerData(data);
        }
      } catch (err) {
        console.warn('Could not fetch from database, using active taxpayer session:', err);
        setTaxpayerData(currentTaxpayer);
      } finally {
        setLoading(false);
      }
    };

    fetchTaxpayerFromDb();
  }, [currentTaxpayer]);

  const taxpayer = taxpayerData || currentTaxpayer || {
    gstin: '27AABCA1234F1Z8',
    legalName: 'Apex Global Tech Solutions Private Limited',
    tradeName: 'Apex Global Tech',
    constitution: 'Private Limited Company',
    regDate: '01/07/2017',
    status: 'Active',
    taxpayerType: 'Regular',
    stateCode: '27',
    stateName: 'Maharashtra',
    centerJurisdiction: 'Commissionerate Mumbai South, Division V, Range II',
    stateJurisdiction: 'Large Taxpayer Unit, LTU-1, Maharashtra',
    address: 'Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai - 400013',
    pincode: '400013',
    email: 'compliance@apextech.in',
    mobile: '9820012345',
    annualAggregateTurnover: 185000000.0,
    natureOfBusiness: 'Works Contract, Supplier of Services, Recipient of Goods or Services',
    placesOfBusiness: [
      {
        type: 'Principal',
        natureOfBusiness: 'Works Contract, Supplier of Services, Recipient of Goods or Services',
        address: 'Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai, Maharashtra, 400013',
        declaredAsSpecifiedPremises: '-'
      }
    ],
    geocodedPlaces: [],
    promoters: [
      {
        name: 'Apex Singhania',
        designation: 'Managing Director / Promoter',
        pan: 'AABCA1234F',
        din: 'DIN01928475',
        mobile: '9820012345',
        email: 'compliance@apextech.in',
        residentialAddress: 'Registered Residential Address, Maharashtra'
      }
    ],
    authorizedSignatories: [
      {
        name: 'Apex Singhania',
        designation: 'Managing Director',
        pan: 'AABCA1234F',
        mobile: '9820012345',
        email: 'compliance@apextech.in',
        isPrimary: true,
        proofOfAuthorization: 'Board Resolution / Letter of Authorization'
      }
    ],
    gstPractitioner: {
      name: 'Advocate Suresh M. Joshi',
      gstpId: 'GSTP270002419',
      mobile: '9819033445',
      email: 'suresh.joshi@taxadvisors.in',
      validity: 'Valid till 31/12/2028',
      centerJurisdiction: 'Commissionerate Mumbai South, Division V, Range II'
    },
    otherBusinessWithinState: [],
    otherBusinessOutsideState: []
  };

  const toggleAccordion = (key) => {
    setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Format Centre Jurisdiction matching Screenshot (in bold red with CBIC, Zone, etc.)
  const getFormattedCenterJurisdiction = () => {
    if (taxpayer.centerJurisdiction) {
      if (taxpayer.centerJurisdiction.includes('CBIC')) return taxpayer.centerJurisdiction;
      const zoneName = taxpayer.stateName ? taxpayer.stateName.toUpperCase() : 'MUMBAI';
      return `CBIC, Zone - ${zoneName}, ${taxpayer.centerJurisdiction} (Jurisdictional Office)`;
    }
    return 'CBIC, Zone - MUMBAI, Commissionerate - MUMBAI SOUTH, Division - V, Range - II (Jurisdictional Office)';
  };

  // Format State Jurisdiction
  const getFormattedStateJurisdiction = () => {
    if (taxpayer.stateJurisdiction) {
      if (taxpayer.stateJurisdiction.startsWith('State -')) return taxpayer.stateJurisdiction;
      return `State - ${taxpayer.stateName || 'Maharashtra'}, ${taxpayer.stateJurisdiction}`;
    }
    return `State - ${taxpayer.stateName || 'Maharashtra'}, Division - Mumbai, Circle - Range I`;
  };

  // Format Registration Date (DD/MM/YYYY)
  const getFormattedRegDate = () => {
    if (!taxpayer.regDate) return '01/07/2017';
    if (taxpayer.regDate.includes('/')) return taxpayer.regDate;
    if (taxpayer.regDate.includes('-')) {
      const parts = taxpayer.regDate.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        return `${parts[0]}/${parts[1]}/${parts[2]}`;
      }
    }
    return taxpayer.regDate;
  };

  const quickLinks = [
    'History of Amendment',
    'Change Password',
    'Manage API Access',
    'Register / Update DSC',
    'Activate/ Deactivate STAK',
    'Aadhaar Authentication Status',
    'My Registration Certificate',
    'Core Business Activity Status',
    'Bank Account Status',
    'OTP Validation for TRN'
  ];

  const handleQuickLink = (link) => {
    if (link === 'Change Password') {
      setActiveModal('change-password');
    } else if (link === 'Register / Update DSC') {
      setActiveModal('dsc');
    } else if (link === 'My Registration Certificate') {
      setActiveModal('certificate');
    } else if (link === 'Bank Account Status') {
      setActiveModal('bank-status');
    } else if (link === 'Aadhaar Authentication Status') {
      setActiveModal('aadhaar');
    } else if (link === 'Manage API Access') {
      setActiveModal('api-access');
    } else if (link === 'History of Amendment') {
      setActiveModal('amendment-history');
    } else if (link === 'Core Business Activity Status') {
      setActiveModal('core-activity');
    } else if (link === 'Activate/ Deactivate STAK') {
      setActiveModal('stak');
    } else if (link === 'OTP Validation for TRN') {
      setActiveModal('trn');
    }
  };

  // Extract places of business from DB
  const placesOfBusinessList = taxpayer.placesOfBusiness && taxpayer.placesOfBusiness.length > 0
    ? taxpayer.placesOfBusiness
    : [
        {
          type: 'Principal',
          natureOfBusiness: taxpayer.natureOfBusiness || 'Works Contract, Supplier of Services, Recipient of Goods or Services',
          address: taxpayer.address ? `${taxpayer.address}, ${taxpayer.stateName || 'Maharashtra'}, ${taxpayer.pincode || '400013'}` : 'Principal Place of Business Address',
          declaredAsSpecifiedPremises: '-'
        }
      ];

  const geocodedPlacesList = taxpayer.geocodedPlaces || [];
  const promotersList = taxpayer.promoters || [];
  const signatoriesList = taxpayer.authorizedSignatories || [];
  const gstPractitionerData = taxpayer.gstPractitioner;
  const otherWithinStateList = taxpayer.otherBusinessWithinState || [];
  const otherOutsideStateList = taxpayer.otherBusinessOutsideState || [];
  const businessActivitiesList = taxpayer.businessActivities && taxpayer.businessActivities.length > 0
    ? taxpayer.businessActivities
    : (taxpayer.natureOfBusiness
        ? taxpayer.natureOfBusiness.split(',').map(s => s.trim()).filter(Boolean)
        : ['Works Contract', 'Supplier of Services', 'Recipient of Goods or Services']);

  return (
    <div style={{ background: '#F0F3F7', minHeight: '84vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb matching official screenshot: Dashboard > My Profile */}
      <div className="container" style={{ padding: '12px 15px 14px 15px', fontSize: '13px' }}>
        <span 
          onClick={() => onNavigate('dashboard')} 
          style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}
        >
          Dashboard
        </span>
        <span style={{ margin: '0 6px', color: '#94A3B8' }}>&gt;</span>
        <span style={{ color: '#1E293B', fontWeight: 500 }}>My Profile</span>
      </div>

      <div className="container" style={{ padding: '0 15px 40px 15px' }}>
        
        {/* Main 2-Column Layout */}
        <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start' }}>
          
          {/* Left Column: Quick Links Card matching Screenshot */}
          <div style={{
            width: '260px',
            flexShrink: 0,
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{
              textAlign: 'center',
              padding: '13px 16px',
              fontWeight: 700,
              fontSize: '14.5px',
              color: '#0F172A',
              borderBottom: '1px solid #E2E8F0'
            }}>
              Quick Links
            </div>

            <div>
              {quickLinks.map((link, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleQuickLink(link)}
                  style={{
                    padding: '10.5px 16px',
                    fontSize: '12.5px',
                    color: '#0284C7',
                    cursor: 'pointer',
                    borderBottom: idx === quickLinks.length - 1 ? 'none' : '1px solid #E2E8F0',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#F8FAFC';
                    e.currentTarget.style.color = '#0369A1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#FFFFFF';
                    e.currentTarget.style.color = '#0284C7';
                  }}
                >
                  {link}
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Profile Navigation Tabs & Content Card */}
          <div style={{ flex: 1, minWidth: 0 }}>
            
            {/* Top 5 Horizontal Tabs matching Reference Images 1, 2, 3, 4 */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-around', 
              alignItems: 'center', 
              marginBottom: '20px',
              padding: '0 10px'
            }}>
              {[
                { id: 'profile', label: 'Profile' },
                { id: 'pob', label: 'Place of Business' },
                { id: 'geocoded', label: 'Geocoded Places of Business', lines: ['Geocoded Places', 'of Business'] },
                { id: 'contacts', label: 'Address and Contacts', lines: ['Address and', 'Contacts'] },
                { id: 'other', label: 'Other Business' }
              ].map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <div
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '10px 22px',
                      fontSize: '13.5px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? '#FFFFFF' : '#0284C7',
                      background: isActive ? '#2B78C5' : 'transparent',
                      borderRadius: '2px',
                      cursor: 'pointer',
                      userSelect: 'none',
                      textAlign: 'center',
                      lineHeight: 1.35,
                      transition: 'background 0.15s, color 0.15s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.color = '#0369A1';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.color = '#0284C7';
                    }}
                  >
                    {tab.lines ? (
                      <div>
                        <div>{tab.lines[0]}</div>
                        <div>{tab.lines[1]}</div>
                      </div>
                    ) : (
                      tab.label
                    )}
                  </div>
                );
              })}
            </div>

            {/* Main Content Area Card */}
            <div style={{
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              padding: '28px 30px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}>
              
              {/* TAB 1: Profile */}
              {activeTab === 'profile' && (
                <div>
                  
                  {/* Row 1: GSTIN, Legal Name, Trade Name */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 24px', marginBottom: '24px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        GSTIN/UIN/Temporary ID
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', letterSpacing: '0.3px' }}>
                        {taxpayer.gstin}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Legal Name of Business
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase' }}>
                        {taxpayer.legalName}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Trade Name
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase' }}>
                        {taxpayer.tradeName || taxpayer.legalName}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Centre Jurisdiction (Red), State Jurisdiction, Date of Registration */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 24px', marginBottom: '24px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Centre Jurisdiction
                      </div>
                      <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#E11D48', lineHeight: 1.45 }}>
                        {getFormattedCenterJurisdiction()}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        State Jurisdiction
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', lineHeight: 1.45 }}>
                        {getFormattedStateJurisdiction()}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Date of Registration
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        {getFormattedRegDate()}
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Constitution, Taxpayer Type, GSTIN Status */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 24px', marginBottom: '24px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Constitution of Business
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        {taxpayer.constitution || 'Private Limited Company'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Taxpayer Type
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        {taxpayer.taxpayerType || 'Regular'}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        GSTIN/UIN/Temporary ID Status
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        {taxpayer.status || 'Active'}
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Compliance Rating, Field Visit Conducted */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 24px', marginBottom: '28px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Compliance Rating
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        NA
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Field Visit Conducted?
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        No
                      </div>
                    </div>

                    <div />
                  </div>

                  {/* Collapsible Accordion 1: Name of the Proprietor / Director(s) / Partner(s) / Promoter(s) (Matching Image 1 & 2) */}
                  <div style={{ marginBottom: '14px' }}>
                    <div 
                      onClick={() => toggleAccordion('promoters')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.promoters ? 'underline' : 'none' }}>
                        Name of the Proprietor / Director(s) / Partner(s) / Promoter(s)
                      </span>
                    </div>

                    {openAccordions.promoters && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '16px 28px',
                        fontSize: '13.5px',
                        color: '#0F172A',
                        lineHeight: 1.8
                      }}>
                        {promotersList && promotersList.length > 0 ? (
                          promotersList.map((p, pIdx) => (
                            <div key={pIdx} style={{ fontWeight: 500 }}>
                              {pIdx + 1}. {(p.name || p).toUpperCase()}
                            </div>
                          ))
                        ) : (
                          <div style={{ fontWeight: 500 }}>
                            1. {taxpayer.legalName ? taxpayer.legalName.toUpperCase() : 'BHUKYA NAVEEN KUMAR'}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Collapsible Accordion 2: Nature of Business Activities (Matching Image 1 & 3) */}
                  <div style={{ marginBottom: '14px' }}>
                    <div 
                      onClick={() => toggleAccordion('activities')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.activities ? 'underline' : 'none' }}>
                        Nature of Business Activities
                      </span>
                    </div>

                    {openAccordions.activities && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '16px 28px',
                        fontSize: '13.5px',
                        color: '#0F172A',
                        lineHeight: 1.8
                      }}>
                        {businessActivitiesList.map((act, actIdx) => (
                          <div key={actIdx} style={{ fontWeight: 500 }}>
                            {actIdx + 1}. {act}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Collapsible Accordion 3: Nature Of Core Business Activity (Matching Image 1 & 4) */}
                  <div>
                    <div 
                      onClick={() => toggleAccordion('coreActivity')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.coreActivity ? 'underline' : 'none' }}>
                        Nature Of Core Business Activity
                      </span>
                    </div>

                    {openAccordions.coreActivity && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '16px 28px',
                        fontSize: '14px',
                        lineHeight: 1.6
                      }}>
                        <div style={{ color: '#FF0000', fontWeight: 700, fontSize: '14px' }}>
                          {taxpayer.coreBusinessActivity || 'Service Provider and Others'}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* TAB 2: Place of Business (Matching Image 1 EXACTLY) */}
              {activeTab === 'pob' && (
                <div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                          <th style={{ padding: '12px 14px', fontWeight: 700, color: '#0F172A', width: '12%', borderRight: '1px solid #CBD5E1' }}>
                            Type
                          </th>
                          <th style={{ padding: '12px 14px', fontWeight: 700, color: '#0F172A', width: '30%', borderRight: '1px solid #CBD5E1' }}>
                            Nature of Business
                          </th>
                          <th style={{ padding: '12px 14px', fontWeight: 700, color: '#0F172A', width: '40%', borderRight: '1px solid #CBD5E1' }}>
                            Address
                          </th>
                          <th style={{ padding: '12px 14px', fontWeight: 700, color: '#0F172A', width: '18%', textAlign: 'center' }}>
                            Declared as Specified Premises<sup>#</sup>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {placesOfBusinessList.map((p, idx) => (
                          <tr key={idx} style={{ borderBottom: idx < placesOfBusinessList.length - 1 ? '1px solid #CBD5E1' : 'none', background: '#FFFFFF' }}>
                            <td style={{ padding: '14px 14px', color: '#1E293B', verticalAlign: 'top', fontWeight: 500, borderRight: '1px solid #CBD5E1' }}>
                              {p.type || 'Principal'}
                            </td>
                            <td style={{ padding: '14px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.5, borderRight: '1px solid #CBD5E1' }}>
                              {p.natureOfBusiness || taxpayer.natureOfBusiness || 'Works Contract, Supplier of Services, Recipient of Goods or Services'}
                            </td>
                            <td style={{ padding: '14px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.5, borderRight: '1px solid #CBD5E1' }}>
                              {p.address}
                            </td>
                            <td style={{ padding: '14px 14px', color: '#1E293B', verticalAlign: 'top', textAlign: 'center' }}>
                              {p.declaredAsSpecifiedPremises || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Footnote matching Image 1 */}
                  <div style={{ marginTop: '16px', fontSize: '12.5px', color: '#1E293B', lineHeight: 1.5 }}>
                    # - The column 'Declared as Specified Premises' displays 'Yes' or 'No' only when the corresponding Opt-in or Opt-out declaration is filed and effective. If no declaration has been filed or if it is not yet effective, the value shown is '-'.
                  </div>
                </div>
              )}

              {/* TAB 3: Geocoded Places of Business (Matching Image 2 EXACTLY) */}
              {activeTab === 'geocoded' && (
                <div>
                  <div style={{
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    padding: '24px 28px',
                    background: '#FFFFFF',
                    minHeight: '80px',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    {geocodedPlacesList.length === 0 ? (
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#1E293B' }}>
                        No Records Found
                      </div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                            <th style={{ padding: '10px 14px', borderRight: '1px solid #CBD5E1', textAlign: 'left' }}>Premise Type</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Address</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Latitude</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Longitude</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Geocode Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {geocodedPlacesList.map((g, gIdx) => (
                            <tr key={gIdx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                              <td style={{ padding: '10px' }}>{g.type}</td>
                              <td style={{ padding: '10px' }}>{g.address}</td>
                              <td style={{ padding: '10px' }}>{g.latitude}</td>
                              <td style={{ padding: '10px' }}>{g.longitude}</td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>{g.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: Address and Contacts (Matching Images 1, 2, 3, 4 EXACTLY) */}
              {activeTab === 'contacts' && (
                <div>
                  {/* Bar 1: Promoter/Partners (Matching Image 1 & 2) */}
                  <div style={{ marginBottom: '12px' }}>
                    <div 
                      onClick={() => toggleAccordion('contactsPromoters')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.contactsPromoters ? 'underline' : 'none' }}>
                        Promoter/Partners
                      </span>
                    </div>

                    {openAccordions.contactsPromoters && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '18px 20px'
                      }}>
                        <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '18%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Name
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '18%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Mobile Number
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '28%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Email Address
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '36%', textAlign: 'center' }}>
                                  Address Details
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {promotersList.length > 0 ? (
                                promotersList.map((pr, prIdx) => (
                                  <tr key={prIdx} style={{ borderBottom: prIdx < promotersList.length - 1 ? '1px solid #CBD5E1' : 'none', background: '#FFFFFF' }}>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', fontWeight: 500, borderRight: '1px solid #CBD5E1' }}>
                                      {pr.name ? pr.name.toUpperCase() : ''}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                      {pr.mobile || taxpayer.mobile || '-'}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                      {pr.email || taxpayer.email || '-'}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.45 }}>
                                      {pr.address || pr.residentialAddress || taxpayer.address || '-'}
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr style={{ background: '#FFFFFF' }}>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', fontWeight: 500, borderRight: '1px solid #CBD5E1' }}>
                                    {taxpayer.legalName ? taxpayer.legalName.toUpperCase() : 'BHUKYA NAVEEN KUMAR'}
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                    {taxpayer.mobile || '9573453273'}
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                    {taxpayer.email || 'npengineeringworks22@gmail.com'}
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.45 }}>
                                    {taxpayer.address || '4-76/A, GOVINDRLA, KAMEPALLY MANDAL/KHAMMAM, Khammam, Telangana, 507182'}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bar 2: Authorized Signatory (Matching Image 2 & 3) */}
                  <div style={{ marginBottom: '12px' }}>
                    <div 
                      onClick={() => toggleAccordion('contactsSignatory')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.contactsSignatory ? 'underline' : 'none' }}>
                        Authorized Signatory
                      </span>
                    </div>

                    {openAccordions.contactsSignatory && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '18px 20px'
                      }}>
                        {/* Red Dot Legend matching Image 3 */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '10px', fontSize: '13px', color: '#1E293B' }}>
                          <span style={{ color: '#DC2626', fontSize: '16px', marginRight: '6px', lineHeight: 1 }}>●</span>
                          <span>Primary Authorized Signatory</span>
                        </div>

                        <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '18%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Name
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '18%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Mobile Number
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '28%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Email Address
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '36%', textAlign: 'center' }}>
                                  Address Details
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {signatoriesList.length > 0 ? (
                                signatoriesList.map((as, asIdx) => (
                                  <tr key={asIdx} style={{ borderBottom: asIdx < signatoriesList.length - 1 ? '1px solid #CBD5E1' : 'none', background: '#FFFFFF' }}>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', fontWeight: 500, borderRight: '1px solid #CBD5E1' }}>
                                      <span>{as.name ? as.name.toUpperCase() : ''}</span>
                                      {as.isPrimary && (
                                        <span style={{ color: '#DC2626', fontSize: '14px', marginLeft: '6px' }}>●</span>
                                      )}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                      {as.mobile || taxpayer.mobile || '-'}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                      {as.email || taxpayer.email || '-'}
                                    </td>
                                    <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.45 }}>
                                      {as.address || taxpayer.address || '-'}
                                    </td>
                                  </tr>
                                ))
                              ) : (
                                <tr style={{ background: '#FFFFFF' }}>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', fontWeight: 500, borderRight: '1px solid #CBD5E1' }}>
                                    <span>{taxpayer.legalName ? taxpayer.legalName.toUpperCase() : 'BHUKYA NAVEEN KUMAR'}</span>
                                    <span style={{ color: '#DC2626', fontSize: '14px', marginLeft: '6px' }}>●</span>
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                    {taxpayer.mobile || '9573453273'}
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                    {taxpayer.email || 'npengineeringworks22@gmail.com'}
                                  </td>
                                  <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', lineHeight: 1.45 }}>
                                    {taxpayer.address || '4-76/A, GOVINDRLA, KAMEPALLY MANDAL/KHAMMAM, Khammam, Telangana, 507182'}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bar 3: GST Practitioner (Matching Image 1 & 4) */}
                  <div>
                    <div 
                      onClick={() => toggleAccordion('contactsPractitioner')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.contactsPractitioner ? 'underline' : 'none' }}>
                        GST Practitioner
                      </span>
                    </div>

                    {openAccordions.contactsPractitioner && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '18px 20px'
                      }}>
                        <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '22%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Name
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '28%', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                                  Mobile Number
                                </th>
                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', width: '50%', textAlign: 'center' }}>
                                  Email Address
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr style={{ background: '#FFFFFF' }}>
                                <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                  {gstPractitionerData?.name && gstPractitionerData.name !== 'NA' ? gstPractitionerData.name : 'NA'}
                                </td>
                                <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top', borderRight: '1px solid #CBD5E1' }}>
                                  {gstPractitionerData?.mobile && gstPractitionerData.mobile !== 'NA' ? gstPractitionerData.mobile : 'NA'}
                                </td>
                                <td style={{ padding: '12px 14px', color: '#1E293B', verticalAlign: 'top' }}>
                                  {gstPractitionerData?.email && gstPractitionerData.email !== 'NA' ? gstPractitionerData.email : 'NA'}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: Other Business (Matching Images 1, 2, 3 EXACTLY) */}
              {activeTab === 'other' && (
                <div>
                  {/* Bar 1: Within the State (Matching Image 1 & 2) */}
                  <div style={{ marginBottom: '14px' }}>
                    <div 
                      onClick={() => toggleAccordion('otherWithinState')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.otherWithinState ? 'underline' : 'none' }}>
                        Within the State
                      </span>
                    </div>

                    {openAccordions.otherWithinState && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '18px 24px',
                        fontSize: '13.5px',
                        fontWeight: 400,
                        color: '#1E293B'
                      }}>
                        {otherWithinStateList.length === 0 ? (
                          'No Record Found'
                        ) : (
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontWeight: 400 }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1', textAlign: 'left' }}>
                                <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>Address</th>
                                <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>Nature of Business</th>
                                <th style={{ padding: '8px 10px' }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {otherWithinStateList.map((o, oIdx) => (
                                <tr key={oIdx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{o.address}</td>
                                  <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{o.nature}</td>
                                  <td style={{ padding: '8px 10px' }}>{o.status}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bar 2: Outside the State (Matching Image 1 & 3) */}
                  <div>
                    <div 
                      onClick={() => toggleAccordion('otherOutsideState')}
                      style={{
                        background: '#EEF2F6',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        cursor: 'pointer',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E3A8A',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ textDecoration: openAccordions.otherOutsideState ? 'underline' : 'none' }}>
                        Outside the State
                      </span>
                    </div>

                    {openAccordions.otherOutsideState && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderTop: 'none',
                        padding: '18px 24px',
                        fontSize: '13.5px',
                        fontWeight: 400,
                        color: '#1E293B'
                      }}>
                        {otherOutsideStateList.length === 0 ? (
                          'No Record Found'
                        ) : (
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontWeight: 400 }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1', textAlign: 'left' }}>
                                <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>GSTIN</th>
                                <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>State</th>
                                <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>Trade Name</th>
                                <th style={{ padding: '8px 10px' }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {otherOutsideStateList.map((os, osIdx) => (
                                <tr key={osIdx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  <td style={{ padding: '8px 10px', fontFamily: 'monospace', borderRight: '1px solid #CBD5E1' }}>{os.gstin}</td>
                                  <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{os.stateName}</td>
                                  <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{os.tradeName}</td>
                                  <td style={{ padding: '8px 10px' }}>{os.status}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

      </div>

      {/* Quick Link Modals */}
      {activeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '560px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            border: '1px solid #CBD5E1'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#1E427B', fontWeight: 700 }}>
                {activeModal === 'change-password' && 'Change Password'}
                {activeModal === 'dsc' && 'Register / Update Digital Signature Certificate (DSC)'}
                {activeModal === 'certificate' && 'Registration Certificate (Form GST REG-06)'}
                {activeModal === 'bank-status' && 'Bank Account Status'}
                {activeModal === 'aadhaar' && 'Aadhaar Authentication Status'}
                {activeModal === 'api-access' && 'Manage API Access'}
                {activeModal === 'amendment-history' && 'History of Amendment'}
                {activeModal === 'core-activity' && 'Core Business Activity Status'}
                {activeModal === 'stak' && 'System Tax Access Key (STAK)'}
                {activeModal === 'trn' && 'OTP Validation for TRN'}
              </h3>
              <X size={18} style={{ cursor: 'pointer', color: '#64748B' }} onClick={() => setActiveModal(null)} />
            </div>

            {activeModal === 'change-password' && (
              <div style={{ fontSize: '13px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Username:</label>
                  <input type="text" disabled value={taxpayer.gstin} style={{ width: '100%', padding: '7px', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Old Password:</label>
                  <input type="password" placeholder="Enter Old Password" style={{ width: '100%', padding: '7px', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>New Password:</label>
                  <input type="password" placeholder="Enter New Password" style={{ width: '100%', padding: '7px', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Confirm New Password:</label>
                  <input type="password" placeholder="Re-enter New Password" style={{ width: '100%', padding: '7px', border: '1px solid #CBD5E1', borderRadius: '3px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button onClick={() => { alert('Password changed successfully.'); setActiveModal(null); }} style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>Change Password</button>
                  <button onClick={() => setActiveModal(null)} style={{ background: '#E2E8F0', border: 'none', padding: '8px 16px', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            )}

            {activeModal === 'certificate' && (
              <div style={{ fontSize: '13px', lineHeight: 1.6 }}>
                <div style={{ background: '#F8FAFC', padding: '14px', border: '1px solid #CBD5E1', borderRadius: '3px', marginBottom: '16px' }}>
                  <div><strong>Form:</strong> GST REG-06</div>
                  <div><strong>Registration Certificate No:</strong> {taxpayer.gstin}</div>
                  <div><strong>Legal Name:</strong> {taxpayer.legalName}</div>
                  <div><strong>Registration Date:</strong> {getFormattedRegDate()}</div>
                  <div><strong>Status:</strong> Active & Validated</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button onClick={() => { alert('Registration certificate REG-06 PDF downloaded.'); }} style={{ background: '#0284C7', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Download size={14} /> Download PDF
                  </button>
                  <button onClick={() => setActiveModal(null)} style={{ background: '#E2E8F0', border: 'none', padding: '8px 16px', borderRadius: '3px', cursor: 'pointer' }}>Close</button>
                </div>
              </div>
            )}

            {activeModal === 'bank-status' && (
              <div style={{ fontSize: '13px', lineHeight: 1.6 }}>
                <div style={{ background: '#DCFCE7', border: '1px solid #86EFAC', padding: '12px 14px', borderRadius: '3px', color: '#166534', marginBottom: '14px', fontWeight: 600 }}>
                  Bank account details verified with NPCI & PFMS.
                </div>
                <div style={{ border: '1px solid #CBD5E1', padding: '12px', borderRadius: '3px', marginBottom: '16px' }}>
                  <div><strong>Bank Name:</strong> State Bank of India</div>
                  <div><strong>Account Number:</strong> XXXXXXXX4821</div>
                  <div><strong>Account Type:</strong> Current Account</div>
                  <div><strong>Validation Status:</strong> Success</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => setActiveModal(null)} style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                </div>
              </div>
            )}

            {!['change-password', 'certificate', 'bank-status'].includes(activeModal) && (
              <div style={{ fontSize: '13px', lineHeight: 1.6 }}>
                <p style={{ color: '#334155', marginBottom: '20px' }}>
                  Status record for <strong>{taxpayer.legalName}</strong> ({taxpayer.gstin}) is verified and compliant under the CGST Act, 2017.
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => setActiveModal(null)} style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
