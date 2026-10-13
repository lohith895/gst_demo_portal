import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Store, 
  CheckCircle2, 
  Check, 
  Globe, 
  Pencil, 
  X, 
  Calendar,
  FileText,
  Info,
  Trash2,
  ShieldCheck,
  KeyRound,
  Download,
  ExternalLink,
  Lock,
  ChevronDown,
  RefreshCw,
  Search
} from 'lucide-react';
import { api } from '../../services/api';

export default function AmendmentCoreModule({ currentTaxpayer, taxpayers = [], onNavigate }) {
  // Determine active taxpayer from props or defaults
  const activeGstin = currentTaxpayer?.gstin || '36CBLPB4378Q1ZY';

  // Live Taxpayer state fetched directly from MongoDB database
  const [taxpayerData, setTaxpayerData] = useState(
    currentTaxpayer || taxpayers.find(t => t.gstin === activeGstin) || {
      gstin: '36CBLPB4378Q1ZY',
      pan: 'CBLPB4378Q',
      legalName: 'BHUKYA NAVEEN KUMAR',
      tradeName: 'NP ENGINEERING WORKS',
      constitution: 'Proprietorship',
      taxpayerType: 'Regular',
      regDate: '2019-12-04',
      stateName: 'Telangana',
      district: 'Khammam',
      panCreationDate: '11/12/2014'
    }
  );

  // Active step in the wizard:
  // 'business' (Image 1) -> 'promoters' (Image 2) -> 'principal' (Image 3) -> 'additional' (Image 4) -> 'verification' (Image 5)
  const [activeTab, setActiveTab] = useState('business');

  // Business core fields editable state
  const [businessData, setBusinessData] = useState({
    legalName: taxpayerData?.legalName || 'BHUKYA NAVEEN KUMAR',
    tradeName: taxpayerData?.tradeName || 'NP ENGINEERING WORKS',
    district: taxpayerData?.district || 'Khammam',
    constitution: taxpayerData?.constitution || 'Proprietorship',
    additionalTradeNames: []
  });

  // Track which field in Tab 1 is currently in edit mode:
  // null | 'legalName' | 'tradeName' | 'district' | 'constitution' | 'additionalTradeName'
  const [editingField, setEditingField] = useState(null);

  // Temporary edit states
  const [tempLegalName, setTempLegalName] = useState('');
  const [tempTradeName, setTempTradeName] = useState('');
  const [tempDistrict, setTempDistrict] = useState('Khammam');
  const [tempConstitution, setTempConstitution] = useState('Proprietorship');
  const [tempAdditionalTradeName, setTempAdditionalTradeName] = useState('');
  const [addedTradeNamesList, setAddedTradeNamesList] = useState([]);
  const [amendmentDate, setAmendmentDate] = useState('08/10/2026');
  const [amendmentReasons, setAmendmentReasons] = useState('');
  const [uploadedTradeDoc, setUploadedTradeDoc] = useState(null);

  // Image 3: Have Additional Place of Business toggle
  const [haveAdditionalPlaces, setHaveAdditionalPlaces] = useState(false);

  // Image 5: Verification state
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [selectedSignatory, setSelectedSignatory] = useState('');
  const [signatoryDesignation, setSignatoryDesignation] = useState('');
  const [verificationPlace, setVerificationPlace] = useState('');
  const verificationDate = '08/10/2026';

  // Submission & Modals
  const [showEvcModal, setShowEvcModal] = useState(false);
  const [evcOtp, setEvcOtp] = useState('123456');
  const [evcCountdown, setEvcCountdown] = useState(60);

  const [showDscModal, setShowDscModal] = useState(false);
  const [dscPin, setDscPin] = useState('123456');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  // Details viewing modals and full-page modes
  const [viewingPromoter, setViewingPromoter] = useState(null);
  const [viewingDocument, setViewingDocument] = useState(null);
  const [isViewingStakeholder, setIsViewingStakeholder] = useState(false);
  const [viewingStakeholderData, setViewingStakeholderData] = useState(null);

  // Principal place edit form state (Image 4)
  const [isEditingPrincipalPlace, setIsEditingPrincipalPlace] = useState(false);
  const [principalEditForm, setPrincipalEditForm] = useState({
    pincode: '507182',
    state: 'Telangana',
    district: 'Khammam',
    cityTownVillage: 'KAMEPALLY MANADAL/KHAMMAM',
    locality: '',
    roadStreet: 'GOVINDRLA',
    premisesBuildingName: '',
    buildingFlatNo: '4-76/A',
    floorNo: '',
    nearbyLandmark: '',
    latitude: '',
    longitude: '',
    stateJurisdiction: 'circle',
    wardCircleChargeUnit: 'KHAMMAM-I',
    commissionerateCode: 'RANGAREDDY',
    divisionCode: 'KHAMMAM',
    rangeCode: 'KHAMMAM RURAL',
    officeEmail: 'npengineeringworks22@gmail.com',
    officePhoneStd: '',
    officePhone: '',
    mobileNumber: '9573453273',
    officeFaxStd: '',
    officeFax: '',
    natureOfPossession: 'Rented',
    activities: ['Works Contract', 'Supplier of Services', 'Recipient of Goods or Services'],
    reasons: '',
    amendmentDate: '08/10/2026'
  });

  // Toast notification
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
          setBusinessData({
            legalName: tp.legalName || 'BHUKYA NAVEEN KUMAR',
            tradeName: tp.tradeName || 'NP ENGINEERING WORKS',
            district: tp.district || 'Khammam',
            constitution: tp.constitution || 'Proprietorship',
            additionalTradeNames: []
          });
          const pob = tp.placesOfBusiness?.[0];
          if (pob?.hasAdditionalPlaces !== undefined) {
            setHaveAdditionalPlaces(Boolean(pob.hasAdditionalPlaces));
          }
        }
      })
      .catch(err => {
        console.warn('Could not fetch fresh taxpayer from DB:', err);
      });
    return () => { isMounted = false; };
  }, [activeGstin]);

  // EVC OTP Timer countdown
  useEffect(() => {
    let timer;
    if (showEvcModal && evcCountdown > 0) {
      timer = setInterval(() => {
        setEvcCountdown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showEvcModal, evcCountdown]);

  // Handle signatory selection to populate designation from DB
  const handleSignatoryChange = (signatoryName) => {
    setSelectedSignatory(signatoryName);
    if (!signatoryName) {
      setSignatoryDesignation('');
      return;
    }
    const signatories = taxpayerData?.authorizedSignatories || [];
    const matched = signatories.find(s => s.name === signatoryName);
    if (matched) {
      setSignatoryDesignation(matched.designation || 'Proprietor');
      return;
    }
    const promoters = taxpayerData?.promoters || [];
    const matchedPromoter = promoters.find(p => p.name === signatoryName);
    if (matchedPromoter) {
      setSignatoryDesignation(matchedPromoter.designation || 'Proprietor');
      return;
    }
    setSignatoryDesignation('Proprietor');
  };

  // Start edit for core business field in Tab 1
  const handleStartEdit = (fieldKey) => {
    setEditingField(fieldKey);
    setAmendmentDate('08/10/2026');
    setAmendmentReasons('');
    
    if (fieldKey === 'legalName') {
      setTempLegalName(businessData.legalName);
    } else if (fieldKey === 'tradeName') {
      setTempTradeName(businessData.tradeName);
      setUploadedTradeDoc(null);
    } else if (fieldKey === 'district') {
      setTempDistrict(businessData.district);
    } else if (fieldKey === 'constitution') {
      setTempConstitution(businessData.constitution);
    } else if (fieldKey === 'additionalTradeName') {
      setTempAdditionalTradeName('');
      setAddedTradeNamesList(businessData.additionalTradeNames || []);
    }
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setAmendmentReasons('');
  };

  const handleSaveField = async (fieldKey) => {
    let updatedPayload = {};

    if (fieldKey === 'legalName') {
      if (!tempLegalName.trim()) {
        alert('Legal Name of the Business is mandatory.');
        return;
      }
      updatedPayload = { legalName: tempLegalName.trim() };
      setBusinessData(prev => ({ ...prev, legalName: tempLegalName.trim() }));
    } else if (fieldKey === 'tradeName') {
      if (!tempTradeName.trim()) {
        alert('Trade Name is mandatory.');
        return;
      }
      updatedPayload = { tradeName: tempTradeName.trim() };
      setBusinessData(prev => ({ ...prev, tradeName: tempTradeName.trim() }));
    } else if (fieldKey === 'district') {
      if (!tempDistrict) {
        alert('District is mandatory.');
        return;
      }
      updatedPayload = { district: tempDistrict };
      setBusinessData(prev => ({ ...prev, district: tempDistrict }));
    } else if (fieldKey === 'constitution') {
      if (!tempConstitution) {
        alert('Constitution of Business is mandatory.');
        return;
      }
      updatedPayload = { constitution: tempConstitution };
      setBusinessData(prev => ({ ...prev, constitution: tempConstitution }));
    } else if (fieldKey === 'additionalTradeName') {
      setBusinessData(prev => ({ ...prev, additionalTradeNames: addedTradeNamesList }));
    }

    try {
      if (taxpayerData?.gstin && Object.keys(updatedPayload).length > 0) {
        await api.amendCoreFields(taxpayerData.gstin, updatedPayload);
        setTaxpayerData(prev => ({ ...prev, ...updatedPayload }));
      }
    } catch (e) {
      console.warn('Error saving amendment to DB:', e);
    }

    setEditingField(null);
    showToast('Amendment saved to database successfully!');
  };

  // EVC submission to database
  const handleSubmitWithEvc = async () => {
    if (!evcOtp.trim()) {
      alert('Please enter 6-digit OTP');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        gstin: taxpayerData?.gstin || '36CBLPB4378Q1ZY',
        legalName: businessData.legalName,
        tradeName: businessData.tradeName,
        district: businessData.district,
        constitution: businessData.constitution,
        signatoryName: selectedSignatory,
        place: verificationPlace,
        submissionMode: 'EVC',
        evcOtp: evcOtp.trim()
      };
      const result = await api.submitCoreAmendment(payload);
      setSubmissionResult({
        ...result,
        submissionMode: 'EVC',
        signatoryName: selectedSignatory,
        place: verificationPlace
      });
      setShowEvcModal(false);
      showToast('Form GST REG-14 submitted successfully with EVC!');
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to submit application to database. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // DSC submission to database
  const handleSubmitWithDsc = async () => {
    if (!dscPin.trim()) {
      alert('Please enter USB Token PIN');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        gstin: taxpayerData?.gstin || '36CBLPB4378Q1ZY',
        legalName: businessData.legalName,
        tradeName: businessData.tradeName,
        district: businessData.district,
        constitution: businessData.constitution,
        signatoryName: selectedSignatory,
        place: verificationPlace,
        submissionMode: 'DSC',
        dscCertificate: 'eMudhra Class 3 Individual'
      };
      const result = await api.submitCoreAmendment(payload);
      setSubmissionResult({
        ...result,
        submissionMode: 'DSC',
        signatoryName: selectedSignatory,
        place: verificationPlace
      });
      setShowDscModal(false);
      showToast('Form GST REG-14 submitted successfully with DSC!');
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to submit application to database. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resolved dynamic data from database
  const tp = taxpayerData || {};
  const resolvedPanDate = tp.panCreationDate || '11/12/2014';
  const pob = (tp.placesOfBusiness && tp.placesOfBusiness.length > 0) ? tp.placesOfBusiness[0] : {
    pincode: '507182',
    state: 'Telangana',
    district: 'Khammam',
    cityTownVillage: 'KAMEPALLY MANADAL/KHAMMAM',
    roadStreet: 'GOVINDRLA',
    buildingFlatNo: '4-76/A',
    stateJurisdiction: 'circle',
    wardCircleChargeUnit: 'KHAMMAM-I',
    commissionerateCode: 'RANGAREDDY',
    divisionCode: 'KHAMMAM',
    rangeCode: 'KHAMMAM RURAL',
    officeEmail: 'npengineeringworks22@gmail.com',
    mobileNumber: '9573453273',
    natureOfPossession: 'Rented',
    natureOfBusiness: 'Works Contract , Supplier of Services , Recipient of Goods or Services',
    uploadedDocuments: ['Electricity Bill', 'Rent receipt with NOC (In case of no/expired agreement)']
  };

  // Promoters from database
  const promotersList = (tp.promoters && tp.promoters.length > 0) ? tp.promoters : [
    {
      name: tp.legalName || 'BHUKYA NAVEEN KUMAR',
      designation: 'PROPRIETOR',
      pan: tp.pan || 'CBLPB4378Q',
      mobile: tp.mobile || '9573453273',
      email: tp.email || 'npengineeringworks22@gmail.com',
      residentialAddress: 'H.No 4-76/A, Govindrla, Kamepally Mandal, Khammam, Telangana - 507182'
    }
  ];

  // Authorized signatories list from database
  const authorizedSignatoriesList = (tp.authorizedSignatories && tp.authorizedSignatories.length > 0)
    ? tp.authorizedSignatories
    : [
        {
          name: tp.legalName || 'BHUKYA NAVEEN KUMAR',
          designation: 'Proprietor',
          mobile: tp.mobile || '9573453273',
          email: tp.email || 'npengineeringworks22@gmail.com'
        }
      ];

  // Validation: Image 5 submit buttons are enabled ONLY when all 3 fields are provided
  const isVerificationComplete = declarationChecked && selectedSignatory && verificationPlace.trim().length > 0;

  // Custom User/Person SVG Icon for Tab 2
  const PromoterTabIcon = ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );

  // Custom Place of Business Pin Icon for Tab 3
  const PrincipalTabIcon = ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
      <circle cx="12" cy="10" r="3" />
      <circle cx="12" cy="10" r="1" />
    </svg>
  );

  // Custom Additional Place Icon for Tab 4
  const AdditionalTabIcon = ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M12 11v4" />
      <path d="M10 13h4" />
    </svg>
  );

  // Custom Verification Icon for Tab 5
  const VerificationTabIcon = ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );

  // 5 Tabs definition matching Image 2, 3, 4, 5
  const wizardTabsConfig = [
    { id: 'business', label: 'Business Details', Icon: Briefcase },
    { id: 'promoters', label: 'Promoter / Partners', Icon: PromoterTabIcon },
    { id: 'principal', label: 'Principal Place of Business', Icon: PrincipalTabIcon },
    { id: 'additional', label: 'Additional Places of Business', Icon: AdditionalTabIcon },
    { id: 'verification', label: 'Verification', Icon: VerificationTabIcon },
  ];

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '85vh', paddingBottom: '50px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#059669',
          color: '#FFF',
          padding: '12px 20px',
          borderRadius: '3px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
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

      {/* Main Page Container */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px 0 20px' }}>
        
        {/* ========================================================================= */}
        {/* TOP BREADCRUMBS BAR matching Images 2, 3, 4 */}
        {/* ========================================================================= */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ fontSize: '13px', color: '#334155' }}>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            >
              Dashboard
            </span>
            <span style={{ margin: '0 7px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            >
              Services
            </span>
            <span style={{ margin: '0 7px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            >
              Registration
            </span>
            <span style={{ margin: '0 7px', color: '#94A3B8' }}>›</span>
            <span style={{ color: '#334155', fontWeight: 500 }}>
              Amendment of Registration Core fields
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#334155' }}>
            <Globe size={15} color="#334155" />
            <span style={{ fontWeight: 500 }}>English</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* YELLOW HEADER BANNER matching Images 2, 3, 4, 5 */}
        {/* Shown on Image 2, 3, 4, 5 (and can be shown on Image 1 top as well) */}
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
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>Amendment (Core Fields)</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Due Date to Complete</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>23/10/2026</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Last Modified</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>08/10/2026</div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>GSTIN</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{tp.gstin || '36CBLPB4378Q1ZY'}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Full Name of Taxpayer</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{businessData.legalName || tp.legalName}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#212529', marginBottom: '4px' }}>Type of Registration</div>
            <div style={{ fontSize: '16px', fontWeight: 500, color: '#212529' }}>{tp.taxpayerType || 'Regular'}</div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5-STEP TAB STRIP matching Images 2, 3, 4, 5 */}
        {/* Left aligned, fixed width ~490px matching exact screenshot */}
        {/* ========================================================================= */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          width: '100%',
          maxWidth: '490px',
          border: '1px solid #CBD5E1',
          borderTop: 'none',
          backgroundColor: '#FFFFFF',
          marginBottom: '0px'
        }}>
          {wizardTabsConfig.map((tab, idx) => {
            const isCurrent = activeTab === tab.id;
            const IconComp = tab.Icon;

            // Visual rules from screenshots:
            // Tab 1, 2, 3 have checkmarks.
            // When Tab 1 is active: Tab 1 is white with black checkmark, Tab 2 & 3 are navy with white checkmark.
            // When Tab 2 is active (Image 2): Tab 1 is navy with white checkmark, Tab 2 is white with black checkmark, Tab 3 is navy with white checkmark. Tab 4 & 5 are white without checkmark.
            // When Tab 3 is active (Image 3): Tab 1 & 2 are navy with white checkmark, Tab 3 is white with black checkmark. Tab 4 & 5 are white without checkmark.
            // When Tab 4 is active (Image 4): Tab 1, 2, 3 are navy with white checkmark. Tab 4 is white without checkmark. Tab 5 is white without checkmark.
            // When Tab 5 is active (Image 5): Tab 1, 2, 3 are navy with white checkmark. Tab 4 is white without checkmark. Tab 5 is white without checkmark.
            let bg = '#FFFFFF';
            let fg = '#475569';
            let showCheckmark = false;
            let checkmarkColor = '#000000';

            const tabOrder = ['business', 'promoters', 'principal', 'additional', 'verification'];
            const curIndex = tabOrder.indexOf(activeTab);

            if (isCurrent) {
              bg = '#FFFFFF';
              fg = '#234982';
              if (idx <= 2) {
                showCheckmark = true;
                checkmarkColor = '#000000';
              }
            } else if (idx <= 2) {
              bg = '#234982';
              fg = '#FFFFFF';
              showCheckmark = true;
              checkmarkColor = '#FFFFFF';
            } else {
              bg = '#FFFFFF';
              fg = '#64748B';
              showCheckmark = false;
            }

            const borderRight = idx === wizardTabsConfig.length - 1 ? 'none' : '1px solid #CBD5E1';

            return (
              <div
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: bg,
                  color: fg,
                  borderRight,
                  height: '74px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px 4px',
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
                <div style={{ marginBottom: '4px' }}>
                  <IconComp color={fg} />
                </div>
                <span style={{ fontSize: '11px', lineHeight: '1.2', fontWeight: isCurrent ? 600 : 500, maxWidth: '85px' }}>
                  {tab.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* SUBMISSION CONFIRMATION BANNER (If Application was submitted) */}
        {/* ========================================================================= */}
        {submissionResult && (
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #86EFAC',
            borderRadius: '2px',
            padding: '28px 32px',
            marginTop: '16px',
            marginBottom: '16px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={24} color="#15803D" strokeWidth={3} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#15803D', margin: 0 }}>
                  Application Submitted Successfully!
                </h2>
                <div style={{ fontSize: '13px', color: '#475569', marginTop: '3px' }}>
                  Form GST REG-14 for Amendment of Registration (Core Fields) has been registered in the database.
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #CBD5E1',
              padding: '16px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '14px',
              marginBottom: '20px'
            }}>
              <div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Application Reference Number (ARN)</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#234982', marginTop: '2px' }}>
                  {submissionResult.arn || 'AA3610260098412'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Service Request Number (SRN)</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  {submissionResult.srn || 'SRN361026152512'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Form Name</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  Form GST REG-14
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Status</div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#D97706', marginTop: '2px' }}>
                  {submissionResult.status || 'Pending for Processing'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Mode</div>
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                  Submitted via {submissionResult.submissionMode || 'EVC'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => showToast('Downloading statutory acknowledgment receipt (PDF)...')}
                style={{
                  background: '#234982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 18px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={14} />
                DOWNLOAD ACKNOWLEDGMENT (PDF)
              </button>

              <button
                type="button"
                onClick={() => onNavigate && onNavigate('track-application')}
                style={{
                  background: '#FFFFFF',
                  color: '#234982',
                  border: '1px solid #234982',
                  padding: '8px 18px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                TRACK APPLICATION STATUS
              </button>

              <button
                type="button"
                onClick={() => {
                  setSubmissionResult(null);
                  if (onNavigate) onNavigate('dashboard');
                }}
                style={{
                  background: '#F1F5F9',
                  color: '#1E293B',
                  border: '1px solid #CBD5E1',
                  padding: '8px 18px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                GO TO DASHBOARD
              </button>
            </div>
          </div>
        )}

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
          {/* TAB 1: Business Details (EXACT IMAGE 1) */}
          {/* ======================================================================= */}
          {activeTab === 'business' && (
            <div>
              {/* If user is editing a field inline */}
              {editingField === 'district' && (
                <div style={{ marginBottom: '24px', padding: '16px', border: '1px solid #CBD5E1', background: '#F8FAFC' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', marginBottom: '12px' }}>Edit District</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                        District <span style={{ color: '#EF4444' }}>•</span>
                      </label>
                      <select
                        value={tempDistrict}
                        onChange={(e) => setTempDistrict(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px', border: '1px solid #CBD5E1', background: '#FFF' }}
                      >
                        {['Khammam', 'Hyderabad', 'Rangareddy', 'Warangal', 'Medchal-Malkajgiri', 'Karimnagar'].map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                        Date of Amendment <span style={{ color: '#EF4444' }}>•</span>
                      </label>
                      <input
                        type="text"
                        value={amendmentDate}
                        onChange={(e) => setAmendmentDate(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px', border: '1px solid #CBD5E1' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button type="button" onClick={handleCancelEdit} style={{ background: '#FFF', color: '#234982', border: '1px solid #234982', padding: '6px 18px', fontSize: '13px', cursor: 'pointer' }}>CANCEL</button>
                    <button type="button" onClick={() => handleSaveField('district')} style={{ background: '#234982', color: '#FFF', border: 'none', padding: '6px 22px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>SAVE</button>
                  </div>
                </div>
              )}

              {editingField === 'constitution' && (
                <div style={{ marginBottom: '24px', padding: '16px', border: '1px solid #CBD5E1', background: '#F8FAFC' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', marginBottom: '12px' }}>Edit Constitution of Business</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                        Constitution of Business <span style={{ color: '#EF4444' }}>•</span>
                      </label>
                      <select
                        value={tempConstitution}
                        onChange={(e) => setTempConstitution(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px', border: '1px solid #CBD5E1', background: '#FFF' }}
                      >
                        {['Proprietorship', 'Partnership', 'Private Limited Company', 'Public Limited Company', 'LLP'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                        Date of Amendment <span style={{ color: '#EF4444' }}>•</span>
                      </label>
                      <input
                        type="text"
                        value={amendmentDate}
                        onChange={(e) => setAmendmentDate(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px', border: '1px solid #CBD5E1' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button type="button" onClick={handleCancelEdit} style={{ background: '#FFF', color: '#234982', border: '1px solid #234982', padding: '6px 18px', fontSize: '13px', cursor: 'pointer' }}>CANCEL</button>
                    <button type="button" onClick={() => handleSaveField('constitution')} style={{ background: '#234982', color: '#FFF', border: 'none', padding: '6px 22px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>SAVE</button>
                  </div>
                </div>
              )}

              {/* EXACT IMAGE 1 VIEW: 3 Strips with Name of State, District, Constitution, Additional Trade Name */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                
                {/* Strip 1: Light grey background (#F8FAFC) */}
                <div style={{
                  backgroundColor: '#F8FAFC',
                  padding: '16px 20px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px'
                }}>
                  <div>
                    <div style={{ fontSize: '14px', color: '#212529', marginBottom: '6px' }}>
                      Name of the State
                    </div>
                    <div style={{ fontSize: '15px', color: '#212529' }}>
                      {tp.stateName || 'Telangana'}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '14px', color: '#212529', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>District</span>
                      <Pencil 
                        size={13} 
                        color="#000" 
                        style={{ cursor: 'pointer' }} 
                        onClick={() => handleStartEdit('district')} 
                      />
                    </div>
                    <div style={{ fontSize: '15px', color: '#212529' }}>
                      {businessData.district}
                    </div>
                  </div>
                </div>

                {/* Strip 2: White background (#FFFFFF) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  padding: '16px 20px'
                }}>
                  <div style={{ fontSize: '14px', color: '#212529', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Constitution of Business (Select Appropriate)</span>
                    <Pencil 
                      size={13} 
                      color="#000" 
                      style={{ cursor: 'pointer' }} 
                      onClick={() => handleStartEdit('constitution')} 
                    />
                  </div>
                  <div style={{ fontSize: '15px', color: '#212529' }}>
                    {businessData.constitution}
                  </div>
                </div>

                {/* Strip 3: Light grey background (#F8FAFC) */}
                <div style={{
                  backgroundColor: '#F8FAFC',
                  padding: '16px 20px',
                  minHeight: '68px'
                }}>
                  <div style={{ fontSize: '14px', color: '#212529', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Additional Trade Name</span>
                    <Pencil 
                      size={13} 
                      color="#000" 
                      style={{ cursor: 'pointer' }} 
                      onClick={() => handleStartEdit('additionalTradeName')} 
                    />
                  </div>
                </div>

              </div>

              {/* Action Buttons matching Image 1: BACK and SAVE & CONTINUE */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                marginTop: '40px',
                paddingTop: '20px'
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
                  onClick={() => {
                    showToast('Saved business details. Navigating to Image 2...');
                    setActiveTab('promoters');
                  }}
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
          {/* TAB 2: Promoter / Partners (IMAGE 1 & IMAGE 2) */}
          {/* ======================================================================= */}
          {activeTab === 'promoters' && (
            <div>
              {/* IF VIEWING STAKEHOLDER DETAILS (EXACT IMAGE 2) */}
              {isViewingStakeholder ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: 0 }}>
                      Details of Stakeholders
                    </h3>
                    <div style={{ fontSize: '12px', color: '#EF4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                      <span style={{ color: '#212529' }}>indicates mandatory fields</span>
                    </div>
                  </div>

                  {/* SECTION 1: Personal Information */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 12px 0' }}>
                      Personal Information
                    </h4>

                    {/* Name of Person */}
                    <div style={{ fontSize: '12px', color: '#212529', marginBottom: '6px', fontWeight: 500 }}>
                      Name of Person
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>First Name <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.legalName?.split(' ')?.[0] || 'BHUKYA'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Middle Name</div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.legalName?.split(' ')?.[1] || 'NAVEEN'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Last Name</div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.legalName?.split(' ')?.[2] || 'KUMAR'}</div>
                      </div>
                    </div>

                    {/* Name of Father */}
                    <div style={{ fontSize: '12px', color: '#212529', marginBottom: '6px', fontWeight: 500 }}>
                      Name of Father
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>First Name <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>LALU</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Middle Name</div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Last Name</div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>BHUKYA</div>
                      </div>
                    </div>

                    {/* DOB, Mobile, Email */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Date of Birth <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>20/06/1994</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Mobile Number <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.mobile || '9573453273'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Email Address <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.email || 'npengineeringworks22@gmail.com'}</div>
                      </div>
                    </div>

                    {/* Gender, Telephone */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Gender <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>Male</div>
                      </div>
                      <div style={{ gridColumn: 'span 2' }}>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Telephone Number (with STD Code)</div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                    </div>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#CBD5E1', margin: '20px 0' }} />

                  {/* SECTION 2: Identity Information */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 12px 0' }}>
                      Identity Information
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Designation / Status <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>PROPRIETOR</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Director Identification Number</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Are you a citizen of India?</div>
                        <div style={{
                          position: 'relative',
                          width: '54px',
                          height: '24px',
                          backgroundColor: '#16A34A',
                          borderRadius: '12px',
                          padding: '2px',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}>
                          <div style={{
                            width: '20px',
                            height: '20px',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '50%',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                            transform: 'translateX(30px)'
                          }} />
                          <span style={{
                            position: 'absolute',
                            left: '8px',
                            fontSize: '10px',
                            fontWeight: 700,
                            color: '#FFF'
                          }}>
                            Yes
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Permanent Account Number (PAN) <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{taxpayerData.pan || 'CBLPB4378Q'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Date of Creation of PAN</div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 700 }}>{taxpayerData.panCreationDate || '11/12/2014'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Passport Number (In case of Foreigner)</div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                      <div></div>
                      <div></div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                          <span>Aadhaar Number</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <input
                          type="text"
                          disabled
                          value="XXXXXXXXXXXX"
                          style={{
                            width: '100%',
                            padding: '6px 10px',
                            fontSize: '13px',
                            backgroundColor: '#E2E8F0',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            color: '#475569',
                            cursor: 'not-allowed'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#CBD5E1', margin: '20px 0' }} />

                  {/* SECTION 3: Residential Address */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                      Residential Address
                    </h4>

                    {/* Yellow Validation Notice */}
                    <div style={{
                      backgroundColor: '#FEF9C3',
                      border: '1px solid #FDE047',
                      borderRadius: '2px',
                      padding: '10px 14px',
                      fontSize: '11px',
                      color: '#854D0E',
                      fontStyle: 'italic',
                      lineHeight: '1.45',
                      marginBottom: '14px'
                    }}>
                      <div style={{ marginBottom: '3px' }}>
                        i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                      </div>
                      <div>
                        ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                      </div>
                    </div>

                    {/* Mappls Vector Map matching Image 2 */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      height: '240px',
                      backgroundColor: '#DCEAF7',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      marginBottom: '16px'
                    }}>
                      {/* SVG Continental Map */}
                      <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                        <rect width="100%" height="100%" fill="#DCEAF7" />
                        <path d="M 0 0 L 1000 0 L 1000 240 L 750 240 L 620 180 L 520 140 L 460 170 L 410 130 L 320 160 L 250 140 L 180 180 L 120 140 L 60 180 L 0 160 Z" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" />
                        <path d="M 450 120 Q 520 170 510 240 L 400 240 Q 420 180 450 120 Z" fill="#D1E7DD" stroke="#A3CFBB" strokeWidth="1" />
                        <text x="60" y="40" fill="#64748B" fontSize="9" fontWeight="bold">Black Sea</text>
                        <text x="80" y="80" fill="#64748B" fontSize="9">CYPRUS</text>
                        <text x="90" y="110" fill="#64748B" fontSize="8">ISRAEL</text>
                        <text x="50" y="150" fill="#0284C7" fontSize="9" fontWeight="bold">Red Sea</text>
                        <text x="240" y="45" fill="#64748B" fontSize="9">UZBEKISTAN</text>
                        <text x="230" y="70" fill="#64748B" fontSize="9">TURKMENISTAN</text>
                        <text x="260" y="90" fill="#475569" fontSize="8.5">Ashgabat</text>
                        <text x="220" y="120" fill="#475569" fontSize="8.5">Tehran</text>
                        <text x="260" y="130" fill="#64748B" fontSize="9" fontWeight="bold">IRAN</text>
                        <text x="350" y="90" fill="#64748B" fontSize="9">AFGHANISTAN</text>
                        <text x="360" y="105" fill="#475569" fontSize="8.5">Kabul</text>
                        <text x="385" y="125" fill="#475569" fontSize="8.5">Islamabad</text>
                        <text x="380" y="150" fill="#64748B" fontSize="9" fontWeight="bold">PAKISTAN</text>
                        <text x="470" y="130" fill="#0F172A" fontSize="9" fontWeight="bold">New Delhi</text>
                        <text x="480" y="160" fill="#15803D" fontSize="13" fontWeight="bold" letterSpacing="3px">INDIA</text>
                        <text x="420" y="50" fill="#475569" fontSize="8.5">Bishkek</text>
                        <text x="430" y="65" fill="#64748B" fontSize="9">KYRGYZSTAN</text>
                        <text x="400" y="80" fill="#64748B" fontSize="8.5">TAJIKISTAN</text>
                        <text x="680" y="80" fill="#64748B" fontSize="11" fontWeight="bold" letterSpacing="2px">CHINA</text>
                        <text x="560" y="135" fill="#64748B" fontSize="8.5">NEPAL</text>
                        <text x="600" y="135" fill="#64748B" fontSize="8">BHUTAN</text>
                        <text x="630" y="170" fill="#64748B" fontSize="8.5">MYANMAR</text>
                        <text x="580" y="165" fill="#64748B" fontSize="8">BANGLADESH</text>
                        <text x="575" y="178" fill="#475569" fontSize="8">Kolkata</text>
                        <text x="730" y="165" fill="#475569" fontSize="8">Kunming</text>
                        <text x="890" y="180" fill="#64748B" fontSize="8.5">TAIWAN</text>
                      </svg>

                      {/* Location Pin with Speech Bubble Tooltip */}
                      <div style={{
                        position: 'absolute',
                        top: '54%',
                        left: '48%',
                        transform: 'translate(-50%, -100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: '3px',
                          padding: '3px 8px',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                          fontSize: '10px',
                          color: '#334155',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          marginBottom: '4px',
                          whiteSpace: 'nowrap'
                        }}>
                          <span>Map Data Not<br/>available</span>
                          <span style={{ cursor: 'pointer', color: '#64748B', fontWeight: 'bold' }}>✕</span>
                        </div>
                        <div style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50% 50% 50% 0',
                          backgroundColor: '#15803D',
                          transform: 'rotate(-45deg)',
                          border: '2px solid #FFFFFF',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                        }} />
                      </div>

                      {/* Controls */}
                      <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '12px' }}>⛶</button>
                      </div>
                      <div style={{ position: 'absolute', top: '70px', right: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+</button>
                        <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>−</button>
                      </div>

                      {/* Scale & Watermark */}
                      <div style={{ position: 'absolute', bottom: '8px', left: '10px', background: 'rgba(255,255,255,0.9)', padding: '1px 5px', fontSize: '9.5px', color: '#334155', border: '1px solid #CBD5E1' }}>
                        |-- 500 km --|
                      </div>
                      <div style={{ position: 'absolute', bottom: '6px', right: '10px', textAlign: 'right' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#0F172A' }}>
                          <span style={{ color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                        </div>
                        <div style={{ fontSize: '8px', color: '#64748B' }}>
                          Map data ©2026 MapmyIndia
                        </div>
                      </div>
                    </div>

                    {/* Address fields 3-col grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '2px' }}>Country <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>India</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>PIN Code</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.pincode || '507182'}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>State</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.state || tp.stateName || 'Telangana'}</div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>District</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.district || 'Khammam'}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>City / Town / Village</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.cityTownVillage || 'KAMEPALLY MANDAL/KHAMMAM'}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Locality/Sub Locality</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Road / Street</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.roadStreet || 'GOVINDRLA'}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Name of the Premises / Building</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Building No. / Flat No.</span> <span style={{ color: '#EF4444' }}>*</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529', fontWeight: 500 }}>{pob.buildingFlatNo || '4-76/A'}</div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '20px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Floor No.</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '2px' }}>
                          <span>Nearby Landmark</span>
                          <Info size={11} color="#64748B" />
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#212529' }}></div>
                      </div>
                      <div></div>
                    </div>

                    {/* Centered Reset Address Button */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                      <button
                        type="button"
                        onClick={() => showToast('Residential Address reset to registered premises.')}
                        style={{
                          backgroundColor: '#BAC7D5',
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

                  <div style={{ height: '1px', backgroundColor: '#CBD5E1', margin: '20px 0' }} />

                  {/* SECTION 4: Document Upload matching Image 2 */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 12px 0' }}>
                      Document Upload
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <FileText size={17} color="#2563EB" />
                        <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline' }}>
                          Photo
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled
                        style={{
                          backgroundColor: '#FCE4E4',
                          color: '#EF4444',
                          border: 'none',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          borderRadius: '2px',
                          opacity: 0.8,
                          cursor: 'not-allowed',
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

                  <div style={{ height: '1px', backgroundColor: '#CBD5E1', margin: '20px 0' }} />

                  {/* SECTION 5: Other Information matching Image 2 */}
                  <div style={{ marginBottom: '32px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                      Other Information
                    </h4>
                    <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '6px' }}>
                      Also Authorized Signatory
                    </div>
                    <div style={{
                      position: 'relative',
                      width: '54px',
                      height: '24px',
                      backgroundColor: '#16A34A',
                      borderRadius: '12px',
                      padding: '2px',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '50%',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        transform: 'translateX(30px)'
                      }} />
                      <span style={{
                        position: 'absolute',
                        left: '8px',
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#FFF'
                      }}>
                        Yes
                      </span>
                    </div>
                  </div>

                  {/* Bottom Cancel Button matching Image 2 */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setIsViewingStakeholder(false)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#212529',
                        border: '1px solid #475569',
                        padding: '8px 26px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              ) : (
                /* STAKEHOLDERS TABLE (IMAGE 1) */
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                    Details of Stakeholders
                  </h3>

                  <div style={{ overflowX: 'auto', marginBottom: '32px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #CBD5E1', textAlign: 'left' }}>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '60px' }}>Sl No</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529' }}>Partners/Promoters</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529' }}>Designation / Status</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529', width: '180px' }}>Actions</th>
                          <th style={{ padding: '8px 12px', fontWeight: 700, color: '#212529' }}>Nature of Change</th>
                        </tr>
                      </thead>
                      <tbody>
                        {promotersList.map((promoter, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '12px 12px', color: '#212529' }}>{idx + 1}</td>
                            <td style={{ padding: '12px 12px', color: '#212529' }}>{promoter.name}</td>
                            <td style={{ padding: '12px 12px', color: '#212529' }}>
                              {(promoter.designation || 'PROPRIETOR').toUpperCase()}
                            </td>
                            <td style={{ padding: '12px 12px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setViewingStakeholderData(promoter);
                                    setIsViewingStakeholder(true);
                                  }}
                                  style={{
                                    background: '#234982',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '4px 10px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    borderRadius: '2px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  VIEW
                                </button>
                                <button
                                  type="button"
                                  disabled
                                  style={{
                                    background: '#FCE4E4',
                                    color: '#EF4444',
                                    border: 'none',
                                    padding: '4px 8px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    borderRadius: '2px',
                                    opacity: 0.8,
                                    cursor: 'not-allowed',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <Trash2 size={11} />
                                  DELETE
                                </button>
                              </div>
                            </td>
                            <td style={{ padding: '12px 12px', color: '#64748B' }}>
                              {promoter.natureOfChange || ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Buttons matching Image 1: BACK, ADD NEW, CONTINUE */}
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
                      disabled
                      style={{
                        background: '#BAC7D5',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'not-allowed'
                      }}
                    >
                      ADD NEW
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Navigating to Image 3 (Principal Place of Business)...');
                        setActiveTab('principal');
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
              )}
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 3: Principal Place of Business (IMAGE 3 & IMAGE 4) */}
          {/* ======================================================================= */}
          {activeTab === 'principal' && (
            <div>
              {/* IF IN EDIT MODE (EXACT IMAGE 4) */}
              {isEditingPrincipalPlace ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: 0 }}>
                        Details of Principal Place of Business
                      </h3>
                      <Info size={14} color="#64748B" />
                    </div>
                    <div style={{ fontSize: '12px', color: '#EF4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                      <span style={{ color: '#212529' }}>indicates mandatory fields</span>
                    </div>
                  </div>

                  {/* Yellow Notice matching Image 4 */}
                  <div style={{
                    backgroundColor: '#FEF9C3',
                    border: '1px solid #FDE047',
                    borderRadius: '2px',
                    padding: '10px 14px',
                    fontSize: '11px',
                    color: '#854D0E',
                    fontStyle: 'italic',
                    lineHeight: '1.45',
                    marginBottom: '14px'
                  }}>
                    <div style={{ marginBottom: '3px' }}>
                      i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                    </div>
                    <div>
                      ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                    </div>
                  </div>

                  {/* Subtitle Address */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '14px 0 10px 0' }}>
                    <span>Address</span>
                    <Info size={13} color="#64748B" />
                  </div>

                  {/* Street Map with search box & drag tooltip matching Image 4 */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '250px',
                    backgroundColor: '#EAF0F6',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    marginBottom: '18px',
                    border: '1px solid #CBD5E1'
                  }}>
                    <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                      <rect width="100%" height="100%" fill="#E9EDF2" />
                      <circle cx="50%" cy="50%" r="130" fill="#D4E6D2" />
                      <circle cx="50%" cy="50%" r="80" fill="#E6EEF5" />
                      <circle cx="50%" cy="50%" r="55" fill="#FEF08A" opacity="0.6" />
                      <circle cx="50%" cy="50%" r="35" fill="#BCE2B9" />

                      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#FFFFFF" strokeWidth="12" />
                      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#F6C344" strokeWidth="4" />
                      <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#FFFFFF" strokeWidth="12" />
                      <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#F6C344" strokeWidth="4" />

                      <line x1="10%" y1="0" x2="90%" y2="100%" stroke="#FFFFFF" strokeWidth="8" />
                      <line x1="90%" y1="0" x2="10%" y2="100%" stroke="#FFFFFF" strokeWidth="8" />
                      <line x1="30%" y1="0" x2="70%" y2="100%" stroke="#FBCFE8" strokeWidth="4" />
                      <line x1="70%" y1="0" x2="30%" y2="100%" stroke="#93C5FD" strokeWidth="4" />

                      <text x="50" y="45" fill="#1E3A8A" fontSize="10.5" fontFamily="sans-serif">Lady Hardinge Medical College</text>
                      <text x="35%" y="30" fill="#0284C7" fontSize="10.5" fontFamily="sans-serif">● Shivaji Stadium Metro Station</text>
                      <text x="70%" y="45" fill="#1E3A8A" fontSize="10.5" fontFamily="sans-serif">College</text>
                      <text x="82%" y="40" fill="#0284C7" fontSize="10.5" fontFamily="sans-serif">● Metro Station</text>
                      <text x="82%" y="90" fill="#334155" fontSize="10" fontFamily="sans-serif">Type 5 & 6 Qtrs</text>
                      <text x="75%" y="150" fill="#334155" fontSize="10" fontFamily="sans-serif">ITO Metro Station</text>
                      <text x="52%" y="125" fill="#0284C7" fontSize="10" fontFamily="sans-serif">● Barakhamba Road Metro Station</text>
                      <text x="42%" y="170" fill="#0284C7" fontSize="10" fontFamily="sans-serif">● Janpath Metro Station</text>
                      <text x="38%" y="145" fill="#1E3A8A" fontSize="10" fontFamily="sans-serif">Connaught Place G Block Market</text>
                      <text x="60%" y="180" fill="#334155" fontSize="10" fontFamily="sans-serif">Modern School</text>
                      <text x="50" y="150" fill="#1E3A8A" fontSize="10" fontFamily="sans-serif">South Indian Club</text>
                    </svg>

                    {/* Search bar inside map */}
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      zIndex: 10,
                      width: '260px'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #94A3B8',
                        borderRadius: '2px',
                        padding: '4px 8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}>
                        <Search size={14} color="#64748B" style={{ marginRight: '6px' }} />
                        <input
                          type="text"
                          placeholder="Enter Address or Latitude, Longitude"
                          style={{
                            border: 'none',
                            outline: 'none',
                            fontSize: '11px',
                            width: '100%',
                            color: '#334155'
                          }}
                        />
                      </div>
                    </div>

                    {/* Green target pin & speech bubble */}
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      zIndex: 5
                    }}>
                      <div style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '3px',
                        padding: '3px 8px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        fontSize: '9.5px',
                        color: '#334155',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        marginBottom: '4px',
                        whiteSpace: 'nowrap'
                      }}>
                        <span>drag the marker to your location</span>
                        <span style={{ cursor: 'pointer', color: '#64748B', fontWeight: 'bold' }}>✕</span>
                      </div>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: '#16A34A',
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
                      </div>
                    </div>

                    {/* Controls */}
                    <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                      <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '12px' }}>⛶</button>
                    </div>
                    <div style={{ position: 'absolute', top: '70px', right: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+</button>
                      <button type="button" style={{ width: '24px', height: '24px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>−</button>
                    </div>

                    {/* Scale & Watermark */}
                    <div style={{ position: 'absolute', bottom: '8px', left: '10px', background: 'rgba(255,255,255,0.9)', padding: '1px 5px', fontSize: '9.5px', color: '#334155', border: '1px solid #CBD5E1' }}>
                      |-- 300 m --|
                    </div>
                    <div style={{ position: 'absolute', bottom: '6px', right: '10px', textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#0F172A' }}>
                        <span style={{ color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                      </div>
                      <div style={{ fontSize: '8px', color: '#64748B' }}>
                        Map data ©2026 MapmyIndia
                      </div>
                    </div>
                  </div>

                  {/* Form inputs grid matching Image 4 */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>PIN Code</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.pincode}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, pincode: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>State</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.state}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, state: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>District</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.district}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, district: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>City / Town / Village</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.cityTownVillage}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, cityTownVillage: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Locality/Sub Locality</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        placeholder="Enter Locality / Sublocality"
                        value={principalEditForm.locality}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, locality: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Road / Street</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.roadStreet}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, roadStreet: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Name of the Premises / Building</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        placeholder="Enter Name of Premises / Building"
                        value={principalEditForm.premisesBuildingName}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, premisesBuildingName: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Building No. / Flat No.</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        value={principalEditForm.buildingFlatNo}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, buildingFlatNo: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Floor No.</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        placeholder="Enter Floor No."
                        value={principalEditForm.floorNo}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, floorNo: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Nearby Landmark</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <input
                        type="text"
                        placeholder="Enter Nearby Landmark"
                        value={principalEditForm.nearbyLandmark}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, nearbyLandmark: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Latitude</div>
                      <input
                        type="text"
                        placeholder="Enter Latitude"
                        value={principalEditForm.latitude}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, latitude: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Longitude</div>
                      <input
                        type="text"
                        placeholder="Enter Longitude"
                        value={principalEditForm.longitude}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, longitude: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                      />
                    </div>
                  </div>

                  {/* Centered Reset Address Button */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '22px' }}>
                    <button
                      type="button"
                      onClick={() => showToast('Address fields reset to geocoded map coordinates.')}
                      style={{
                        backgroundColor: '#234982',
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

                  {/* State Jurisdiction */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px', fontWeight: 500 }}>State Jurisdiction</div>
                    <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>circle</div>
                    <div style={{ maxWidth: '400px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        <span>Sector / Circle / Ward /Charge / Unit</span> <span style={{ color: '#EF4444' }}>*</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <select
                        value={principalEditForm.wardCircleChargeUnit}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, wardCircleChargeUnit: e.target.value })}
                        style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                      >
                        <option value="KHAMMAM-I">KHAMMAM-I</option>
                        <option value="KHAMMAM-II">KHAMMAM-II</option>
                        <option value="WARANGAL-I">WARANGAL-I</option>
                      </select>
                    </div>
                  </div>

                  {/* Center Jurisdiction */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '12px', color: '#212529', marginBottom: '8px', fontWeight: 500 }}>Center Jurisdiction</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Commissionerate <span style={{ color: '#EF4444' }}>*</span></div>
                        <select
                          value={principalEditForm.commissionerateCode}
                          onChange={(e) => setPrincipalEditForm({ ...principalEditForm, commissionerateCode: e.target.value })}
                          style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                        >
                          <option value="RANGAREDDY">RANGAREDDY</option>
                          <option value="HYDERABAD">HYDERABAD</option>
                        </select>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Division <span style={{ color: '#EF4444' }}>*</span></div>
                        <select
                          value={principalEditForm.divisionCode}
                          onChange={(e) => setPrincipalEditForm({ ...principalEditForm, divisionCode: e.target.value })}
                          style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                        >
                          <option value="KHAMMAM">KHAMMAM</option>
                          <option value="WARANGAL">WARANGAL</option>
                        </select>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Range <span style={{ color: '#EF4444' }}>*</span></div>
                        <select
                          value={principalEditForm.rangeCode}
                          onChange={(e) => setPrincipalEditForm({ ...principalEditForm, rangeCode: e.target.value })}
                          style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                        >
                          <option value="KHAMMAM RURAL">KHAMMAM RURAL</option>
                          <option value="KHAMMAM URBAN">KHAMMAM URBAN</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 12px 0' }}>
                      Contact Information
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '14px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Office Email Address <span style={{ color: '#EF4444' }}>*</span></div>
                        <input
                          type="email"
                          value={principalEditForm.officeEmail}
                          onChange={(e) => setPrincipalEditForm({ ...principalEditForm, officeEmail: e.target.value })}
                          style={{ width: '100%', padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Office Telephone Number (with STD Code)</div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={principalEditForm.officePhoneStd}
                            onChange={(e) => setPrincipalEditForm({ ...principalEditForm, officePhoneStd: e.target.value })}
                            style={{ width: '65px', padding: '6px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                          <input
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={principalEditForm.officePhone}
                            onChange={(e) => setPrincipalEditForm({ ...principalEditForm, officePhone: e.target.value })}
                            style={{ flex: 1, padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Mobile Number <span style={{ color: '#EF4444' }}>*</span></div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <div style={{ padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC', color: '#64748B' }}>
                            +91
                          </div>
                          <input
                            type="text"
                            value={principalEditForm.mobileNumber}
                            onChange={(e) => setPrincipalEditForm({ ...principalEditForm, mobileNumber: e.target.value })}
                            style={{ flex: 1, padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Office FAX Number (with STD Code)</div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={principalEditForm.officeFaxStd}
                            onChange={(e) => setPrincipalEditForm({ ...principalEditForm, officeFaxStd: e.target.value })}
                            style={{ width: '65px', padding: '6px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                          <input
                            type="text"
                            placeholder="Enter Fax Number"
                            value={principalEditForm.officeFax}
                            onChange={(e) => setPrincipalEditForm({ ...principalEditForm, officeFax: e.target.value })}
                            style={{ flex: 1, padding: '6px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Nature of possession of premises */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '22px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>
                        Nature of possession of premises <span style={{ color: '#EF4444' }}>*</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '4px' }}>Please Select</div>
                      <select
                        value={principalEditForm.natureOfPossession}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, natureOfPossession: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFF' }}
                      >
                        <option value="Rented">Rented</option>
                        <option value="Owned">Owned</option>
                        <option value="Shared">Shared</option>
                        <option value="Consent">Consent</option>
                        <option value="Leased">Leased</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '10px' }}>
                        Document Upload <span style={{ color: '#EF4444' }}>*</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileText size={17} color="#2563EB" />
                            <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline', cursor: 'pointer' }}>Electricity Bill</span>
                          </div>
                          <button
                            type="button"
                            disabled
                            style={{ backgroundColor: '#FCE4E4', color: '#EF4444', border: 'none', padding: '3px 8px', fontSize: '11px', fontWeight: 600, borderRadius: '2px', opacity: 0.8, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '3px' }}
                          >
                            <Trash2 size={11} />
                            DELETE
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '16px', height: '16px', background: '#EF4444', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '9px', fontWeight: 'bold' }}>PDF</div>
                            <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline', cursor: 'pointer' }}>Rent receipt with NOC (In case of no/expired agreement)</span>
                          </div>
                          <button
                            type="button"
                            disabled
                            style={{ backgroundColor: '#FCE4E4', color: '#EF4444', border: 'none', padding: '3px 8px', fontSize: '11px', fontWeight: 600, borderRadius: '2px', opacity: 0.8, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '3px' }}
                          >
                            <Trash2 size={11} />
                            DELETE
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Nature of Business Activity Checkboxes */}
                  <div style={{ marginBottom: '22px' }}>
                    <div style={{ fontSize: '12px', color: '#212529', marginBottom: '10px', fontWeight: 500 }}>
                      Nature of Business Activity being carried out at above mentioned premises <span style={{ color: '#EF4444' }}>*</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px 24px' }}>
                      {[
                        'Bonded Warehouse', 'EOU / STP / EHTP', 'Export',
                        'Factory / Manufacturing', 'Import', 'Supplier of Services',
                        'Leasing Business', 'Office / Sale Office', 'Recipient of Goods or Services',
                        'Retail Business', 'Warehouse / Depot', 'Wholesale Business',
                        'Works Contract', 'Others (Please Specify)'
                      ].map((activity) => {
                        const isChecked = principalEditForm.activities.includes(activity);
                        return (
                          <label key={activity} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#212529', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const newActs = isChecked
                                  ? principalEditForm.activities.filter(a => a !== activity)
                                  : [...principalEditForm.activities, activity];
                                setPrincipalEditForm({ ...principalEditForm, activities: newActs });
                              }}
                              style={{ accentColor: '#16A34A', width: '14px', height: '14px' }}
                            />
                            <span>{activity}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reasons & Date of Amendment */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Reasons <span style={{ color: '#EF4444' }}>*</span></div>
                      <textarea
                        placeholder="Reasons"
                        value={principalEditForm.reasons}
                        onChange={(e) => setPrincipalEditForm({ ...principalEditForm, reasons: e.target.value })}
                        style={{ width: '100%', height: '80px', padding: '8px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', resize: 'vertical' }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#212529', marginBottom: '4px' }}>Date of Amendment <span style={{ color: '#EF4444' }}>*</span></div>
                      <div style={{ position: 'relative', maxWidth: '300px' }}>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={principalEditForm.amendmentDate}
                          onChange={(e) => setPrincipalEditForm({ ...principalEditForm, amendmentDate: e.target.value })}
                          style={{ width: '100%', padding: '7px 32px 7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                        />
                        <Calendar size={15} color="#64748B" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Cancel & Save Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setIsEditingPrincipalPlace(false)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#212529',
                        border: '1px solid #475569',
                        padding: '8px 24px',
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
                        setTaxpayerData(prev => ({
                          ...prev,
                          placesOfBusiness: [{
                            ...pob,
                            ...principalEditForm,
                            natureOfBusiness: principalEditForm.activities.join(' , ')
                          }]
                        }));
                        showToast('Details of Principal Place of Business saved successfully.');
                        setIsEditingPrincipalPlace(false);
                      }}
                      style={{
                        backgroundColor: '#234982',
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
              ) : (
                /* VIEW MODE (IMAGE 3) */
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                    Details of Principal Place of Business
                  </h3>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 14px 0' }}>
                    Address
                  </h4>

                  {/* Street Map */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '240px',
                    backgroundColor: '#EAF0F6',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    marginBottom: '16px',
                    border: '1px solid #CBD5E1'
                  }}>
                    <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                      <rect width="100%" height="100%" fill="#E9EDF2" />
                      <circle cx="48%" cy="52%" r="130" fill="#D4E6D2" />
                      <circle cx="48%" cy="52%" r="80" fill="#E6EEF5" />
                      <circle cx="48%" cy="52%" r="55" fill="#FEF08A" opacity="0.6" />
                      <circle cx="48%" cy="52%" r="35" fill="#BCE2B9" />

                      <line x1="0" y1="52%" x2="100%" y2="52%" stroke="#FFFFFF" strokeWidth="12" />
                      <line x1="0" y1="52%" x2="100%" y2="52%" stroke="#F6C344" strokeWidth="4" />
                      <line x1="48%" y1="0" x2="48%" y2="100%" stroke="#FFFFFF" strokeWidth="12" />
                      <line x1="48%" y1="0" x2="48%" y2="100%" stroke="#F6C344" strokeWidth="4" />

                      <line x1="10%" y1="0" x2="90%" y2="100%" stroke="#FFFFFF" strokeWidth="8" />
                      <line x1="90%" y1="0" x2="10%" y2="100%" stroke="#FFFFFF" strokeWidth="8" />
                      <line x1="30%" y1="0" x2="70%" y2="100%" stroke="#FBCFE8" strokeWidth="4" />
                      <line x1="70%" y1="0" x2="30%" y2="100%" stroke="#93C5FD" strokeWidth="4" />

                      <text x="50" y="45" fill="#1E3A8A" fontSize="10.5" fontFamily="sans-serif">Lady Hardinge Medical College</text>
                      <text x="35%" y="30" fill="#0284C7" fontSize="10.5" fontFamily="sans-serif">● Shivaji Stadium Metro Station</text>
                      <text x="70%" y="45" fill="#1E3A8A" fontSize="10.5" fontFamily="sans-serif">College</text>
                      <text x="82%" y="40" fill="#0284C7" fontSize="10.5" fontFamily="sans-serif">● Metro Station</text>
                      <text x="82%" y="90" fill="#334155" fontSize="10" fontFamily="sans-serif">Type 5 & 6 Qtrs</text>
                      <text x="75%" y="150" fill="#334155" fontSize="10" fontFamily="sans-serif">ITO Metro Station</text>
                      <text x="52%" y="125" fill="#0284C7" fontSize="10" fontFamily="sans-serif">● Barakhamba Road Metro Station</text>
                      <text x="42%" y="170" fill="#0284C7" fontSize="10" fontFamily="sans-serif">● Janpath Metro Station</text>
                      <text x="38%" y="145" fill="#1E3A8A" fontSize="10" fontFamily="sans-serif">Connaught Place G Block Market</text>
                      <text x="60%" y="180" fill="#334155" fontSize="10" fontFamily="sans-serif">Modern School</text>
                      <text x="50" y="150" fill="#1E3A8A" fontSize="10" fontFamily="sans-serif">South Indian Club</text>
                    </svg>

                    <div style={{
                      position: 'absolute',
                      top: '52%',
                      left: '48%',
                      transform: 'translate(-50%, -100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center'
                    }}>
                      <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#EF4444', border: '3px solid #FFF', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
                    </div>

                    <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                      <button type="button" style={{ width: '26px', height: '26px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '13px' }}>⛶</button>
                    </div>
                    <div style={{ position: 'absolute', top: '70px', right: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <button type="button" style={{ width: '26px', height: '26px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>+</button>
                      <button type="button" style={{ width: '26px', height: '26px', background: '#FFF', border: '1px solid #CBD5E1', borderRadius: '2px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>−</button>
                    </div>

                    <div style={{ position: 'absolute', bottom: '8px', left: '10px', background: 'rgba(255,255,255,0.9)', padding: '1px 5px', fontSize: '10px', color: '#334155', border: '1px solid #CBD5E1' }}>
                      |-- 300 m --|
                    </div>
                    <div style={{ position: 'absolute', bottom: '6px', right: '10px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A' }}>
                        <span style={{ color: '#0B5CAB' }}>MAPPLS</span> | MapmyIndia
                      </div>
                      <div style={{ fontSize: '9px', color: '#64748B' }}>
                        Map data ©2026 MapmyIndia
                      </div>
                    </div>
                  </div>

                  {/* Grid of Address Fields matching Image 3 */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: '24px', rowGap: '16px', marginBottom: '18px' }}>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>PIN Code</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.pincode || '507182'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>State</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.state || tp.stateName || 'Telangana'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>District</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.district || businessData.district || 'Khammam'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>City / Town / Village</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.cityTownVillage || 'KAMEPALLY MANADAL/KHAMMAM'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Locality/Sub Locality</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.locality || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Road / Street</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.roadStreet || 'GOVINDRLA'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Name of the Premises / Building</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.premisesBuildingName || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Building No. / Flat No.</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.buildingFlatNo || '4-76/A'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Floor No.</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.floorNo || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                        <span>Nearby Landmark</span>
                        <Info size={11} color="#64748B" />
                      </div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.nearbyLandmark || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Latitude</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.latitude || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Longitude</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.longitude || ''}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>State Jurisdiction</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.stateJurisdiction || 'circle'}</div>
                    </div>

                    <div style={{ gridColumn: 'span 2' }}>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Sector / Circle / Ward /Charge / Unit</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.wardCircleChargeUnit || 'KHAMMAM-I'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Commissionerate Code</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.commissionerateCode || 'RANGAREDDY'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Division Code</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.divisionCode || 'KHAMMAM'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Range Code</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.rangeCode || 'KHAMMAM RURAL'}</div>
                    </div>
                  </div>

                  <div style={{ height: '1px', background: '#CBD5E1', width: '100%', margin: '20px 0 16px 0' }} />

                  {/* Contact Information matching Image 3 */}
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 14px 0' }}>
                    Contact Information
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: '24px', rowGap: '16px', marginBottom: '18px' }}>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Office Email Address</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.officeEmail || 'npengineeringworks22@gmail.com'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Office Telephone Number (with STD Code)</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.officePhone || '-'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Mobile Number</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.mobileNumber || '9573453273'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '2px' }}>Office FAX Number (with STD Code)</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>{pob.officeFax || '-'}</div>
                    </div>
                  </div>

                  <div style={{ height: '1px', background: '#CBD5E1', width: '100%', margin: '20px 0 16px 0' }} />

                  {/* Nature of Possession & Document Upload matching Image 3 */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '40px', marginBottom: '18px' }}>
                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                        Nature of possession of premises
                      </h4>
                      <div style={{ fontSize: '12.5px', color: '#212529', marginBottom: '4px' }}>Nature of possession of premises</div>
                      <div style={{ fontSize: '14px', color: '#212529' }}>
                        {pob.natureOfPossession || 'Rented'}
                      </div>
                    </div>

                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 10px 0' }}>
                        Document Upload <span style={{ color: '#EF4444' }}>*</span>
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div 
                          onClick={() => setViewingDocument({ title: 'Electricity Bill', type: 'doc' })}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        >
                          <FileText size={17} color="#2563EB" />
                          <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline' }}>
                            Electricity Bill
                          </span>
                        </div>

                        <div 
                          onClick={() => setViewingDocument({ title: 'Rent receipt with NOC (In case of no/expired agreement)', type: 'pdf' })}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        >
                          <div style={{ width: '16px', height: '16px', background: '#EF4444', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '9px', fontWeight: 'bold' }}>
                            PDF
                          </div>
                          <span style={{ fontSize: '13px', color: '#0B5CAB', textDecoration: 'underline' }}>
                            Rent receipt with NOC (In case of no/expired agreement)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ height: '1px', background: '#CBD5E1', width: '100%', margin: '20px 0 16px 0' }} />

                  {/* Nature of Business Activity matching Image 3 */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#1B365D', margin: '0 0 8px 0' }}>
                      Nature of Business Activity being carried out at above mentioned premises
                    </h4>
                    <div style={{ fontSize: '13.5px', color: '#212529' }}>
                      {pob.natureOfBusiness || 'Works Contract , Supplier of Services , Recipient of Goods or Services'}
                    </div>
                  </div>

                  {/* Have Additional Place of Business Toggle Switch matching Image 3 */}
                  <div style={{ marginBottom: '28px' }}>
                    <div style={{ fontSize: '13px', color: '#212529', marginBottom: '8px' }}>
                      Have Additional Place of Business
                    </div>
                    <div 
                      onClick={() => setHaveAdditionalPlaces(!haveAdditionalPlaces)}
                      style={{
                        position: 'relative',
                        width: '54px',
                        height: '24px',
                        backgroundColor: haveAdditionalPlaces ? '#234982' : '#8A9BA8',
                        borderRadius: '12px',
                        padding: '2px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        userSelect: 'none'
                      }}
                    >
                      <div style={{
                        width: '20px',
                        height: '20px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '50%',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        transform: haveAdditionalPlaces ? 'translateX(30px)' : 'translateX(0px)',
                        transition: 'transform 0.2s'
                      }} />
                      <span style={{
                        position: 'absolute',
                        right: haveAdditionalPlaces ? 'auto' : '6px',
                        left: haveAdditionalPlaces ? '8px' : 'auto',
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#FFF'
                      }}>
                        {haveAdditionalPlaces ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Buttons matching Image 3: BACK, EDIT, SAVE & CONTINUE */}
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
                    <button
                      type="button"
                      onClick={() => {
                        setPrincipalEditForm({
                          pincode: pob.pincode || '507182',
                          state: pob.state || 'Telangana',
                          district: pob.district || 'Khammam',
                          cityTownVillage: pob.cityTownVillage || 'KAMEPALLY MANADAL/KHAMMAM',
                          locality: pob.locality || '',
                          roadStreet: pob.roadStreet || 'GOVINDRLA',
                          premisesBuildingName: pob.premisesBuildingName || '',
                          buildingFlatNo: pob.buildingFlatNo || '4-76/A',
                          floorNo: pob.floorNo || '',
                          nearbyLandmark: pob.nearbyLandmark || '',
                          latitude: pob.latitude || '',
                          longitude: pob.longitude || '',
                          stateJurisdiction: pob.stateJurisdiction || 'circle',
                          wardCircleChargeUnit: pob.wardCircleChargeUnit || 'KHAMMAM-I',
                          commissionerateCode: pob.commissionerateCode || 'RANGAREDDY',
                          divisionCode: pob.divisionCode || 'KHAMMAM',
                          rangeCode: pob.rangeCode || 'KHAMMAM RURAL',
                          officeEmail: pob.officeEmail || 'npengineeringworks22@gmail.com',
                          officePhoneStd: '',
                          officePhone: pob.officePhone && pob.officePhone !== '-' ? pob.officePhone : '',
                          mobileNumber: pob.mobileNumber || '9573453273',
                          officeFaxStd: '',
                          officeFax: pob.officeFax && pob.officeFax !== '-' ? pob.officeFax : '',
                          natureOfPossession: pob.natureOfPossession || 'Rented',
                          activities: ['Works Contract', 'Supplier of Services', 'Recipient of Goods or Services'],
                          reasons: '',
                          amendmentDate: '08/10/2026'
                        });
                        setIsEditingPrincipalPlace(true);
                      }}
                      style={{
                        background: '#234982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 24px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Pencil size={12} />
                      EDIT
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Saved Principal Place of Business. Navigating to Image 4...');
                        setActiveTab('additional');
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
                      SAVE & CONTINUE
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 4: Additional Places of Business (EXACT IMAGE 4) */}
          {/* ======================================================================= */}
          {activeTab === 'additional' && (
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                Details of Additional Places of your Business
              </h3>

              {/* Cream/Yellow Important Notice Box matching Image 4 */}
              <div style={{
                backgroundColor: '#FFFDF2',
                border: '1px solid #F1E5B9',
                borderRadius: '2px',
                padding: '16px 20px',
                marginBottom: '36px'
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <Info size={18} color="#854D0E" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div style={{ color: '#854D0E', fontSize: '13.5px', lineHeight: '1.6' }}>
                    <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                      Important! If you need to add details on additional places of business:
                    </div>
                    <div>1. Go to <strong>Principal Places of Business</strong> tab.</div>
                    <div>2. Select <strong>Yes</strong> for <strong>Have Additional Places of Business</strong></div>
                  </div>
                </div>
              </div>

              {/* Bottom Buttons matching Image 4: BACK, ADD NEW, CONTINUE */}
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
                  disabled
                  style={{
                    background: '#BAC7D5',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 22px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'not-allowed'
                  }}
                >
                  ADD NEW
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast('Navigating to Image 5 (Verification)...');
                    setActiveTab('verification');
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
          )}

          {/* ======================================================================= */}
          {/* TAB 5: Verification (EXACT IMAGE 5) */}
          {/* ======================================================================= */}
          {activeTab === 'verification' && (
            <div>
              {/* Mandatory Fields indicator on top right matching Image 5 */}
              <div style={{ textAlign: 'right', fontSize: '12px', color: '#212529', marginBottom: '6px' }}>
                <span style={{ color: '#EF4444', fontWeight: 900, marginRight: '4px', fontSize: '16px' }}>•</span>
                indicates mandatory fields
              </div>

              <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1B365D', margin: '0 0 16px 0' }}>
                Verification
              </h3>

              {/* Solemn Affirmation Checkbox matching Image 5 */}
              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                padding: '16px 20px',
                marginBottom: '22px'
              }}>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', userSelect: 'none' }}>
                  <input
                    type="checkbox"
                    checked={declarationChecked}
                    onChange={(e) => setDeclarationChecked(e.target.checked)}
                    style={{
                      width: '18px',
                      height: '18px',
                      marginTop: '2px',
                      cursor: 'pointer',
                      accentColor: '#234982'
                    }}
                  />
                  <span style={{ fontSize: '13.5px', color: '#212529', lineHeight: '1.6' }}>
                    I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.
                  </span>
                </label>
              </div>

              {/* Form Input Fields Grid matching Image 5 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '32px', rowGap: '20px', marginBottom: '24px' }}>
                {/* Row 1 Col 1: Name of Authorized Signatory */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#212529', marginBottom: '6px' }}>
                    Name of Authorized Signatory <span style={{ color: '#EF4444' }}>•</span>
                  </label>
                  <select
                    value={selectedSignatory}
                    onChange={(e) => handleSignatoryChange(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13.5px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      backgroundColor: '#FFFFFF',
                      outline: 'none',
                      color: selectedSignatory ? '#0F172A' : '#64748B'
                    }}
                  >
                    <option value="">Select</option>
                    {authorizedSignatoriesList.map((sig, idx) => (
                      <option key={idx} value={sig.name}>
                        {sig.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Row 1 Col 2: Place */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#212529', marginBottom: '6px' }}>
                    Place <span style={{ color: '#EF4444' }}>•</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Place"
                    value={verificationPlace}
                    onChange={(e) => setVerificationPlace(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13.5px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      color: '#0F172A'
                    }}
                  />
                </div>

                {/* Row 2 Col 1: Designation / Status */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#212529', marginBottom: '6px' }}>
                    Designation / Status <span style={{ color: '#EF4444' }}>•</span>
                  </label>
                  <div style={{
                    fontSize: '14px',
                    color: '#212529',
                    padding: '4px 0'
                  }}>
                    {signatoryDesignation}
                  </div>
                </div>

                {/* Row 2 Col 2: Date */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#212529', marginBottom: '6px' }}>
                    Date <span style={{ color: '#EF4444' }}>•</span>
                  </label>
                  <div style={{ fontSize: '14px', color: '#212529', padding: '4px 0' }}>
                    {verificationDate}
                  </div>
                </div>
              </div>

              {/* Notice text right above buttons matching Image 5 */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '5px',
                fontSize: '12.5px',
                color: '#212529',
                marginBottom: '16px'
              }}>
                <Info size={14} color="#212529" />
                <span>Save application form to proceed with Submission</span>
              </div>

              {/* Bottom Buttons matching Image 5: BACK, SUBMIT WITH DSC, SUBMIT WITH EVC */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '20px'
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

                {/* SUBMIT WITH DSC: Enabled only when declaration checked + signatory chosen + place entered */}
                <button
                  type="button"
                  disabled={!isVerificationComplete}
                  onClick={() => setShowDscModal(true)}
                  style={{
                    background: isVerificationComplete ? '#234982' : '#BAC7D5',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isVerificationComplete ? 'pointer' : 'not-allowed'
                  }}
                >
                  SUBMIT WITH DSC
                </button>

                {/* SUBMIT WITH EVC: Enabled only when declaration checked + signatory chosen + place entered */}
                <button
                  type="button"
                  disabled={!isVerificationComplete}
                  onClick={() => {
                    setEvcCountdown(60);
                    setShowEvcModal(true);
                  }}
                  style={{
                    background: isVerificationComplete ? '#234982' : '#BAC7D5',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isVerificationComplete ? 'pointer' : 'not-allowed'
                  }}
                >
                  SUBMIT WITH EVC
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* ========================================================================= */}
      {/* EVC OTP MODAL */}
      {/* ========================================================================= */}
      {showEvcModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#234982',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '14.5px' }}>
                <ShieldCheck size={18} />
                <span>Verification with EVC (Electronic Verification Code)</span>
              </div>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setShowEvcModal(false)} />
            </div>

            <div style={{ padding: '22px 26px' }}>
              <div style={{ fontSize: '13.5px', color: '#334155', lineHeight: '1.6', marginBottom: '18px' }}>
                One Time Password (OTP) has been sent to the registered mobile number (<strong>{pob.mobileNumber || tp.mobile || '9573453273'}</strong>) 
                and registered email address (<strong>{pob.officeEmail || tp.email || 'npengineeringworks22@gmail.com'}</strong>) of Authorized Signatory 
                <strong> {selectedSignatory}</strong>.
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Enter 6-digit OTP <span style={{ color: '#EF4444' }}>•</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={evcOtp}
                  onChange={(e) => setEvcOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    fontSize: '16px',
                    letterSpacing: '4px',
                    fontWeight: 700,
                    textAlign: 'center',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    outline: 'none',
                    color: '#0F172A'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '12px' }}>
                  <span style={{ color: '#059669', fontWeight: 600 }}>Default educational OTP: 123456</span>
                  <span style={{ color: evcCountdown > 0 ? '#64748B' : '#0B5CAB', cursor: evcCountdown === 0 ? 'pointer' : 'default', fontWeight: 600 }}>
                    {evcCountdown > 0 ? `Resend OTP in 00:${evcCountdown.toString().padStart(2, '0')}` : 'Resend OTP'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowEvcModal(false)}
                  style={{
                    background: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #64748B',
                    padding: '7px 20px',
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
                  disabled={isSubmitting}
                  onClick={handleSubmitWithEvc}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isSubmitting ? 'SUBMITTING...' : 'VALIDATE & SUBMIT'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DSC SIGNING MODAL */}
      {/* ========================================================================= */}
      {showDscModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#234982',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '14.5px' }}>
                <KeyRound size={18} />
                <span>Digital Signature Certificate (DSC) Sign</span>
              </div>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setShowDscModal(false)} />
            </div>

            <div style={{ padding: '22px 26px' }}>
              <div style={{ fontSize: '13px', color: '#475569', marginBottom: '14px' }}>
                Select detected digital certificate for <strong>{selectedSignatory}</strong>:
              </div>

              <div style={{
                border: '2px solid #234982',
                backgroundColor: '#EFF6FF',
                borderRadius: '3px',
                padding: '12px 16px',
                marginBottom: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ fontWeight: 700, color: '#1E3A8A', fontSize: '13.5px' }}>
                    {selectedSignatory} ({tp.pan || 'CBLPB4378Q'})
                  </div>
                  <span style={{ background: '#DCFCE7', color: '#166534', padding: '1px 6px', borderRadius: '2px', fontSize: '10.5px', fontWeight: 700 }}>
                    VALID
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: '#334155' }}><strong>Issuer:</strong> eMudhra Sub-CA for Class 3 Individual 2024</div>
                <div style={{ fontSize: '11.5px', color: '#334155' }}><strong>Serial No:</strong> 68A9 4E21 99B0 3822</div>
                <div style={{ fontSize: '11.5px', color: '#334155' }}><strong>Validity:</strong> 15/01/2024 to 14/01/2027</div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Enter USB Token / DSC PIN <span style={{ color: '#EF4444' }}>•</span>
                </label>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '2px', padding: '0 10px' }}>
                  <Lock size={14} color="#64748B" />
                  <input
                    type="password"
                    value={dscPin}
                    onChange={(e) => setDscPin(e.target.value)}
                    placeholder="Enter Token PIN"
                    style={{ flex: 1, padding: '8px 10px', fontSize: '13.5px', border: 'none', outline: 'none' }}
                  />
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                  Default educational PIN: 123456
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowDscModal(false)}
                  style={{
                    background: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #64748B',
                    padding: '7px 20px',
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
                  disabled={isSubmitting}
                  onClick={handleSubmitWithDsc}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isSubmitting ? 'SIGNING...' : 'SIGN & SUBMIT'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PROMOTER DETAILS VIEW MODAL */}
      {/* ========================================================================= */}
      {viewingPromoter && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '540px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#234982',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontWeight: 700, fontSize: '14.5px' }}>Promoter Details (Database Record)</span>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setViewingPromoter(null)} />
            </div>
            <div style={{ padding: '20px 24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '13px' }}>
                <div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>Full Name</div>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{viewingPromoter.name}</div>
                </div>
                <div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>Designation / Status</div>
                  <div style={{ fontWeight: 600, color: '#0F172A' }}>{viewingPromoter.designation || 'PROPRIETOR'}</div>
                </div>
                <div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>PAN</div>
                  <div style={{ fontWeight: 600, color: '#0F172A' }}>{viewingPromoter.pan || tp.pan || 'CBLPB4378Q'}</div>
                </div>
                <div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>Mobile Number</div>
                  <div style={{ fontWeight: 600, color: '#0F172A' }}>{viewingPromoter.mobile || '9573453273'}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>Email Address</div>
                  <div style={{ fontWeight: 600, color: '#0F172A' }}>{viewingPromoter.email || 'npengineeringworks22@gmail.com'}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>Residential Address</div>
                  <div style={{ fontWeight: 500, color: '#0F172A', lineHeight: '1.5' }}>
                    {viewingPromoter.residentialAddress || 'H.No 4-76/A, Govindrla, Kamepally Mandal, Khammam, Telangana - 507182'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
                <button
                  type="button"
                  onClick={() => setViewingPromoter(null)}
                  style={{
                    background: '#234982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '6px 18px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DOCUMENT PREVIEW MODAL */}
      {/* ========================================================================= */}
      {viewingDocument && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '480px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#234982',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontWeight: 700, fontSize: '14px' }}>Document Preview</span>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setViewingDocument(null)} />
            </div>
            <div style={{ padding: '22px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto' }}>
                <FileText size={28} color="#234982" />
              </div>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A', marginBottom: '4px' }}>
                {viewingDocument.title}
              </h4>
              <p style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '18px' }}>
                Document verified from registered GSTIN repository: {tp.gstin}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Downloading ${viewingDocument.title}...`);
                    setViewingDocument(null);
                  }}
                  style={{
                    background: '#234982',
                    color: '#FFF',
                    border: 'none',
                    padding: '7px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Download size={13} />
                  DOWNLOAD
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDocument(null)}
                  style={{
                    background: '#F1F5F9',
                    color: '#1E293B',
                    border: '1px solid #CBD5E1',
                    padding: '7px 16px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
