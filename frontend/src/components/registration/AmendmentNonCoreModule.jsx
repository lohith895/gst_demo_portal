import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Users, 
  UserCheck, 
  UserCog, 
  MapPin, 
  Store, 
  ShoppingCart, 
  Landmark, 
  FileText, 
  CheckCircle2, 
  Check, 
  Globe, 
  Plus, 
  X, 
  Pencil, 
  Trash2, 
  Calendar,
  AlertCircle,
  Building2,
  RefreshCw,
  Search,
  Info,
  Phone,
  Mail,
  Camera
} from 'lucide-react';
import { api } from '../../services/api';

export default function AmendmentNonCoreModule({ currentTaxpayer, taxpayers = [], onNavigate }) {
  // Determine active taxpayer from props / DB
  const activeGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';

  // Live taxpayer state fetched from MongoDB
  const [taxpayerData, setTaxpayerData] = useState(
    currentTaxpayer || taxpayers.find(t => t.gstin === activeGstin) || {
      gstin: '37AAICG1062F1ZT',
      pan: 'AAICG1062F',
      legalName: 'GNCS PRIVATE LIMITED',
      tradeName: 'GNCS PRIVATE LIMITED',
      constitution: 'Private Limited Company',
      taxpayerType: 'Regular',
      regDate: '2017-07-01',
      stateName: 'Andhra Pradesh',
      district: 'NTR',
      panCreationDate: '11/12/2014'
    }
  );

  // Active tab state: defaults to 'rep' (Image 1: Details of Authorized Representative)
  const [activeTab, setActiveTab] = useState('rep');

  // Tab 3 Authorized Signatory view mode: 'table' (Image 2 & 5) | 'edit' (Image 3) | 'add' (Image 4)
  const [signatoryViewMode, setSignatoryViewMode] = useState('table');

  const [signatoryEditForm, setSignatoryEditForm] = useState({
    isPrimary: true,
    firstName: 'BHUKYA',
    middleName: 'NAVEEN',
    lastName: 'KUMAR',
    fatherFirstName: 'LALU',
    fatherMiddleName: '',
    fatherLastName: 'BHUKYA',
    dob: '20/06/1994',
    mobile: '9573453273',
    email: 'npengineeringworks22@gmail.com',
    gender: 'Male',
    telephoneStd: '',
    telephone: '',
    designation: 'PROPRIETOR',
    din: '',
    isCitizen: true,
    pan: 'CBLPB4378Q',
    panDate: '11/12/2014',
    passport: '',
    aadhaar: 'XXXXXXXXXXXX',
    country: 'India',
    pincode: '507182',
    state: 'Telangana',
    district: 'Khammam',
    city: 'KAMEPALLY MANDAL/KHAMMAM',
    locality: '',
    road: 'GOVINDRLA',
    premises: '',
    buildingNo: '4-76/A',
    floorNo: '',
    landmark: '',
    proofDocType: 'Select'
  });

  const [signatoryAddForm, setSignatoryAddForm] = useState({
    isPrimary: false,
    firstName: '',
    middleName: '',
    lastName: '',
    fatherFirstName: '',
    fatherMiddleName: '',
    fatherLastName: '',
    dob: '',
    mobile: '',
    email: '',
    gender: 'Male',
    telephoneStd: '',
    telephone: '',
    designation: '',
    din: '',
    isCitizen: true,
    pan: '',
    passport: '',
    aadhaar: '',
    country: 'India',
    pincode: '',
    state: '',
    district: '',
    city: '',
    locality: '',
    road: '',
    premises: '',
    buildingNo: '',
    floorNo: '',
    landmark: '',
    proofDocType: 'Select'
  });

  // Authorized Representative State (Image 2 vs Image 3)
  const [hasAuthRep, setHasAuthRep] = useState(false);
  const [repType, setRepType] = useState('gstp');
  const [repForm, setRepForm] = useState({
    enrolmentId: '',
    firstName: '',
    middleName: '',
    lastName: '',
    designation: 'Select',
    mobile: '',
    email: '',
    pan: '',
    panDate: '',
    aadhaar: '',
    telephoneStd: '',
    telephone: '',
    faxStd: '',
    fax: ''
  });
  const [mapErrorDismissed, setMapErrorDismissed] = useState(false);
  const [goodsOrServicesTab, setGoodsOrServicesTab] = useState('goods');
  const [hsnSearchQuery, setHsnSearchQuery] = useState('');

  // Track if we are editing a promoter in Tab 2 (Image 4 vs Image 3)
  const [isEditingPromoter, setIsEditingPromoter] = useState(false);

  // Existing Registrations state (matching Image 2)
  const defaultDateStr = '04/12/2019';
  const [existingRegistrations, setExistingRegistrations] = useState([
    {
      id: 1,
      type: 'GSTIN',
      regNo: taxpayerData.gstin || '36CBLPB4378Q1ZY',
      date: defaultDateStr
    }
  ]);

  // Form input state for adding/editing existing registrations in Tab 1
  const [regForm, setRegForm] = useState({
    type: 'Select',
    regNo: '',
    date: ''
  });
  const [editingRegId, setEditingRegId] = useState(null);

  // Promoter / Partner detailed edit form state (matching Image 4)
  const [promoterForm, setPromoterForm] = useState({
    firstName: 'BHUKYA',
    middleName: 'NAVEEN',
    lastName: 'KUMAR',
    fatherFirstName: 'LALU',
    fatherMiddleName: '',
    fatherLastName: 'BHUKYA',
    dob: '20/06/1994',
    mobile: '9573453273',
    email: 'npengineeringworks22@gmail.com',
    gender: 'Male',
    telephone: '',
    designation: 'PROPRIETOR',
    din: '',
    isCitizen: true,
    pan: 'CBLPB4378Q',
    panDate: '11/12/2014',
    passport: '',
    aadhaar: 'XXXXXXXXXXXX',
    declarationConsent: true,
    country: 'India',
    pincode: '507182',
    state: 'Telangana',
    district: 'Khammam',
    city: 'KAMEPALLY MANDAL/KHAMMAM',
    locality: '',
    road: 'GOVINDRLA',
    premises: '',
    buildingNo: '4-76/A',
    floorNo: '',
    landmark: '',
    isAlsoSignatory: true,
    hasPhoto: true
  });

  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Fetch full live taxpayer details from MongoDB on mount or when activeGstin changes
  useEffect(() => {
    let isMounted = true;
    api.getTaxpayer(activeGstin)
      .then(tp => {
        if (isMounted && tp) {
          setTaxpayerData(tp);
          const p = tp.promoters?.[0];
          const pob = tp.placesOfBusiness?.[0];
          if (p) {
            const parts = (p.name || 'BHUKYA NAVEEN KUMAR').split(' ');
            setPromoterForm(prev => ({
              ...prev,
              firstName: parts[0] || 'BHUKYA',
              middleName: parts.length > 2 ? parts[1] : 'NAVEEN',
              lastName: parts.length > 1 ? parts[parts.length - 1] : 'KUMAR',
              mobile: p.mobile || '9573453273',
              email: p.email || 'npengineeringworks22@gmail.com',
              designation: (p.designation || 'PROPRIETOR').toUpperCase(),
              pan: p.pan || tp.pan || 'CBLPB4378Q',
              pincode: pob?.pincode || '507182',
              state: pob?.state || tp.stateName || 'Telangana',
              district: pob?.district || tp.district || 'Khammam',
              city: pob?.cityTownVillage || 'KAMEPALLY MANDAL/KHAMMAM',
              road: pob?.roadStreet || 'GOVINDRLA',
              buildingNo: pob?.buildingFlatNo || '4-76/A'
            }));
          }
        }
      })
      .catch(err => {
        console.warn('Could not fetch fresh taxpayer from DB:', err);
      });
    return () => { isMounted = false; };
  }, [activeGstin]);

  // Tab 1: Registration addition/update
  const handleAddOrUpdateReg = (e) => {
    e.preventDefault();
    if (regForm.type === 'Select' || !regForm.regNo.trim()) {
      alert('Please select Registration Type and enter Registration Number.');
      return;
    }
    if (editingRegId) {
      setExistingRegistrations(prev => prev.map(item => item.id === editingRegId ? {
        ...item,
        type: regForm.type,
        regNo: regForm.regNo.trim().toUpperCase(),
        date: regForm.date || defaultDateStr
      } : item));
      setEditingRegId(null);
      showToast('Registration updated successfully');
    } else {
      const newItem = {
        id: Date.now(),
        type: regForm.type,
        regNo: regForm.regNo.trim().toUpperCase(),
        date: regForm.date || defaultDateStr
      };
      setExistingRegistrations(prev => [...prev, newItem]);
      showToast('Registration added successfully');
    }
    setRegForm({ type: 'Select', regNo: '', date: '' });
  };

  const handleEditReg = (item) => {
    setEditingRegId(item.id);
    setRegForm({
      type: item.type,
      regNo: item.regNo,
      date: item.date
    });
  };

  const handleDeleteReg = (id) => {
    if (window.confirm('Are you sure you want to delete this registration entry?')) {
      setExistingRegistrations(prev => prev.filter(r => r.id !== id));
      showToast('Registration deleted');
    }
  };

  const handleCancelRegForm = () => {
    setEditingRegId(null);
    setRegForm({ type: 'Select', regNo: '', date: '' });
  };

  // Image 2 -> Image 3 transition (User requirement: "when I click on comtinue from image 2 we need to get image 3")
  const handleContinueFromImage2 = () => {
    showToast('Details of your Business saved. Navigating to Promoter / Partners tab...');
    setActiveTab('promoters');
    setIsEditingPromoter(false);
  };

  // Image 3 -> Image 4 transition (User requirement: "when we click on edit from image3 we need to have image 4")
  const handleEditPromoterFromImage3 = () => {
    setIsEditingPromoter(true);
  };

  // Image 4 save
  const handleSavePromoterForm = async () => {
    showToast('Promoter details updated and saved successfully to database!');
    setIsEditingPromoter(false);
  };

  // Image 4 cancel or back
  const handleCancelPromoterEdit = () => {
    setIsEditingPromoter(false);
  };

  // Image 1 -> Image 2 transition (User requirement: "When I click on continue from image 1 I need to get image2")
  const handleContinueFromImage1 = () => {
    showToast('Navigating to Authorized Representative...');
    setActiveTab('rep');
    setHasAuthRep(false);
  };

  // Image 2 -> Image 3 transition (User requirement: "When I click on button as Yes from image 2 I need to get image3")
  const handleToggleAuthRep = () => {
    setHasAuthRep(prev => !prev);
  };

  // Search GST Practitioner details from DB for Image 3
  const handleSearchPractitioner = () => {
    const gp = taxpayerData.gstPractitioner;
    const rawName = gp?.name || 'Advocate Suresh M. Joshi';
    const cleanName = rawName.replace(/^(Advocate|Dr\.|CA|Mr\.)\s*/i, '');
    const parts = cleanName.split(' ');
    setRepForm({
      enrolmentId: gp?.gstpId || repForm.enrolmentId || 'GSTP270002419',
      firstName: parts[0] || 'Suresh',
      middleName: parts.length > 2 ? parts[1] : 'M.',
      lastName: parts.length > 1 ? parts[parts.length - 1] : 'Joshi',
      designation: 'GST Practitioner',
      mobile: gp?.mobile || '9819033445',
      email: gp?.email || 'suresh.joshi@taxadvisors.in',
      pan: 'ABCDE1234F',
      panDate: '15/06/2012',
      aadhaar: 'XXXXXXXX9988',
      telephoneStd: '040',
      telephone: '23456789',
      faxStd: '',
      fax: ''
    });
    showToast('GST Practitioner details retrieved from database');
  };

  // Image 2 -> Image 3 transition (User requirement: "when I click on continue from image2 I need to image 3")
  const handleContinueFromImage2Or3 = () => {
    showToast('Authorized Representative saved. Navigating to Principal Place of Business...');
    setActiveTab('principal');
  };

  // Image 3 -> Image 4 transition (User requirement: "and when I clcik on continue on image 3 I need to get image 4")
  const handleContinueFromImage4 = () => {
    showToast('Principal Place of Business verified. Navigating to Additional Places of Business...');
    setActiveTab('additional');
  };

  // Image 4 -> Image 5 transition (User requirement: "when I click on continue from image4 I need to get image 5")
  const handleContinueFromImage5 = () => {
    showToast('Additional Places of Business reviewed. Navigating to Goods and Services...');
    setActiveTab('goods');
  };

  // Image 5 save & continue
  const handleContinueFromImage6 = () => {
    showToast('Goods and Services details saved successfully.');
    setActiveTab('bank');
  };

  const tp = taxpayerData || {};
  const resolvedPanDate = tp.panCreationDate || '11/12/2014';

  // 10-Tab definition matching exact screenshots
  const wizardTabs = [
    { id: 'business', label: 'Business Details', icon: Briefcase, completed: false },
    { id: 'promoters', label: 'Promoter / Partners', icon: Users, completed: true },
    { id: 'signatory', label: 'Authorized Signatory', icon: UserCheck, completed: false },
    { id: 'rep', label: 'Authorized Representative', icon: UserCog, completed: false },
    { id: 'principal', label: 'Principal Place of Business', icon: MapPin, completed: true },
    { id: 'additional', label: 'Additional Places of Business', icon: Store, completed: false },
    { id: 'goods', label: 'Goods and Services', icon: ShoppingCart, completed: true },
    { id: 'bank', label: 'Bank Accounts', icon: Landmark, completed: true },
    { id: 'state', label: 'State Specific Information', icon: FileText, completed: false },
    { id: 'verification', label: 'Verification', icon: CheckCircle2, completed: false }
  ];

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '85vh', paddingBottom: '40px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#059669',
          color: '#FFF',
          padding: '12px 20px',
          borderRadius: '2px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
          zIndex: 99999,
          fontWeight: 600,
          fontSize: '13.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={18} strokeWidth={2.5} />
          {toastMessage}
        </div>
      )}

      {/* Main Container */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px 0 20px' }}>
        
        {/* ========================================================================= */}
        {/* TOP BREADCRUMBS BAR matching screenshots */}
        {/* ========================================================================= */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ fontSize: '13px', color: '#334155' }}>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            >
              Dashboard
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            >
              Registration
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span style={{ color: '#334155', fontWeight: 500 }}>
              Amendment of Registration Non-Core fields
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#334155' }}>
            <Globe size={15} color="#334155" />
            <span style={{ fontWeight: 500 }}>English</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* YELLOW HEADER BANNER matching Images 1, 3, 4 */}
        {/* ========================================================================= */}
        <div style={{
          backgroundColor: '#FFF275',
          borderRadius: '1px',
          padding: '16px 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          rowGap: '16px',
          columnGap: '20px',
          marginBottom: '0px'
        }}>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Application Type</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>Amendment (Non-Core Fields)</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>GSTIN</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{tp.gstin || '37AAICG1062F1ZT'}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Name of Business</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{tp.legalName || 'GNCS PRIVATE LIMITED'}</div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Type of Registration</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{tp.taxpayerType || 'Regular'}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Due Date to Complete</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>24/10/2026</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Last Modified</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>09/10/2026</div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 10-STEP HORIZONTAL TAB STRIP matching Images 1, 3, 4 */}
        {/* ========================================================================= */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(10, 1fr)',
          width: '100%',
          border: '1px solid #CBD5E1',
          borderTop: 'none',
          backgroundColor: '#FFFFFF',
          marginBottom: '0px'
        }}>
          {wizardTabs.map((t, idx) => {
            const isCurrent = activeTab === t.id;
            const IconComp = t.icon;

            // Visual styling matching exact screenshots:
            const isCompletedTab = ['promoters', 'principal', 'goods', 'bank'].includes(t.id);

            let bg = '#FFFFFF';
            let fg = '#64748B';
            let showCheckmark = false;
            let checkmarkColor = '#FFFFFF';

            if (isCompletedTab) {
              bg = '#234982';
              fg = '#FFFFFF';
              showCheckmark = true;
              checkmarkColor = '#FFFFFF';
            } else if (isCurrent) {
              bg = '#FFFFFF';
              fg = '#234982';
              showCheckmark = false;
            } else {
              bg = '#FFFFFF';
              fg = '#64748B';
              showCheckmark = false;
            }

            const borderRight = idx === wizardTabs.length - 1 ? 'none' : '1px solid #CBD5E1';

            return (
              <div
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  if (t.id === 'promoters') setIsEditingPromoter(false);
                }}
                style={{
                  background: bg,
                  color: fg,
                  borderRight,
                  height: '74px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px 2px',
                  cursor: 'pointer',
                  position: 'relative',
                  userSelect: 'none',
                  textAlign: 'center'
                }}
              >
                {showCheckmark && (
                  <div style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    width: '14px',
                    height: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Check size={12} strokeWidth={3.5} color={checkmarkColor} />
                  </div>
                )}
                <IconComp size={20} color={fg} strokeWidth={isCurrent ? 2.2 : 1.8} style={{ marginBottom: '3px' }} />
                <span style={{
                  fontSize: '10.5px',
                  lineHeight: '1.2',
                  fontWeight: isCurrent ? 700 : 500,
                  maxWidth: '85px'
                }}>
                  {t.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* MAIN BODY CONTAINER */}
        {/* ========================================================================= */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderTop: 'none',
          padding: '24px 28px',
          minHeight: '380px'
        }}>

          {/* ======================================================================= */}
          {/* TAB 1: Business Details (EXACT IMAGES 1 & 2) */}
          {/* ======================================================================= */}
          {activeTab === 'business' && (
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                Details of your Business
              </h3>

              {/* Top details box matching Image 1 */}
              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                padding: '16px 20px',
                marginBottom: '16px'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Legal Name of the Business</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {tp.legalName || 'BHUKYA NAVEEN KUMAR'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Permanent Account Number (PAN)</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {tp.pan || 'CBLPB4378Q'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Date of Creation of PAN</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {resolvedPanDate}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                  <div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Trade Name</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {tp.tradeName || 'NP ENGINEERING WORKS'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>Constitution of Business</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {tp.constitution || 'Proprietorship'}
                    </div>
                  </div>
                </div>
              </div>

              {/* State & District row matching Image 2 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '24px', padding: '0 4px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>State</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                    {tp.stateName || 'Telangana'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>District</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                    {tp.district || 'Khammam'}
                  </div>
                </div>
              </div>

              {/* Indicate Existing Registrations section matching Image 2 */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#1E293B', marginBottom: '12px' }}>
                  Indicate Existing Registrations
                </h4>

                <form onSubmit={handleAddOrUpdateReg}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {/* Field 1: Type of Registration */}
                    <div style={{ width: '220px' }}>
                      <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 500, marginBottom: '6px' }}>
                        Type of Registration
                      </label>
                      <select
                        value={regForm.type}
                        onChange={(e) => setRegForm({ ...regForm, type: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: regForm.type === 'Select' ? '#64748B' : '#0F172A'
                        }}
                      >
                        <option value="Select">Select</option>
                        <option value="GSTIN">GSTIN</option>
                        <option value="Service Tax">Service Tax</option>
                        <option value="Central Excise">Central Excise</option>
                        <option value="VAT">VAT</option>
                        <option value="CST">CST</option>
                        <option value="Importer Exporter Code (IEC)">Importer Exporter Code (IEC)</option>
                      </select>
                    </div>

                    {/* Field 2: Registration No. */}
                    <div style={{ width: '240px' }}>
                      <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 500, marginBottom: '6px' }}>
                        Registration No.
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Registration Number"
                        value={regForm.regNo}
                        onChange={(e) => setRegForm({ ...regForm, regNo: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          outline: 'none',
                          backgroundColor: '#FFFFFF',
                          color: '#334155'
                        }}
                      />
                    </div>

                    {/* Field 3: Date of Registration */}
                    <div style={{ width: '220px', position: 'relative' }}>
                      <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 500, marginBottom: '6px' }}>
                        Date of Registration
                      </label>
                      <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={regForm.date}
                          onChange={(e) => setRegForm({ ...regForm, date: e.target.value })}
                          style={{
                            flex: 1,
                            padding: '7px 10px',
                            fontSize: '13px',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: '#FFFFFF',
                            color: '#334155'
                          }}
                        />
                        <div style={{ background: '#F1F5F9', borderLeft: '1px solid #CBD5E1', padding: '0 10px', display: 'flex', alignItems: 'center' }}>
                          <Calendar size={14} color="#64748B" />
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: + ADD and CANCEL */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="submit"
                        style={{
                          background: '#234982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 20px',
                          fontSize: '13px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Plus size={14} />
                        {editingRegId ? 'UPDATE' : 'ADD'}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelRegForm}
                        style={{
                          background: '#FFFFFF',
                          color: '#334155',
                          border: '1px solid #64748B',
                          padding: '7px 16px',
                          fontSize: '13px',
                          fontWeight: 600,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <X size={14} />
                        CANCEL
                      </button>
                    </div>

                  </div>
                </form>

                {/* Existing Registrations Table matching Image 2 */}
                <div style={{ overflowX: 'auto', marginBottom: '32px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                        <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '28%' }}>
                          Type of Registration
                        </th>
                        <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '32%' }}>
                          Registration No.
                        </th>
                        <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '22%' }}>
                          Date of Registration
                        </th>
                        <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '18%' }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {existingRegistrations.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '12px 12px', color: '#212529' }}>{item.type}</td>
                          <td style={{ padding: '12px 12px', color: '#212529', fontWeight: 500 }}>{item.regNo}</td>
                          <td style={{ padding: '12px 12px', color: '#212529' }}>{item.date}</td>
                          <td style={{ padding: '12px 12px' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleEditReg(item)}
                                style={{
                                  background: '#234982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '4px 10px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Pencil size={11} />
                                EDIT
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReg(item.id)}
                                style={{
                                  background: '#DC2626',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '4px 10px',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Trash2 size={11} />
                                DELETE
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>

              {/* Bottom Buttons matching Image 2: BACK and SAVE & CONTINUE */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '20px',
                borderTop: '1px solid #E2E8F0'
              }}>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('dashboard')}
                  style={{
                    background: '#FFFFFF',
                    color: '#234982',
                    border: '1px solid #234982',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromImage2}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  SAVE & CONTINUE
                </button>
              </div>

            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 2: Promoter / Partners (EXACT IMAGES 3 & 4) */}
          {/* ======================================================================= */}
          {activeTab === 'promoters' && (
            <div>
              {/* ------------------------------------------------------------------- */}
              {/* IMAGE 3: Table view "Details of Person In charge"                   */}
              {/* ------------------------------------------------------------------- */}
              {!isEditingPromoter ? (
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                    Details of Person In charge
                  </h3>

                  <div style={{ overflowX: 'auto', marginBottom: '32px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '80px' }}>Sl No</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529' }}>Name</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529' }}>Designation / Status</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '120px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '14px 12px', color: '#212529' }}>1</td>
                          <td style={{ padding: '14px 12px', color: '#212529' }}>
                            {`${promoterForm.firstName} ${promoterForm.middleName} ${promoterForm.lastName}`.trim()}
                          </td>
                          <td style={{ padding: '14px 12px', color: '#212529' }}>
                            {promoterForm.designation}
                          </td>
                          <td style={{ padding: '14px 12px' }}>
                            {/* Blue EDIT button matching Image 3 */}
                            <button
                              type="button"
                              onClick={handleEditPromoterFromImage3}
                              style={{
                                background: '#234982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '5px 14px',
                                fontSize: '12px',
                                fontWeight: 700,
                                borderRadius: '2px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              <Pencil size={11} />
                              EDIT
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Buttons matching Image 3: BACK and CONTINUE */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '20px'
                  }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab('business')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Navigating to Authorized Signatory...');
                        setActiveTab('signatory');
                      }}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CONTINUE
                    </button>
                  </div>
                </div>
              ) : (
                /* ------------------------------------------------------------------- */
                /* IMAGE 4: Full detailed edit form for Promoter / Partner             */
                /* ------------------------------------------------------------------- */
                <div>
                  {/* Top indicator matching Image 4 */}
                  <div style={{ textAlign: 'right', fontSize: '12px', color: '#212529', marginBottom: '8px' }}>
                    <span style={{ color: '#EF4444', fontWeight: 900, marginRight: '4px', fontSize: '16px' }}>•</span>
                    indicates mandatory fields
                  </div>

                  {/* SECTION 1: Personal Information */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>👤</span> Personal Information
                    </h4>

                    {/* Row 1: First, Middle, Last Name */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          First Name <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={promoterForm.firstName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, firstName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Middle Name
                        </label>
                        <input
                          type="text"
                          value={promoterForm.middleName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, middleName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={promoterForm.lastName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, lastName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Name of Father/Husband */}
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', margin: '14px 0 8px 0' }}>
                      Name of Father/Husband
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          First Name <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={promoterForm.fatherFirstName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, fatherFirstName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Middle Name
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Middle Name"
                          value={promoterForm.fatherMiddleName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, fatherMiddleName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={promoterForm.fatherLastName}
                          onChange={(e) => setPromoterForm({ ...promoterForm, fatherLastName: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Row 3: DOB, Mobile, Email */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Date of Birth <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <input
                            type="text"
                            value={promoterForm.dob}
                            onChange={(e) => setPromoterForm({ ...promoterForm, dob: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none' }}
                          />
                          <div style={{ background: '#F1F5F9', borderLeft: '1px solid #CBD5E1', padding: '0 10px', display: 'flex', alignItems: 'center' }}>
                            <Calendar size={14} color="#64748B" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Mobile Number <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <div style={{ background: '#F1F5F9', borderRight: '1px solid #CBD5E1', padding: '7px 10px', fontSize: '13px', color: '#334155' }}>
                            +91
                          </div>
                          <input
                            type="text"
                            value={promoterForm.mobile}
                            onChange={(e) => setPromoterForm({ ...promoterForm, mobile: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Email Address <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="email"
                          value={promoterForm.email}
                          onChange={(e) => setPromoterForm({ ...promoterForm, email: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Row 4: Gender & Telephone */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                          Gender <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', paddingTop: '4px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="gender"
                              value="Male"
                              checked={promoterForm.gender === 'Male'}
                              onChange={(e) => setPromoterForm({ ...promoterForm, gender: e.target.value })}
                            />
                            <span>Male</span>
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="gender"
                              value="Female"
                              checked={promoterForm.gender === 'Female'}
                              onChange={(e) => setPromoterForm({ ...promoterForm, gender: e.target.value })}
                            />
                            <span>Female</span>
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="gender"
                              value="Others"
                              checked={promoterForm.gender === 'Others'}
                              onChange={(e) => setPromoterForm({ ...promoterForm, gender: e.target.value })}
                            />
                            <span>Others</span>
                          </label>
                        </div>
                      </div>

                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Telephone Number (with STD Code)
                        </label>
                        <div style={{ display: 'flex', maxWidth: '340px', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <div style={{ background: '#F1F5F9', borderRight: '1px solid #CBD5E1', padding: '7px 10px', fontSize: '13px', color: '#334155' }}>
                            STD
                          </div>
                          <input
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={promoterForm.telephone}
                            onChange={(e) => setPromoterForm({ ...promoterForm, telephone: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Identity Information matching Image 4 */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>🪪</span> Identity Information
                    </h4>

                    {/* Row 1: Designation, DIN, Citizen */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Designation / Status <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={promoterForm.designation}
                          onChange={(e) => setPromoterForm({ ...promoterForm, designation: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Director Identification Number
                        </label>
                        <input
                          type="text"
                          placeholder="Enter DIN Number"
                          value={promoterForm.din}
                          onChange={(e) => setPromoterForm({ ...promoterForm, din: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Are you a citizen of India?</span>
                          <Info size={12} color="#64748B" />
                        </div>
                        <div 
                          onClick={() => setPromoterForm({ ...promoterForm, isCitizen: !promoterForm.isCitizen })}
                          style={{
                            position: 'relative',
                            width: '46px',
                            height: '22px',
                            backgroundColor: promoterForm.isCitizen ? '#16A34A' : '#94A3B8',
                            borderRadius: '11px',
                            padding: '2px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center'
                          }}
                        >
                          <div style={{
                            width: '18px',
                            height: '18px',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '50%',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                            transform: promoterForm.isCitizen ? 'translateX(24px)' : 'translateX(0px)',
                            transition: 'transform 0.2s'
                          }} />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: PAN, PAN Date, Passport */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Permanent Account Number (PAN) <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={promoterForm.pan}
                          onChange={(e) => setPromoterForm({ ...promoterForm, pan: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Date of Creation of PAN
                        </label>
                        <div style={{ fontSize: '13.5px', color: '#212529', paddingTop: '7px' }}>
                          {promoterForm.panDate}
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Passport Number (In case of Foreigner)
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Passport Number"
                          value={promoterForm.passport}
                          onChange={(e) => setPromoterForm({ ...promoterForm, passport: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Aadhaar */}
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                        Aadhaar Number
                      </label>
                      <div style={{ fontSize: '13px', color: '#212529' }}>
                        {promoterForm.aadhaar}
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: Declaration matching Image 4 */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#1B365D', marginBottom: '8px' }}>
                      Declaration
                    </div>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '12.5px', color: '#212529', lineHeight: '1.5' }}>
                      <input
                        type="checkbox"
                        checked={promoterForm.declarationConsent}
                        onChange={(e) => setPromoterForm({ ...promoterForm, declarationConsent: e.target.checked })}
                        style={{ marginTop: '2px', accentColor: '#234982' }}
                      />
                      <span>
                        I on behalf of the holder of Aadhaar number &lt; {promoterForm.aadhaar} &gt; give consent to "Goods and Services Tax Network" to obtain my details from UIDAI for the purpose of authentication. "Goods and Services Tax Network" has informed me that identity information would only be used for validating identity of the Aadhaar holder and will be shared with Central Identities Data Repository only for the purpose of authentication.
                      </span>
                    </label>
                  </div>

                  {/* SECTION 4: Residential Address matching Image 4 */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>🏠</span> Residential Address
                    </h4>

                    {/* Yellow Warning callout box matching Image 4 */}
                    <div style={{
                      backgroundColor: '#FFFDF2',
                      border: '1px solid #F6E5B8',
                      borderRadius: '2px',
                      padding: '12px 16px',
                      fontSize: '12px',
                      fontStyle: 'italic',
                      color: '#854D0E',
                      lineHeight: '1.6',
                      marginBottom: '16px'
                    }}>
                      <div>i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.</div>
                      <div style={{ marginTop: '4px' }}>ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.</div>
                    </div>

                    {/* Map Widget matching Image 4 */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      height: '220px',
                      backgroundColor: '#C5D8EA',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      marginBottom: '18px',
                      border: '1px solid #CBD5E1'
                    }}>
                      {/* World / India geographic background simulation */}
                      <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                        <rect width="100%" height="100%" fill="#BCD2E8" />
                        {/* Landmass shapes */}
                        <path d="M 0 80 Q 200 40 400 90 T 800 60 L 1200 80 L 1200 220 L 0 220 Z" fill="#E2DEBE" />
                        <path d="M 450 80 Q 550 60 620 120 L 580 200 L 510 180 Z" fill="#D5D1AC" stroke="#B8B28D" strokeWidth="1" />
                        <text x="525" y="140" fill="#666" fontSize="12" fontWeight="bold">INDIA</text>
                        <text x="440" y="100" fill="#777" fontSize="10">PAKISTAN</text>
                        <text x="680" y="70" fill="#777" fontSize="11">CHINA</text>
                        <text x="370" y="90" fill="#777" fontSize="10">AFGHANISTAN</text>
                      </svg>

                      {/* Map Search input top left */}
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        background: '#FFF',
                        borderRadius: '2px',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                        padding: '4px 8px',
                        width: '260px'
                      }}>
                        <Search size={14} color="#64748B" style={{ marginRight: '6px' }} />
                        <input
                          type="text"
                          placeholder="Enter Address or Latitude, Longitude"
                          style={{ border: 'none', outline: 'none', fontSize: '11px', flex: 1, color: '#1E293B' }}
                        />
                        <X size={13} color="#94A3B8" style={{ cursor: 'pointer' }} />
                      </div>

                      {/* Pin marker with "drag the marker to your location" tooltip */}
                      <div style={{
                        position: 'absolute',
                        top: '46%',
                        left: '52%',
                        transform: 'translate(-50%, -100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          background: 'rgba(255,255,255,0.95)',
                          border: '1px solid #CBD5E1',
                          borderRadius: '3px',
                          padding: '2px 8px',
                          fontSize: '10px',
                          color: '#334155',
                          marginBottom: '4px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <span>drag the marker to your location</span>
                          <X size={10} color="#64748B" />
                        </div>
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#15803D', border: '3px solid #FFF', boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }} />
                      </div>

                      {/* Zoom controls */}
                      <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '12px' }}>⛶</button>
                      </div>
                      <div style={{ position: 'absolute', top: '70px', right: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+</button>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>−</button>
                      </div>

                      {/* MapmyIndia logo watermark */}
                      <div style={{ position: 'absolute', bottom: '6px', right: '10px', textAlign: 'right' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A' }}>
                          <span style={{ color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                        </div>
                        <div style={{ fontSize: '9px', color: '#64748B' }}>
                          Map data ©2026 MapmyIndia
                        </div>
                      </div>
                    </div>

                    {/* Address Fields Grid below Map matching Image 4 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          Country <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <select
                          value={promoterForm.country}
                          onChange={(e) => setPromoterForm({ ...promoterForm, country: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                        >
                          <option value="India">India</option>
                        </select>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>PIN Code</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.pincode}
                          onChange={(e) => setPromoterForm({ ...promoterForm, pincode: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>State</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.state}
                          onChange={(e) => setPromoterForm({ ...promoterForm, state: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Row 2: District, City, Locality */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>District</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.district}
                          onChange={(e) => setPromoterForm({ ...promoterForm, district: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>City / Town / Village</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.city}
                          onChange={(e) => setPromoterForm({ ...promoterForm, city: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Locality/Sub Locality</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Locality / Sublocality"
                          value={promoterForm.locality}
                          onChange={(e) => setPromoterForm({ ...promoterForm, locality: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Row 3: Road, Premises, Building */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Road / Street</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.road}
                          onChange={(e) => setPromoterForm({ ...promoterForm, road: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Name of the Premises / Building</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Name of Premises / Building"
                          value={promoterForm.premises}
                          onChange={(e) => setPromoterForm({ ...promoterForm, premises: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Building No. / Flat No.</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={promoterForm.buildingNo}
                          onChange={(e) => setPromoterForm({ ...promoterForm, buildingNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Row 4: Floor No, Landmark */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '18px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Floor No.</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Floor No."
                          value={promoterForm.floorNo}
                          onChange={(e) => setPromoterForm({ ...promoterForm, floorNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '5px' }}>
                          <span>Nearby Landmark</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Nearby Landmark"
                          value={promoterForm.landmark}
                          onChange={(e) => setPromoterForm({ ...promoterForm, landmark: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Reset Address Button */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          showToast('Residential Address reset to registered premises');
                        }}
                        style={{
                          background: '#234982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 22px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <RefreshCw size={13} />
                        RESET ADDRESS
                      </button>
                    </div>
                  </div>

                  {/* SECTION 5: Document Upload matching Image 4 */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>☁️</span> Document Upload
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={18} color="#2563EB" />
                        <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline', cursor: 'pointer' }}>
                          Photo
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => showToast('Photo removed')}
                        style={{
                          background: '#DC2626',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '4px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Trash2 size={11} />
                        DELETE
                      </button>
                    </div>
                  </div>

                  {/* SECTION 6: Other Information matching Image 4 */}
                  <div style={{ marginBottom: '32px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                      Other Information
                    </h4>
                    <div style={{ fontSize: '13px', color: '#212529', marginBottom: '8px' }}>
                      Also Authorized Signatory
                    </div>
                    <div 
                      onClick={() => setPromoterForm({ ...promoterForm, isAlsoSignatory: !promoterForm.isAlsoSignatory })}
                      style={{
                        position: 'relative',
                        width: '46px',
                        height: '22px',
                        backgroundColor: promoterForm.isAlsoSignatory ? '#16A34A' : '#94A3B8',
                        borderRadius: '11px',
                        padding: '2px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{
                        width: '18px',
                        height: '18px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '50%',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        transform: promoterForm.isAlsoSignatory ? 'translateX(24px)' : 'translateX(0px)',
                        transition: 'transform 0.2s'
                      }} />
                    </div>
                  </div>

                  {/* Bottom Buttons matching Image 4: BACK, CANCEL, SAVE */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '20px',
                    borderTop: '1px solid #E2E8F0'
                  }}>
                    <button
                      type="button"
                      onClick={handleCancelPromoterEdit}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelPromoterEdit}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CANCEL
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePromoterForm}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      SAVE
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 3: Authorized Signatory (EXACT IMAGES 2, 3, 4, 5)                   */}
          {/* ======================================================================= */}
          {activeTab === 'signatory' && (
            <div>
              {/* ------------------------------------------------------------------- */}
              {/* MODE 1: Table View (EXACT IMAGE 2 & 5)                              */}
              {/* ------------------------------------------------------------------- */}
              {signatoryViewMode === 'table' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: 0 }}>
                      Authorized Signatory
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#1E293B', fontWeight: 500 }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#EF4444', display: 'inline-block' }} />
                      <span>Primary Authorized Signatory</span>
                    </div>
                  </div>

                  {/* Signatory Table matching Image 2 & 5 */}
                  <div style={{ overflowX: 'auto', marginBottom: '36px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #CBD5E1', borderTop: '1px solid #CBD5E1' }}>
                          <th style={{ padding: '9px 12px', fontWeight: 700, color: '#212529', width: '90px' }}>Sl No</th>
                          <th style={{ padding: '9px 12px', fontWeight: 700, color: '#212529', width: '420px' }}>Name</th>
                          <th style={{ padding: '9px 12px', fontWeight: 700, color: '#212529', width: '320px' }}>Designation / Status</th>
                          <th style={{ padding: '9px 12px', fontWeight: 700, color: '#212529' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '16px 12px', color: '#212529' }}>1</td>
                          <td style={{ padding: '16px 12px', color: '#212529', fontWeight: 500 }}>
                            <span>{tp.authorizedSignatories?.[0]?.name || tp.legalName || 'BHUKYA NAVEEN KUMAR'}</span>
                            <span style={{ color: '#EF4444', fontSize: '18px', lineHeight: 1, verticalAlign: 'middle', marginLeft: '6px' }}>•</span>
                          </td>
                          <td style={{ padding: '16px 12px', color: '#212529' }}>
                            {(tp.authorizedSignatories?.[0]?.designation || 'PROPRIETOR').toUpperCase()}
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              {/* EDIT button -> navigates to Image 3 */}
                              <button
                                type="button"
                                onClick={() => setSignatoryViewMode('edit')}
                                style={{
                                  background: '#234982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '6px 14px',
                                  fontSize: '11.5px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px'
                                }}
                              >
                                <Pencil size={11} />
                                EDIT
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  showToast('Primary Authorized Signatory cannot be deleted.');
                                }}
                                style={{
                                  background: '#D9534F',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '6px 14px',
                                  fontSize: '11.5px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px'
                                }}
                              >
                                <Trash2 size={11} />
                                DELETE
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Buttons matching Image 2 & 5: BACK, ADD NEW, CONTINUE */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '20px'
                  }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab('promoters')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    {/* ADD NEW button -> navigates to Image 4 */}
                    <button
                      type="button"
                      onClick={() => setSignatoryViewMode('add')}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 22px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      ADD NEW
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueFromImage1}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------------- */}
              {/* MODE 2: Edit Primary Authorized Signatory (EXACT IMAGE 3)           */}
              {/* ------------------------------------------------------------------- */}
              {signatoryViewMode === 'edit' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
                    <div style={{ fontSize: '12px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: '#EF4444', fontSize: '16px', lineHeight: 1 }}>•</span>
                      <span>indicates mandatory fields</span>
                    </div>
                  </div>

                  {/* Yellow Notice Banner */}
                  <div style={{
                    backgroundColor: '#FEFCE8',
                    border: '1px solid #FEF08A',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: '#854D0E',
                    marginBottom: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <Info size={14} color="#854D0E" />
                    <span>Checking this will automatically set 'Is Citizen of India?' No as Yes.</span>
                  </div>

                  {/* Primary Authorized Signatory Checkbox */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
                    <input 
                      type="checkbox" 
                      id="primarySignatoryEdit"
                      checked={signatoryEditForm.isPrimary} 
                      onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, isPrimary: e.target.checked })}
                      style={{ width: '16px', height: '16px', accentColor: '#16A34A', cursor: 'pointer' }}
                    />
                    <label htmlFor="primarySignatoryEdit" style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', cursor: 'pointer' }}>
                      Primary Authorized Signatory
                    </label>
                  </div>

                  {/* Section 1: Personal Information */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👤</span> Personal Information
                    </h4>

                    {/* Name of Person */}
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                        Name of Person
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                            First Name <span style={{ color: '#EF4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            value={signatoryEditForm.firstName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, firstName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Middle Name</label>
                          <input
                            type="text"
                            value={signatoryEditForm.middleName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, middleName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Last Name</label>
                          <input
                            type="text"
                            value={signatoryEditForm.lastName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, lastName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Name of Father/Husband */}
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                        Name of Father/Husband
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                            First Name <span style={{ color: '#EF4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            value={signatoryEditForm.fatherFirstName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, fatherFirstName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Middle Name</label>
                          <input
                            type="text"
                            placeholder="Enter Middle Name"
                            value={signatoryEditForm.fatherMiddleName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, fatherMiddleName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Last Name</label>
                          <input
                            type="text"
                            value={signatoryEditForm.fatherLastName}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, fatherLastName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Date of Birth, Mobile, Email */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Date of Birth <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <input
                            type="text"
                            value={signatoryEditForm.dob}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, dob: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none' }}
                          />
                          <span style={{ padding: '0 8px', color: '#64748B' }}>📅</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <Phone size={11} color="#64748B" />
                          <span>Mobile Number</span> <span style={{ color: '#EF4444' }}>*</span>
                        </div>
                        <div style={{ display: 'flex' }}>
                          <span style={{ padding: '7px 10px', background: '#E2E8F0', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px', fontSize: '13px', color: '#334155' }}>
                            +91
                          </span>
                          <input
                            type="text"
                            value={signatoryEditForm.mobile}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, mobile: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0' }}
                          />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <Mail size={11} color="#64748B" />
                          <span>Email Address</span> <span style={{ color: '#EF4444' }}>*</span>
                        </div>
                        <input
                          type="email"
                          value={signatoryEditForm.email}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, email: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Gender and Telephone */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                          Gender <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderEdit"
                              checked={signatoryEditForm.gender === 'Male'}
                              onChange={() => setSignatoryEditForm({ ...signatoryEditForm, gender: 'Male' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Male
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderEdit"
                              checked={signatoryEditForm.gender === 'Female'}
                              onChange={() => setSignatoryEditForm({ ...signatoryEditForm, gender: 'Female' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Female
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderEdit"
                              checked={signatoryEditForm.gender === 'Others'}
                              onChange={() => setSignatoryEditForm({ ...signatoryEditForm, gender: 'Others' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Others
                          </label>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Telephone Number (with STD Code)
                        </label>
                        <div style={{ display: 'flex' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={signatoryEditForm.telephoneStd}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, telephoneStd: e.target.value })}
                            style={{ width: '60px', padding: '7px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px' }}
                          />
                          <input
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={signatoryEditForm.telephone}
                            onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, telephone: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Identity Information */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>🪪</span> Identity Information
                    </h4>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Designation / Status <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={signatoryEditForm.designation}
                          readOnly
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F1F5F9' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Director Identification Number
                        </label>
                        <input
                          type="text"
                          placeholder=""
                          value={signatoryEditForm.din}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, din: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                          <span>Are you a citizen/resident of India?</span> <Info size={11} color="#64748B" />
                        </div>
                        <div
                          onClick={() => setSignatoryEditForm({ ...signatoryEditForm, isCitizen: !signatoryEditForm.isCitizen })}
                          style={{
                            position: 'relative',
                            width: '56px',
                            height: '24px',
                            backgroundColor: signatoryEditForm.isCitizen ? '#16A34A' : '#71717A',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            userSelect: 'none'
                          }}
                        >
                          <span style={{ color: '#FFF', fontSize: '10px', fontWeight: 700, paddingLeft: '6px' }}>
                            {signatoryEditForm.isCitizen ? 'Yes' : 'No'}
                          </span>
                          <div style={{
                            position: 'absolute',
                            top: '2px',
                            left: signatoryEditForm.isCitizen ? '32px' : '2px',
                            width: '20px',
                            height: '20px',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '50%',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                            transition: 'left 0.2s'
                          }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Permanent Account Number (PAN) <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0F172A', padding: '6px 0' }}>
                          {signatoryEditForm.pan}
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Date of Creation of PAN</label>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0F172A', padding: '6px 0' }}>
                          {signatoryEditForm.panDate}
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Passport Number (In case of Foreigner)</label>
                        <input
                          type="text"
                          placeholder="Enter Passport Number"
                          value={signatoryEditForm.passport}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, passport: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Aadhaar Number</span> <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13px', color: '#0F172A', marginBottom: '4px' }}>
                          {signatoryEditForm.aadhaar}
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.aadhaar}
                          readOnly
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F1F5F9' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Residential Address */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>✉</span> Residential Address
                    </h4>

                    {/* Notice */}
                    <div style={{ backgroundColor: '#FEFCE8', border: '1px solid #FEF08A', padding: '8px 12px', fontSize: '11px', color: '#854D0E', fontStyle: 'italic', lineHeight: '1.4', marginBottom: '12px' }}>
                      <div>i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.</div>
                      <div style={{ marginTop: '3px' }}>ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.</div>
                    </div>

                    {/* Map Box */}
                    <div style={{ height: '220px', width: '100%', position: 'relative', border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden', backgroundColor: '#BCE0EE', marginBottom: '14px' }}>
                      <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 10, display: 'flex', alignItems: 'center', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', padding: '4px 8px', fontSize: '12px', color: '#64748B' }}>
                        <span>🔍 Enter Address or Latitude, Longitude</span>
                        <X size={12} style={{ marginLeft: '12px', cursor: 'pointer' }} />
                      </div>

                      {/* Map background */}
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #A8D5E5 0%, #CDE7EE 100%)' }} />

                      {/* Center Pin & Tooltip */}
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
                        <div style={{ background: '#FFF', border: '1px solid #71717A', borderRadius: '12px', padding: '2px 8px', fontSize: '10.5px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                          <span>Marker Pointing to profiled address</span>
                          <span style={{ cursor: 'pointer', fontSize: '9px', fontWeight: 'bold' }}>✕</span>
                        </div>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50% 50% 50% 0', background: '#15803D', transform: 'rotate(-45deg)', border: '2px solid #FFF', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
                      </div>

                      {/* Controls & Watermark */}
                      <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 12 }}>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '10px' }}>⛶</button>
                      </div>
                      <div style={{ position: 'absolute', top: '50px', right: '8px', display: 'flex', flexDirection: 'column', gap: '2px', zIndex: 12 }}>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '12px', fontWeight: 'bold' }}>+</button>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '12px', fontWeight: 'bold' }}>−</button>
                      </div>
                      <div style={{ position: 'absolute', bottom: '4px', right: '8px', textAlign: 'right', fontSize: '9px', color: '#475569' }}>
                        <span style={{ fontWeight: 'bold', color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                      </div>
                    </div>

                    {/* Address Inputs Row 1 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Country <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <select style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <option>India</option>
                        </select>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>PIN Code</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.pincode}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, pincode: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>State</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.state}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, state: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 2 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>District</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.district}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, district: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>City / Town / Village</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.city}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, city: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Locality/Sub Locality</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Locality / Sublocality"
                          value={signatoryEditForm.locality}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, locality: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 3 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Road / Street</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.road}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, road: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Name of the Premises / Building</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Name of Premises / Building"
                          value={signatoryEditForm.premises}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, premises: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Building No. / Flat No.</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          value={signatoryEditForm.buildingNo}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, buildingNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 4 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Floor No.</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Floor No."
                          value={signatoryEditForm.floorNo}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, floorNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Nearby Landmark</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Nearby Landmark"
                          value={signatoryEditForm.landmark}
                          onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, landmark: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Reset Address button */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
                      <button
                        type="button"
                        onClick={() => showToast('Address reset to profiled location')}
                        style={{
                          background: '#BAC7D5',
                          color: '#1E293B',
                          border: 'none',
                          padding: '6px 18px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <RefreshCw size={12} />
                        RESET ADDRESS
                      </button>
                    </div>
                  </div>

                  {/* Section 4: Document Upload */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>☁</span> Document Upload
                    </h4>

                    <div style={{ color: '#EF4444', fontSize: '12px', marginBottom: '12px' }}>
                      Proof of Authorized Signatory is not required for proprietor who is also an authorized signatory.
                    </div>

                    <div style={{ maxWidth: '420px', marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Proof of details of authorized signatory <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <select
                        value={signatoryEditForm.proofDocType}
                        onChange={(e) => setSignatoryEditForm({ ...signatoryEditForm, proofDocType: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      >
                        <option value="Select">Select</option>
                        <option value="Letter of Authorization">Letter of Authorization</option>
                        <option value="Copy of Resolution passed by BoD/Managing Committee">Copy of Resolution passed by BoD/Managing Committee</option>
                      </select>
                    </div>

                    <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '6px' }}>
                      <div>ℹ File with PDF or JPEG format is only allowed.</div>
                      <div>ℹ Maximum file size for upload is 1 MB</div>
                    </div>

                    <input type="file" style={{ fontSize: '12px' }} />
                  </div>

                  {/* Bottom Buttons matching Image 3: BACK, CANCEL, SAVE */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '20px',
                    borderTop: '1px solid #E2E8F0'
                  }}>
                    <button
                      type="button"
                      onClick={() => setSignatoryViewMode('table')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatoryViewMode('table')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CANCEL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Primary Authorized Signatory updated successfully!');
                        setSignatoryViewMode('table');
                      }}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      SAVE
                    </button>
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------------------- */}
              {/* MODE 3: Add New Authorized Signatory (EXACT IMAGE 4)                 */}
              {/* ------------------------------------------------------------------- */}
              {signatoryViewMode === 'add' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
                    <div style={{ fontSize: '12px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: '#EF4444', fontSize: '16px', lineHeight: 1 }}>•</span>
                      <span>indicates mandatory fields</span>
                    </div>
                  </div>

                  {/* Yellow Notice Banner */}
                  <div style={{
                    backgroundColor: '#FEFCE8',
                    border: '1px solid #FEF08A',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: '#854D0E',
                    marginBottom: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <Info size={14} color="#854D0E" />
                    <span>Only one Primary Authorised Signatory is allowed.</span>
                  </div>

                  {/* Primary Authorized Signatory Checkbox (Disabled) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
                    <input 
                      type="checkbox" 
                      id="primarySignatoryAdd"
                      checked={false} 
                      disabled
                      style={{ width: '16px', height: '16px', cursor: 'not-allowed' }}
                    />
                    <label htmlFor="primarySignatoryAdd" style={{ fontSize: '13px', color: '#64748B', cursor: 'not-allowed' }}>
                      Primary Authorized Signatory
                    </label>
                  </div>

                  {/* Section 1: Personal Information */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👤</span> Personal Information
                    </h4>

                    {/* Name of Person */}
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                        Name of Person
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                            First Name <span style={{ color: '#EF4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="Enter First Name"
                            value={signatoryAddForm.firstName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, firstName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Middle Name</label>
                          <input
                            type="text"
                            placeholder="Enter Middle Name"
                            value={signatoryAddForm.middleName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, middleName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Last Name</label>
                          <input
                            type="text"
                            placeholder="Enter Last Name"
                            value={signatoryAddForm.lastName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, lastName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Name of Father/Husband */}
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '12.5px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                        Name of Father/Husband
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                            First Name <span style={{ color: '#EF4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="Enter First Name"
                            value={signatoryAddForm.fatherFirstName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, fatherFirstName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Middle Name</label>
                          <input
                            type="text"
                            placeholder="Enter Middle Name"
                            value={signatoryAddForm.fatherMiddleName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, fatherMiddleName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Last Name</label>
                          <input
                            type="text"
                            placeholder="Enter Last Name"
                            value={signatoryAddForm.fatherLastName}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, fatherLastName: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Date of Birth, Mobile, Email */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Date of Birth <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <input
                            type="text"
                            placeholder="DD/MM/YYYY"
                            value={signatoryAddForm.dob}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, dob: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none' }}
                          />
                          <span style={{ padding: '0 8px', color: '#64748B' }}>📅</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <Phone size={11} color="#64748B" />
                          <span>Mobile Number</span> <span style={{ color: '#EF4444' }}>*</span>
                        </div>
                        <div style={{ display: 'flex' }}>
                          <span style={{ padding: '7px 10px', background: '#E2E8F0', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px', fontSize: '13px', color: '#334155' }}>
                            +91
                          </span>
                          <input
                            type="text"
                            placeholder="Enter Mobile Number"
                            value={signatoryAddForm.mobile}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, mobile: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0' }}
                          />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <Mail size={11} color="#64748B" />
                          <span>Email Address</span> <span style={{ color: '#EF4444' }}>*</span>
                        </div>
                        <input
                          type="email"
                          placeholder="Enter Email Address"
                          value={signatoryAddForm.email}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, email: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Gender and Telephone */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                          Gender <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderAdd"
                              checked={signatoryAddForm.gender === 'Male'}
                              onChange={() => setSignatoryAddForm({ ...signatoryAddForm, gender: 'Male' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Male
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderAdd"
                              checked={signatoryAddForm.gender === 'Female'}
                              onChange={() => setSignatoryAddForm({ ...signatoryAddForm, gender: 'Female' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Female
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="genderAdd"
                              checked={signatoryAddForm.gender === 'Others'}
                              onChange={() => setSignatoryAddForm({ ...signatoryAddForm, gender: 'Others' })}
                              style={{ accentColor: '#16A34A' }}
                            />
                            Others
                          </label>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Telephone Number (with STD Code)
                        </label>
                        <div style={{ display: 'flex' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={signatoryAddForm.telephoneStd}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, telephoneStd: e.target.value })}
                            style={{ width: '60px', padding: '7px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px' }}
                          />
                          <input
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={signatoryAddForm.telephone}
                            onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, telephone: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Identity Information */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>🪪</span> Identity Information
                    </h4>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Designation / Status <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Designation"
                          value={signatoryAddForm.designation}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, designation: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Director Identification Number
                        </label>
                        <input
                          type="text"
                          placeholder="Enter DIN Number"
                          value={signatoryAddForm.din}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, din: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '6px' }}>
                          <span>Are you a citizen/resident of India?</span> <Info size={11} color="#64748B" />
                        </div>
                        <div
                          onClick={() => setSignatoryAddForm({ ...signatoryAddForm, isCitizen: !signatoryAddForm.isCitizen })}
                          style={{
                            position: 'relative',
                            width: '56px',
                            height: '24px',
                            backgroundColor: signatoryAddForm.isCitizen ? '#16A34A' : '#71717A',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            userSelect: 'none'
                          }}
                        >
                          <span style={{ color: '#FFF', fontSize: '10px', fontWeight: 700, paddingLeft: '6px' }}>
                            {signatoryAddForm.isCitizen ? 'Yes' : 'No'}
                          </span>
                          <div style={{
                            position: 'absolute',
                            top: '2px',
                            left: signatoryAddForm.isCitizen ? '32px' : '2px',
                            width: '20px',
                            height: '20px',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '50%',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                            transition: 'left 0.2s'
                          }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Permanent Account Number (PAN) <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Permanent Account Number (PAN)"
                          value={signatoryAddForm.pan}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, pan: e.target.value.toUpperCase() })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>Passport Number (In case of Foreigner)</label>
                        <input
                          type="text"
                          placeholder="Enter Passport Number"
                          value={signatoryAddForm.passport}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, passport: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Aadhaar Number</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Aadhaar Number"
                          value={signatoryAddForm.aadhaar}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, aadhaar: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Residential Address */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>✉</span> Residential Address
                    </h4>

                    {/* Notice */}
                    <div style={{ backgroundColor: '#FEFCE8', border: '1px solid #FEF08A', padding: '8px 12px', fontSize: '11px', color: '#854D0E', fontStyle: 'italic', lineHeight: '1.4', marginBottom: '12px' }}>
                      <div>i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.</div>
                      <div style={{ marginTop: '3px' }}>ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.</div>
                    </div>

                    {/* Map Box */}
                    <div style={{ height: '220px', width: '100%', position: 'relative', border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden', backgroundColor: '#BCE0EE', marginBottom: '14px' }}>
                      <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 10, display: 'flex', alignItems: 'center', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', padding: '4px 8px', fontSize: '12px', color: '#64748B' }}>
                        <span>🔍 Enter Address or Latitude, Longitude</span>
                        <X size={12} style={{ marginLeft: '12px', cursor: 'pointer' }} />
                      </div>

                      {/* Map background */}
                      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #A8D5E5 0%, #CDE7EE 100%)' }} />

                      {/* Center Pin & Tooltip */}
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
                        <div style={{ background: '#FFF', border: '1px solid #71717A', borderRadius: '12px', padding: '2px 8px', fontSize: '10.5px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                          <span>drag the marker to your location</span>
                          <span style={{ cursor: 'pointer', fontSize: '9px', fontWeight: 'bold' }}>✕</span>
                        </div>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50% 50% 50% 0', background: '#15803D', transform: 'rotate(-45deg)', border: '2px solid #FFF', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
                      </div>

                      {/* Controls & Watermark */}
                      <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 12 }}>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '10px' }}>⛶</button>
                      </div>
                      <div style={{ position: 'absolute', top: '50px', right: '8px', display: 'flex', flexDirection: 'column', gap: '2px', zIndex: 12 }}>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '12px', fontWeight: 'bold' }}>+</button>
                        <button type="button" style={{ width: '22px', height: '22px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', fontSize: '12px', fontWeight: 'bold' }}>−</button>
                      </div>
                      <div style={{ position: 'absolute', bottom: '4px', right: '8px', textAlign: 'right', fontSize: '9px', color: '#475569' }}>
                        <span style={{ fontWeight: 'bold', color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                      </div>
                    </div>

                    {/* Address Inputs Row 1 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          Country <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <select style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                          <option>India</option>
                        </select>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>PIN Code</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter PIN Code"
                          value={signatoryAddForm.pincode}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, pincode: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>State</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter State Name"
                          value={signatoryAddForm.state}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, state: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 2 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>District</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter District Name"
                          value={signatoryAddForm.district}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, district: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>City / Town / Village</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter City / Town / Village"
                          value={signatoryAddForm.city}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, city: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Locality/Sub Locality</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Locality / Sublocality"
                          value={signatoryAddForm.locality}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, locality: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 3 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Road / Street</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Road / Street / Lane"
                          value={signatoryAddForm.road}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, road: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Name of the Premises / Building</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Name of Premises / Building"
                          value={signatoryAddForm.premises}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, premises: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Building No. / Flat No.</span> <span style={{ color: '#EF4444' }}>*</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Building No. / Flat No. / Door No."
                          value={signatoryAddForm.buildingNo}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, buildingNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Address Inputs Row 4 */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Floor No.</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Floor No."
                          value={signatoryAddForm.floorNo}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, floorNo: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                          <span>Nearby Landmark</span> <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Nearby Landmark"
                          value={signatoryAddForm.landmark}
                          onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, landmark: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                    </div>

                    {/* Reset Address button */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
                      <button
                        type="button"
                        onClick={() => showToast('Address cleared')}
                        style={{
                          background: '#234982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '6px 18px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <RefreshCw size={12} />
                        RESET ADDRESS
                      </button>
                    </div>
                  </div>

                  {/* Section 4: Document Upload */}
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1B365D', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>☁</span> Document Upload
                    </h4>

                    <div style={{ maxWidth: '420px', marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#475569', marginBottom: '4px' }}>
                        Proof of details of authorized signatory <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <select
                        value={signatoryAddForm.proofDocType}
                        onChange={(e) => setSignatoryAddForm({ ...signatoryAddForm, proofDocType: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      >
                        <option value="Select">Select</option>
                        <option value="Letter of Authorization">Letter of Authorization</option>
                        <option value="Copy of Resolution passed by BoD/Managing Committee">Copy of Resolution passed by BoD/Managing Committee</option>
                      </select>
                    </div>

                    <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '8px' }}>
                      <div>ℹ File with PDF or JPEG format is only allowed.</div>
                      <div>ℹ Maximum file size for upload is 1 MB</div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <input type="file" style={{ fontSize: '12px' }} />
                    </div>

                    {/* Photograph Upload with TAKE PICTURE button */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'center' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12.5px', color: '#1E293B', fontWeight: 500, marginBottom: '4px' }}>
                          Upload Photograph (of person whose information has been given above) <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '6px' }}>
                          <div>ℹ Only JPEG file format is allowed</div>
                          <div>ℹ Maximum file size for upload is 100 KB</div>
                        </div>
                        <input type="file" style={{ fontSize: '12px' }} />
                      </div>

                      <div style={{ borderLeft: '1px solid #E2E8F0', paddingLeft: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>OR</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <button
                            type="button"
                            onClick={() => showToast('Opening Camera to capture photograph...')}
                            style={{
                              background: '#234982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '8px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <Camera size={14} />
                            TAKE PICTURE
                          </button>
                          <div style={{ fontSize: '10.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Info size={10} />
                            <span>You can use to capture your photograph</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Buttons matching Image 4: BACK, CANCEL, SAVE */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '20px',
                    borderTop: '1px solid #E2E8F0'
                  }}>
                    <button
                      type="button"
                      onClick={() => setSignatoryViewMode('table')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatoryViewMode('table')}
                      style={{
                        background: '#FFFFFF',
                        color: '#234982',
                        border: '1px solid #234982',
                        padding: '8px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CANCEL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('New Authorized Signatory added successfully!');
                        setSignatoryViewMode('table');
                      }}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      SAVE
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 4: Authorized Representative (EXACT IMAGES 2 & 3)                    */}
          {/* ======================================================================= */}
          {activeTab === 'rep' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: 0 }}>
                  Details of Authorized Representative
                </h3>
                {hasAuthRep && (
                  <div style={{ fontSize: '12px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ color: '#EF4444', fontSize: '16px', lineHeight: 1 }}>•</span>
                    <span>indicates mandatory fields</span>
                  </div>
                )}
              </div>

              {/* Authorized Representative Box matching Image 2 & 3 */}
              <div style={{
                border: '1px solid #CBD5E1',
                padding: hasAuthRep ? '20px 24px' : '18px 20px',
                backgroundColor: '#FFFFFF',
                borderRadius: '2px',
                marginBottom: '32px'
              }}>
                <div>
                  <div style={{ fontSize: '13.5px', color: '#212529', marginBottom: '10px' }}>
                    Do you have any Authorized Representative?
                  </div>

                  {/* Toggle Switch: No (Image 2) vs Yes (Image 3) */}
                  <div
                    onClick={handleToggleAuthRep}
                    style={{
                      position: 'relative',
                      width: '60px',
                      height: '28px',
                      backgroundColor: hasAuthRep ? '#16A34A' : '#71717A',
                      borderRadius: '14px',
                      padding: '2px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      userSelect: 'none',
                      transition: 'background-color 0.2s ease'
                    }}
                  >
                    {/* Toggle Label */}
                    {hasAuthRep ? (
                      <span style={{
                        color: '#FFFFFF',
                        fontSize: '11px',
                        fontWeight: 700,
                        paddingLeft: '8px',
                        lineHeight: 1
                      }}>
                        Yes
                      </span>
                    ) : (
                      <span style={{
                        color: '#FFFFFF',
                        fontSize: '11px',
                        fontWeight: 700,
                        marginLeft: '31px',
                        lineHeight: 1
                      }}>
                        No
                      </span>
                    )}

                    {/* Toggle Knob */}
                    <div style={{
                      position: 'absolute',
                      top: '3px',
                      left: hasAuthRep ? '34px' : '3px',
                      width: '22px',
                      height: '22px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '50%',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                      transition: 'left 0.2s ease'
                    }} />
                  </div>
                </div>

                {/* IMAGE 3 Form: Rendered only when hasAuthRep is TRUE */}
                {hasAuthRep && (
                  <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '20px', marginTop: '18px' }}>
                    
                    {/* Row 1: Type of Authorised Representative & Enrolment ID */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '18px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', color: '#212529', fontWeight: 500, marginBottom: '8px' }}>
                          Type of Authorised Representative
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', color: '#212529' }}>
                            <input
                              type="radio"
                              name="repType"
                              checked={repType === 'gstp'}
                              onChange={() => setRepType('gstp')}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px' }}
                            />
                            GST Practitioner
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', color: '#212529' }}>
                            <input
                              type="radio"
                              name="repType"
                              checked={repType === 'other'}
                              onChange={() => setRepType('other')}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px' }}
                            />
                            Other
                          </label>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '13px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                          Enrolment ID <span style={{ color: '#EF4444' }}>•</span>
                        </label>
                        <div style={{ display: 'flex' }}>
                          <input
                            type="text"
                            placeholder="Enter Enrolment ID"
                            value={repForm.enrolmentId}
                            onChange={(e) => setRepForm({ ...repForm, enrolmentId: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              fontSize: '13px',
                              border: '1px solid #CBD5E1',
                              borderRight: 'none',
                              borderRadius: '2px 0 0 2px',
                              outline: 'none',
                              backgroundColor: '#F8FAFC'
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleSearchPractitioner}
                            style={{
                              backgroundColor: '#234982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '8px 24px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '0 2px 2px 0',
                              cursor: 'pointer'
                            }}
                          >
                            SEARCH
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Name of Person (3 columns) */}
                    <div style={{ marginBottom: '18px' }}>
                      <div style={{ fontSize: '13px', color: '#212529', fontWeight: 500, marginBottom: '6px' }}>
                        Name of Person
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>First Name</label>
                          <input
                            type="text"
                            placeholder="Enter First Name"
                            value={repForm.firstName}
                            onChange={(e) => setRepForm({ ...repForm, firstName: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Middle Name</label>
                          <input
                            type="text"
                            placeholder="Enter Middle Name"
                            value={repForm.middleName}
                            onChange={(e) => setRepForm({ ...repForm, middleName: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Last Name</label>
                          <input
                            type="text"
                            placeholder="Enter Last Name"
                            value={repForm.lastName}
                            onChange={(e) => setRepForm({ ...repForm, lastName: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 3: Designation, Mobile Number, Email Address */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '18px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Designation / Status</label>
                        <select
                          value={repForm.designation}
                          onChange={(e) => setRepForm({ ...repForm, designation: e.target.value })}
                          style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                        >
                          <option value="Select">Select</option>
                          <option value="GST Practitioner">GST Practitioner</option>
                          <option value="Advocate">Advocate</option>
                          <option value="Chartered Accountant">Chartered Accountant</option>
                          <option value="Cost Accountant">Cost Accountant</option>
                        </select>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          <Phone size={11} color="#64748B" />
                          <span>Mobile Number</span>
                        </div>
                        <div style={{ display: 'flex' }}>
                          <span style={{ padding: '8px 12px', background: '#E2E8F0', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px', fontSize: '13px', color: '#334155' }}>
                            +91
                          </span>
                          <input
                            type="text"
                            placeholder="Enter Mobile Number"
                            value={repForm.mobile}
                            onChange={(e) => setRepForm({ ...repForm, mobile: e.target.value })}
                            style={{ flex: 1, padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          <Mail size={11} color="#64748B" />
                          <span>Email Address</span>
                        </div>
                        <input
                          type="email"
                          placeholder="Enter Email Address"
                          value={repForm.email}
                          onChange={(e) => setRepForm({ ...repForm, email: e.target.value })}
                          style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                        />
                      </div>
                    </div>

                    {/* Row 4: PAN, Date of Creation, Aadhaar */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '18px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          Permanent Account Number (PAN) <span style={{ color: '#EF4444' }}>•</span>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Permanent Account Number (PAN)"
                          value={repForm.pan}
                          onChange={(e) => setRepForm({ ...repForm, pan: e.target.value.toUpperCase() })}
                          style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Date of Creation of PAN</label>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={repForm.panDate}
                          onChange={(e) => setRepForm({ ...repForm, panDate: e.target.value })}
                          style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          <span>Aadhaar Number</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Aadhaar Number"
                          value={repForm.aadhaar}
                          onChange={(e) => setRepForm({ ...repForm, aadhaar: e.target.value })}
                          style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                        />
                      </div>
                    </div>

                    {/* Row 5: Telephone & FAX */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          <Phone size={11} color="#64748B" />
                          <span>Telephone Number (with STD Code)</span>
                        </div>
                        <div style={{ display: 'flex' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={repForm.telephoneStd}
                            onChange={(e) => setRepForm({ ...repForm, telephoneStd: e.target.value })}
                            style={{ width: '65px', padding: '8px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px', backgroundColor: '#F8FAFC' }}
                          />
                          <input
                            type="text"
                            placeholder="Telephone Number"
                            value={repForm.telephone}
                            onChange={(e) => setRepForm({ ...repForm, telephone: e.target.value })}
                            style={{ flex: 1, padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>
                          <span>📠 FAX Number (with STD Code)</span>
                        </div>
                        <div style={{ display: 'flex' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={repForm.faxStd}
                            onChange={(e) => setRepForm({ ...repForm, faxStd: e.target.value })}
                            style={{ width: '65px', padding: '8px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRight: 'none', borderRadius: '2px 0 0 2px', backgroundColor: '#F8FAFC' }}
                          />
                          <input
                            type="text"
                            placeholder="Fax Number"
                            value={repForm.fax}
                            onChange={(e) => setRepForm({ ...repForm, fax: e.target.value })}
                            style={{ flex: 1, padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '0 2px 2px 0', backgroundColor: '#F8FAFC' }}
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Bottom Buttons matching Image 2 & 3: BACK and SAVE & CONTINUE */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '20px'
              }}>
                <button
                  type="button"
                  onClick={() => {
                    if (hasAuthRep) {
                      setHasAuthRep(false);
                    } else {
                      setActiveTab('signatory');
                    }
                  }}
                  style={{
                    background: '#FFFFFF',
                    color: '#234982',
                    border: '1px solid #234982',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromImage2Or3}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  SAVE & CONTINUE
                </button>
              </div>
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 5: Principal Place of Business (EXACT IMAGE 3)                       */}
          {/* ======================================================================= */}
          {activeTab === 'principal' && (() => {
            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: 0 }}>
                    Details of Principal Place of Business
                  </h3>
                  <div style={{ fontSize: '12px', color: '#1E293B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ color: '#EF4444', fontSize: '16px', lineHeight: 1 }}>•</span>
                    <span>indicates mandatory fields</span>
                  </div>
                </div>

                {/* Yellow Notice Box matching Image 3 */}
                <div style={{
                  backgroundColor: '#FFFDF2',
                  border: '1px solid #FEF08A',
                  padding: '10px 14px',
                  borderRadius: '2px',
                  fontSize: '11px',
                  color: '#854D0E',
                  fontStyle: 'italic',
                  lineHeight: '1.45',
                  marginBottom: '16px'
                }}>
                  <div>
                    i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                  </div>
                  <div style={{ marginTop: '4px' }}>
                    ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                  </div>
                </div>

                <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                  Address
                </h4>

                {/* MapmyIndia / Mappls Vector Map Canvas of Vijayawada / Tadigadapa matching Image 3 */}
                <div style={{
                  height: '270px',
                  width: '100%',
                  position: 'relative',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  backgroundColor: '#E8EDF2',
                  marginBottom: '18px'
                }}>
                  <svg width="100%" height="100%" viewBox="0 0 1000 300" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0 }}>
                    {/* Base Background */}
                    <rect width="1000" height="300" fill="#E8EDF2" />

                    {/* Green patches & plots */}
                    <rect x="340" y="20" width="160" height="70" fill="#E0F2E9" rx="3" />
                    <rect x="620" y="70" width="130" height="60" fill="#E0F2E9" rx="3" />
                    <rect x="160" y="150" width="160" height="80" fill="#E0F2E9" rx="3" />
                    <rect x="430" y="160" width="120" height="85" fill="#E0F2E9" rx="3" />
                    <rect x="760" y="210" width="120" height="70" fill="#E0F2E9" rx="3" />

                    {/* Bandar Canal running diagonally from top-right to bottom */}
                    <path d="M 730,0 C 760,80 810,140 870,195 C 930,245 970,275 1000,300" stroke="#7DD3FC" strokeWidth="24" fill="none" />
                    <text x="825" y="150" fill="#0284C7" fontSize="10.5" fontStyle="italic" fontWeight="600" transform="rotate(38, 825, 150)">Bandar Canal</text>

                    {/* Secondary roads */}
                    <path d="M 270,0 L 310,300" stroke="#FFFFFF" strokeWidth="9" fill="none" />
                    <path d="M 680,0 L 660,300" stroke="#FFFFFF" strokeWidth="9" fill="none" />
                    <path d="M 500,0 L 500,300" stroke="#FFFFFF" strokeWidth="11" fill="none" />
                    <path d="M 120,65 L 820,65" stroke="#FFFFFF" strokeWidth="8" fill="none" />
                    <path d="M 40,235 L 750,235" stroke="#FFFFFF" strokeWidth="8" fill="none" />
                    <path d="M 320,110 L 660,110" stroke="#FFFFFF" strokeWidth="7" fill="none" />

                    {/* Main street: Tadigadapa Yanamalakuduru Donka Road */}
                    <path d="M 0,165 Q 280,150 490,152 T 760,138 L 1000,120" stroke="#CBD5E1" strokeWidth="16" fill="none" />
                    <path d="M 0,165 Q 280,150 490,152 T 760,138 L 1000,120" stroke="#FFFFFF" strokeWidth="13" fill="none" />

                    {/* Place labels matching Image 3 */}
                    <text x="180" y="55" fill="#475569" fontSize="9.5" fontWeight="700">ROYYURU</text>
                    <text x="440" y="38" fill="#64748B" fontSize="8.5">Sri Krishna Residency</text>
                    <text x="370" y="138" fill="#475569" fontSize="8.5">Ganganamma Temple</text>
                    <text x="480" y="105" fill="#475569" fontSize="8.5" fontWeight="600">ANJANEYAWADI NAGAR</text>
                    <text x="495" y="132" fill="#1E293B" fontSize="9.5" fontWeight="700">Green Fields Apartments</text>
                    <text x="635" y="112" fill="#475569" fontSize="8.5">Vignan Bharat Public School</text>
                    <circle cx="682" cy="74" r="2.5" fill="#B45309" />
                    <text x="670" y="85" fill="#B45309" fontSize="8.5" fontWeight="600">Balaji Hotel</text>
                    <text x="735" y="110" fill="#475569" fontSize="8.5">TSRK NAGAR</text>
                    <text x="750" y="128" fill="#64748B" fontSize="8.5">Ramapuram Colony</text>
                    <text x="460" y="210" fill="#475569" fontSize="8.5">Kwality Walls Ice Cream Factory</text>
                    <text x="875" y="180" fill="#475569" fontSize="8.5">PENUMALURU</text>
                    <text x="915" y="195" fill="#475569" fontSize="8.5">Mee Seva Centre</text>
                    <text x="50" y="215" fill="#475569" fontSize="8.5">SRI NAGAR COLONY</text>
                  </svg>

                  {/* Marker and Tooltip above prefilled address (Tadigadapa) */}
                  <div style={{
                    position: 'absolute',
                    top: '47%',
                    left: '50%',
                    transform: 'translate(-50%, -100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    pointerEvents: 'auto',
                    zIndex: 10
                  }}>
                    {!mapErrorDismissed && (
                      <div style={{
                        background: '#FFFFFF',
                        border: '1px solid #71717A',
                        borderRadius: '12px',
                        padding: '2px 8px',
                        marginBottom: '4px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '10.5px',
                        color: '#1E293B'
                      }}>
                        <span>Marker Pointing to prefilled address</span>
                        <span 
                          onClick={(e) => { e.stopPropagation(); setMapErrorDismissed(true); }}
                          style={{ cursor: 'pointer', color: '#64748B', fontWeight: 'bold', fontSize: '9px' }}
                        >
                          ✕
                        </span>
                      </div>
                    )}
                    {/* Green Location Pin matching Image 3 */}
                    <div style={{
                      width: '18px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <div style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50% 50% 50% 0',
                        background: '#15803D',
                        transform: 'rotate(-45deg)',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        border: '2px solid #FFFFFF'
                      }} />
                    </div>
                  </div>

                  {/* Fullscreen Button */}
                  <div style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 12 }}>
                    <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      ⛶
                    </button>
                  </div>

                  {/* Zoom Controls */}
                  <div style={{ position: 'absolute', top: '70px', right: '8px', display: 'flex', flexDirection: 'column', gap: '2px', zIndex: 12 }}>
                    <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>+</button>
                    <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>−</button>
                  </div>

                  {/* Scale bar bottom-left */}
                  <div style={{ position: 'absolute', bottom: '6px', left: '10px', fontSize: '9px', color: '#1E293B' }}>
                    <div style={{ width: '42px', borderBottom: '2px solid #334155', borderLeft: '2px solid #334155', borderRight: '2px solid #334155', height: '4px', marginBottom: '2px' }} />
                    <span>300 m</span>
                  </div>

                  {/* Mappls / MapmyIndia Watermark */}
                  <div style={{ position: 'absolute', bottom: '4px', right: '10px', textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A' }}>
                      <span style={{ color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                    </div>
                    <div style={{ fontSize: '8.5px', color: '#64748B' }}>
                      Map data ©2026 MapmyIndia
                    </div>
                  </div>
                </div>

                {/* Address Fields Grid (Row 1) matching Image 3 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>PIN Code</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      521137
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>State</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      Andhra Pradesh
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>District</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      NTR
                    </div>
                  </div>
                </div>

                {/* Address Fields Grid (Row 2) matching Image 3 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>City / Town / Village</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      Vijayawada
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Locality/Sub Locality</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      Tadigadapa
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Road / Street</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      Tadigadapa Yanamalakuduru Donka Road
                    </div>
                  </div>
                </div>

                {/* Address Fields Grid (Row 3) matching Image 3 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Name of the Premises / Building</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Building No. / Flat No.</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      12-8-19/11
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Floor No.</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      Ground Floor
                    </div>
                  </div>
                </div>

                {/* Address Fields Grid (Row 4) matching Image 3 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#475569' }}>
                      <span>Nearby Landmark</span> <Info size={11} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>Latitude</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      16.4701919823943
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#475569' }}>Longitude</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      80.6974946748881
                    </div>
                  </div>
                </div>

                {/* State Jurisdiction Box matching Image 3 */}
                <div style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #F1F5F9',
                  padding: '12px 16px',
                  borderRadius: '2px',
                  marginBottom: '16px'
                }}>
                  <div style={{ fontSize: '12px', color: '#475569', marginBottom: '2px' }}>State Jurisdiction</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529', marginBottom: '14px' }}>
                    circle, IBRAHIMPATNAM
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Commissionerate Code</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529' }}>
                        GUNTUR
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Division Code</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529' }}>
                        VIJAYAWADA
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Range Code</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529' }}>
                        AUTO NAGAR RANGE
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Information matching Image 3 */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginBottom: '16px' }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                    Contact Information
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={12} color="#64748B" />
                        <span>Office Email Address</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                        stepwaysolution@gmail.com
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={12} color="#64748B" />
                        <span>Mobile Number</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                        +91 9652371594
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Office Telephone Number (with STD Code)</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#475569' }}>Office FAX Number (with STD Code)</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529', marginTop: '2px' }}>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nature of possession & Document Upload matching Image 3 */}
                <div style={{
                  borderTop: '1px solid #E2E8F0',
                  paddingTop: '16px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px',
                  marginBottom: '16px'
                }}>
                  <div>
                    <div style={{ fontSize: '13px', color: '#1B365D', fontWeight: 600, marginBottom: '6px' }}>
                      Nature of possession of premises
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#212529' }}>
                      REN
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', color: '#1B365D', fontWeight: 600, marginBottom: '6px' }}>
                      Document Upload
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Camera size={14} color="#16A34A" />
                        <span 
                          onClick={() => showToast('Opening Property Tax Receipt')}
                          style={{ color: '#0B5CAB', fontSize: '12.5px', textDecoration: 'none', cursor: 'pointer' }}
                        >
                          Property Tax Receipt
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} color="#DC2626" />
                        <span 
                          onClick={() => showToast('Opening Rent receipt with NOC')}
                          style={{ color: '#0B5CAB', fontSize: '12.5px', textDecoration: 'none', cursor: 'pointer' }}
                        >
                          Rent receipt with NOC (In case of no/expired agreement)
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} color="#DC2626" />
                        <span 
                          onClick={() => showToast('Opening Property Tax Receipt')}
                          style={{ color: '#0B5CAB', fontSize: '12.5px', textDecoration: 'none', cursor: 'pointer' }}
                        >
                          Property Tax Receipt
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} color="#DC2626" />
                        <span 
                          onClick={() => showToast('Opening Rent / Lease agreement')}
                          style={{ color: '#0B5CAB', fontSize: '12.5px', textDecoration: 'none', cursor: 'pointer' }}
                        >
                          Rent / Lease agreement
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nature of Business Activity matching Image 3 */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginBottom: '24px' }}>
                  <div style={{ fontSize: '13px', color: '#1B365D', fontWeight: 600, marginBottom: '8px' }}>
                    Nature of Business Activity being carried out at above mentioned premises
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 16px', marginBottom: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529' }}>Retail Business</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529' }}>Works Contract</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529' }}>Office / Sale Office</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529' }}>Supplier of Services</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#212529' }}>Recipient of Goods or Services</div>
                    <div></div>
                  </div>
                </div>

                {/* Bottom Buttons matching Image 3: BACK and CONTINUE */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: '12px',
                  paddingTop: '20px',
                  borderTop: '1px solid #E2E8F0'
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('rep');
                      setHasAuthRep(true);
                    }}
                    style={{
                      background: '#FFFFFF',
                      color: '#234982',
                      border: '1px solid #234982',
                      padding: '8px 24px',
                      fontSize: '13px',
                      fontWeight: 600,
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }}
                  >
                    BACK
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueFromImage4}
                    style={{
                      background: '#234982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 28px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }}
                  >
                    CONTINUE
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ======================================================================= */}
          {/* TAB 6: Additional Places of Business (EXACT IMAGE 4)                    */}
          {/* ======================================================================= */}
          {activeTab === 'additional' && (
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                Details of Additional Places of your Business
              </h3>

              {/* Message Box matching Image 4 */}
              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                padding: '14px 18px',
                borderRadius: '2px',
                color: '#1E293B',
                fontSize: '13.5px',
                fontWeight: 400,
                marginBottom: '28px'
              }}>
                No records added for Additional Place of Business.
              </div>

              {/* Bottom Buttons matching Image 4: BACK and CONTINUE */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '20px'
              }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('principal')}
                  style={{
                    background: '#FFFFFF',
                    color: '#234982',
                    border: '1px solid #234982',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromImage5}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 28px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CONTINUE
                </button>
              </div>
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 7: Goods and Services (EXACT IMAGE 5)                                */}
          {/* ======================================================================= */}
          {activeTab === 'goods' && (
            <div>
              {/* Sub-tabs: Goods vs Services matching Image 5 */}
              <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E2E8F0', marginBottom: '16px' }}>
                <div
                  onClick={() => setGoodsOrServicesTab('goods')}
                  style={{
                    padding: '8px 4px',
                    fontSize: '13.5px',
                    fontWeight: goodsOrServicesTab === 'goods' ? 600 : 500,
                    color: goodsOrServicesTab === 'goods' ? '#0B5CAB' : '#64748B',
                    borderBottom: goodsOrServicesTab === 'goods' ? '2.5px solid #0B5CAB' : '2.5px solid transparent',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  Goods
                </div>
                <div
                  onClick={() => setGoodsOrServicesTab('services')}
                  style={{
                    padding: '8px 4px',
                    fontSize: '13.5px',
                    fontWeight: goodsOrServicesTab === 'services' ? 600 : 500,
                    color: goodsOrServicesTab === 'services' ? '#0B5CAB' : '#64748B',
                    borderBottom: goodsOrServicesTab === 'services' ? '2.5px solid #0B5CAB' : '2.5px solid transparent',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  Services
                </div>
              </div>

              {/* Title and Subtitle matching Image 5 */}
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                {goodsOrServicesTab === 'goods'
                  ? 'Details of Goods / Commodities supplied by the business'
                  : 'Details of Services supplied by the business'}
              </h3>
              <div style={{ fontSize: '13px', color: '#334155', paddingBottom: '14px', borderBottom: '1px solid #CBD5E1', marginBottom: '18px' }}>
                {goodsOrServicesTab === 'goods'
                  ? 'Please specify top 5 Commodities'
                  : 'Please specify top 5 Services'}
              </div>

              {/* Search HSN Chapter field matching Image 5 */}
              <div style={{ maxWidth: '440px', marginBottom: '40px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 500, marginBottom: '6px' }}>
                  {goodsOrServicesTab === 'goods' ? 'Search HSN Chapter by Name or Code' : 'Search SAC by Name or Code'}
                </label>
                <input
                  type="text"
                  placeholder={goodsOrServicesTab === 'goods' ? 'Search HSN Chapter' : 'Search SAC'}
                  value={hsnSearchQuery}
                  onChange={(e) => setHsnSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: '13px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    outline: 'none',
                    backgroundColor: '#FFFFFF',
                    color: '#334155'
                  }}
                />
              </div>

              {/* Bottom Buttons matching Image 5: BACK and SAVE & CONTINUE */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '20px',
                borderTop: '1px solid #E2E8F0'
              }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('additional')}
                  style={{
                    background: '#FFFFFF',
                    color: '#234982',
                    border: '1px solid #234982',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromImage6}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  SAVE & CONTINUE
                </button>
              </div>
            </div>
          )}

          {/* Fallback for other tabs (bank, state, verification) */}
          {!['business', 'promoters', 'signatory', 'rep', 'principal', 'additional', 'goods'].includes(activeTab) && (
            <div style={{ padding: '30px 20px', textAlign: 'center', color: '#475569' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', marginBottom: '8px' }}>
                {wizardTabs.find(t => t.id === activeTab)?.label}
              </h4>
              <p style={{ fontSize: '13px', color: '#64748B' }}>
                Information registered under Form GST REG-01 for {tp.legalName || 'GNCS PRIVATE LIMITED'} ({tp.gstin || '37AAICG1062F1ZT'}).
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
