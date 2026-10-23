import React, { useState, useEffect } from 'react';
import { Globe, HelpCircle, X, Plus, Minus } from 'lucide-react';
import { 
  getUserB2clInvoices,
  getUserB2csRecords,
  getUserCdnurNotes
} from '../../services/returnsFilingState';

const INDIAN_STATES = [
  '01-Jammu & Kashmir',
  '02-Himachal Pradesh',
  '03-Punjab',
  '04-Chandigarh',
  '05-Uttarakhand',
  '06-Haryana',
  '07-Delhi',
  '08-Rajasthan',
  '09-Uttar Pradesh',
  '10-Bihar',
  '11-Sikkim',
  '12-Arunachal Pradesh',
  '13-Nagaland',
  '14-Manipur',
  '15-Mizoram',
  '16-Tripura',
  '17-Meghalaya',
  '18-Assam',
  '19-West Bengal',
  '20-Jharkhand',
  '21-Odisha',
  '22-Chhattisgarh',
  '23-Madhya Pradesh',
  '24-Gujarat',
  '26-Dadra & Nagar Haveli and Daman & Diu',
  '27-Maharashtra',
  '29-Karnataka',
  '30-Goa',
  '31-Lakshadweep',
  '32-Kerala',
  '33-Tamil Nadu',
  '34-Puducherry',
  '35-Andaman & Nicobar Islands',
  '36-Telangana',
  '37-Andhra Pradesh',
  '38-Ladakh',
  '97-Other Territory'
];

export default function Gstr3bTable32Details({
  currentTaxpayer = {},
  period = 'September',
  financialYear = '2026-27',
  summaryData = null,
  onBack,
  onConfirm,
  onNavigate
}) {
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const normPeriod = period || 'September';
  const userStateCode = gstin ? gstin.substring(0, 2) : '37';

  // Section accordion state: 'unregistered' | 'composition' | 'uin'
  const [expandedSection, setExpandedSection] = useState('unregistered');
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Initialize section rows dynamically with zero hardcoding
  const getInitialState = (sectionKey) => {
    try {
      const stored = localStorage.getItem(`gst_3b_table32_${gstin}_${normPeriod}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed[sectionKey]) && parsed[sectionKey].length > 0) {
          return parsed[sectionKey];
        }
      }
    } catch (e) {
      console.warn('Error reading stored table 3.2 data', e);
    }

    // Check summaryData from backend if present
    if (summaryData?.table32) {
      let backendList = [];
      if (sectionKey === 'unregistered' && summaryData.table32.suppliesToUnregistered?.length > 0) {
        backendList = summaryData.table32.suppliesToUnregistered;
      } else if (sectionKey === 'composition' && summaryData.table32.suppliesToComposition?.length > 0) {
        backendList = summaryData.table32.suppliesToComposition;
      } else if (sectionKey === 'uin' && summaryData.table32.suppliesToUin?.length > 0) {
        backendList = summaryData.table32.suppliesToUin;
      }

      if (backendList.length > 0) {
        return backendList.map((item, idx) => ({
          id: `item-${idx + 1}-${Date.now()}`,
          pos: item.placeOfSupply || 'Select',
          taxable: (parseFloat(item.taxableValue) || 0).toFixed(2),
          igst: (parseFloat(item.igst) || 0).toFixed(2),
          selected: false
        }));
      }
    }

    // Auto-draft for unregistered supplies from GSTR-1 records (B2CL, B2CS, CDNUR)
    if (sectionKey === 'unregistered') {
      const posMap = {};
      
      // B2CL (Inter-state large unregistered)
      try {
        const b2clList = getUserB2clInvoices(normPeriod, gstin) || [];
        b2clList.forEach(inv => {
          const pos = inv.pos || inv.placeOfSupply;
          if (pos && (!pos.startsWith(userStateCode) || parseFloat(inv.igst) > 0)) {
            if (!posMap[pos]) posMap[pos] = { taxable: 0, igst: 0 };
            posMap[pos].taxable += parseFloat(inv.taxableValue) || 0;
            posMap[pos].igst += parseFloat(inv.igst) || 0;
          }
        });
      } catch (e) {}

      // B2CS (Inter-state small unregistered)
      try {
        const b2csList = getUserB2csRecords(normPeriod, gstin) || [];
        b2csList.forEach(rec => {
          const pos = rec.pos || rec.placeOfSupply;
          const isInter = rec.supplyType === 'Inter-State' || (pos && !pos.startsWith(userStateCode));
          if (isInter && pos) {
            if (!posMap[pos]) posMap[pos] = { taxable: 0, igst: 0 };
            const tax = parseFloat(rec.taxableValue) || 0;
            posMap[pos].taxable += tax;
            const rate = parseFloat(rec.rate) || 18;
            posMap[pos].igst += (tax * rate / 100);
          }
        });
      } catch (e) {}

      // CDNUR (Credit / Debit notes for unregistered)
      try {
        const cdnurList = getUserCdnurNotes(normPeriod, gstin) || [];
        cdnurList.forEach(note => {
          const pos = note.pos || note.placeOfSupply;
          if (pos && (!pos.startsWith(userStateCode) || parseFloat(note.igst) > 0)) {
            if (!posMap[pos]) posMap[pos] = { taxable: 0, igst: 0 };
            const sign = note.noteType === 'Credit Note' ? -1 : 1;
            posMap[pos].taxable += sign * (parseFloat(note.taxableValue) || 0);
            posMap[pos].igst += sign * (parseFloat(note.igst) || 0);
          }
        });
      } catch (e) {}

      const autoDraftedRows = Object.keys(posMap).map((posKey, idx) => ({
        id: `draft-${idx + 1}-${Date.now()}`,
        pos: posKey,
        taxable: Math.max(0, posMap[posKey].taxable).toFixed(2),
        igst: Math.max(0, posMap[posKey].igst).toFixed(2),
        selected: false
      }));

      if (autoDraftedRows.length > 0) {
        return autoDraftedRows;
      }
    }

    // Default single row if empty
    return [
      { id: `default-${Date.now()}`, pos: 'Select', taxable: '0.00', igst: '0.00', selected: false }
    ];
  };

  const [unregisteredRows, setUnregisteredRows] = useState(() => getInitialState('unregistered'));
  const [compositionRows, setCompositionRows] = useState(() => getInitialState('composition'));
  const [uinRows, setUinRows] = useState(() => getInitialState('uin'));

  const getSectionRows = (sectionKey) => {
    if (sectionKey === 'unregistered') return unregisteredRows;
    if (sectionKey === 'composition') return compositionRows;
    return uinRows;
  };

  const setSectionRows = (sectionKey, updater) => {
    if (sectionKey === 'unregistered') setUnregisteredRows(updater);
    else if (sectionKey === 'composition') setCompositionRows(updater);
    else setUinRows(updater);
  };

  const handleRowChange = (sectionKey, id, field, value) => {
    setSectionRows(sectionKey, prev => prev.map(row => {
      if (row.id !== id) return row;
      const updated = { ...row, [field]: value };
      return updated;
    }));
  };

  const handleBlurAmount = (sectionKey, id, field, value) => {
    const num = parseFloat(value);
    const formatted = !isNaN(num) && num >= 0 ? num.toFixed(2) : '0.00';
    setSectionRows(sectionKey, prev => prev.map(row => {
      if (row.id !== id) return row;
      return { ...row, [field]: formatted };
    }));
  };

  const handleToggleSelectRow = (sectionKey, id) => {
    setSectionRows(sectionKey, prev => prev.map(row => {
      if (row.id !== id) return row;
      return { ...row, selected: !row.selected };
    }));
  };

  const handleToggleSelectAll = (sectionKey) => {
    const rows = getSectionRows(sectionKey);
    const allSelected = rows.length > 0 && rows.every(r => r.selected);
    setSectionRows(sectionKey, prev => prev.map(row => ({
      ...row,
      selected: !allSelected
    })));
  };

  const handleAddRow = (sectionKey) => {
    setSectionRows(sectionKey, prev => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        pos: 'Select',
        taxable: '0.00',
        igst: '0.00',
        selected: false
      }
    ]);
  };

  const handleRemoveRows = (sectionKey) => {
    setSectionRows(sectionKey, prev => {
      const remaining = prev.filter(r => !r.selected);
      if (remaining.length === 0) {
        // Keep at least one empty row
        return [
          {
            id: `row-${Date.now()}`,
            pos: 'Select',
            taxable: '0.00',
            igst: '0.00',
            selected: false
          }
        ];
      }
      return remaining;
    });
  };

  const handleConfirm = () => {
    // Calculate totals across all sections
    let totalTaxable = 0;
    let totalIgst = 0;

    const calcSection = (rows) => {
      return rows
        .filter(r => r.pos && r.pos !== 'Select')
        .map(r => {
          const tx = parseFloat(r.taxable) || 0;
          const ig = parseFloat(r.igst) || 0;
          totalTaxable += tx;
          totalIgst += ig;
          return {
            placeOfSupply: r.pos,
            taxableValue: tx,
            igst: ig
          };
        });
    };

    const cleanUnreg = calcSection(unregisteredRows);
    const cleanComp = calcSection(compositionRows);
    const cleanUin = calcSection(uinRows);

    const fullSavedState = {
      unregistered: unregisteredRows,
      composition: compositionRows,
      uin: uinRows
    };

    const computedSummary = {
      suppliesToUnregistered: cleanUnreg,
      suppliesToComposition: cleanComp,
      suppliesToUin: cleanUin,
      totalTaxableValue: Math.round(totalTaxable * 100) / 100,
      totalIgst: Math.round(totalIgst * 100) / 100
    };

    try {
      localStorage.setItem(`gst_3b_table32_${gstin}_${normPeriod}`, JSON.stringify(fullSavedState));
      localStorage.setItem(`gst_3b_table32_computed_${gstin}_${normPeriod}`, JSON.stringify(computedSummary));
    } catch (e) {
      console.warn('Error saving Table 3.2 data to localStorage', e);
    }

    // Dispatch event for any active listeners
    try {
      window.dispatchEvent(new CustomEvent('gst_3b_table32_updated', { detail: computedSummary }));
    } catch (e) {}

    if (onConfirm) {
      onConfirm(computedSummary);
    } else if (onBack) {
      onBack();
    }
  };

  const renderAccordionSection = (sectionKey, title) => {
    const isOpen = expandedSection === sectionKey;
    const rows = getSectionRows(sectionKey);
    const allSelected = rows.length > 0 && rows.every(r => r.selected);

    return (
      <div 
        key={sectionKey}
        style={{
          border: '1px solid #CBD5E1',
          marginBottom: '14px',
          backgroundColor: '#FFFFFF',
          borderRadius: '2px',
          overflow: 'hidden'
        }}
      >
        {/* Accordion Header */}
        <div 
          onClick={() => setExpandedSection(prev => prev === sectionKey ? null : sectionKey)}
          style={{
            padding: '12px 16px',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            userSelect: 'none',
            borderBottom: isOpen ? '1px solid #E2E8F0' : 'none'
          }}
        >
          <span style={{
            fontSize: '13.5px',
            fontWeight: 600,
            color: '#1E3A5F',
            textDecoration: isOpen && sectionKey !== 'unregistered' ? 'underline' : 'none'
          }}>
            {title}
          </span>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {isOpen ? (
              <Minus size={18} strokeWidth={3} color="#0F172A" />
            ) : (
              <Plus size={18} strokeWidth={3} color="#0F172A" />
            )}
          </div>
        </div>

        {/* Accordion Content */}
        {isOpen && (
          <div style={{ padding: '16px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC' }}>
                  <th style={{
                    width: '42px',
                    padding: '8px 4px',
                    textAlign: 'center',
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1'
                  }}>
                    <input 
                      type="checkbox"
                      checked={allSelected}
                      onChange={() => handleToggleSelectAll(sectionKey)}
                      style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: '#1E3A5F' }}
                      title="Select / Deselect all"
                    />
                  </th>
                  <th style={{
                    padding: '10px 14px',
                    textAlign: 'center',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1'
                  }}>
                    Place of Supply (State/UT)
                  </th>
                  <th style={{
                    padding: '10px 14px',
                    textAlign: 'center',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1',
                    width: '240px'
                  }}>
                    Total Taxable value (₹)
                  </th>
                  <th style={{
                    padding: '10px 14px',
                    textAlign: 'center',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    borderBottom: '1px solid #CBD5E1',
                    width: '280px'
                  }}>
                    Amount of Integrated Tax (₹)
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                    <td style={{
                      textAlign: 'center',
                      padding: '8px 4px',
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      <input 
                        type="checkbox"
                        checked={!!row.selected}
                        onChange={() => handleToggleSelectRow(sectionKey, row.id)}
                        style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: '#1E3A5F' }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1' }}>
                      <select
                        value={row.pos}
                        onChange={(e) => handleRowChange(sectionKey, row.id, 'pos', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '13px',
                          color: '#0F172A',
                          backgroundColor: '#FFFFFF',
                          outline: 'none'
                        }}
                      >
                        <option value="Select">Select</option>
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1' }}>
                      <input 
                        type="text"
                        value={row.taxable}
                        onChange={(e) => handleRowChange(sectionKey, row.id, 'taxable', e.target.value)}
                        onBlur={(e) => handleBlurAmount(sectionKey, row.id, 'taxable', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '13px',
                          textAlign: 'right',
                          color: '#0F172A',
                          backgroundColor: '#EDEDED',
                          boxSizing: 'border-box',
                          outline: 'none'
                        }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px' }}>
                      <input 
                        type="text"
                        value={row.igst}
                        onChange={(e) => handleRowChange(sectionKey, row.id, 'igst', e.target.value)}
                        onBlur={(e) => handleBlurAmount(sectionKey, row.id, 'igst', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '13px',
                          textAlign: 'right',
                          color: '#0F172A',
                          backgroundColor: '#EDEDED',
                          boxSizing: 'border-box',
                          outline: 'none'
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ADD / REMOVE Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button
                type="button"
                onClick={() => handleAddRow(sectionKey)}
                style={{
                  backgroundColor: '#A0B7CF',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 22px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  transition: 'background-color 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#89A5C4'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#A0B7CF'}
              >
                ADD
              </button>
              <button
                type="button"
                onClick={() => handleRemoveRows(sectionKey)}
                style={{
                  backgroundColor: '#F7C8C8',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 22px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  transition: 'background-color 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1AFAF'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F7C8C8'}
              >
                REMOVE
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '90vh', width: '100%', paddingBottom: '60px' }}>
      
      {/* Help Modal */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            maxWidth: '620px',
            width: '100%',
            padding: '22px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Table 3.2 Help & Instructions</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
              <p>• <strong>Table 3.2:</strong> Out of the outward supplies reported in Table 3.1(a) and 3.1.1(i), furnish the state-wise breakup of inter-state supplies made to unregistered persons, composition taxable persons and UIN holders.</p>
              <p>• <strong>Supplies made to Unregistered Persons:</strong> State-wise details of supplies to consumers and unregistered entities located outside the supplier state (auto-drafted from B2CL, B2CS and CDNUR of GSTR-1).</p>
              <p>• <strong>Supplies made to Composition Taxable Persons:</strong> State-wise details of inter-state supplies made to taxpayers registered under the composition scheme.</p>
              <p>• <strong>Supplies made to UIN holders:</strong> State-wise details of supplies made to Unique Identification Number holders such as foreign embassies, consulates, and UN bodies.</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                style={{ backgroundColor: '#204982', color: '#FFF', border: 'none', padding: '6px 18px', borderRadius: '2px', fontWeight: 700, cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb: Dashboard > Returns > GSTR-3B > Inter-state Supplies | English */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '13px',
          color: '#3B82F6',
          marginBottom: '10px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : null} 
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Returns
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              GSTR-3B
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Inter-state Supplies</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Banner matching User Images */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '10px 18px',
          marginBottom: '14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{
            fontSize: '14.5px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px',
            lineHeight: 1.35
          }}>
            3.2 Of the supplies shown in 3.1(a) and 3.1.1(i), details of inter-state supplies made to unregistered persons, composition taxable persons and UIN holders
          </h2>

          <div 
            onClick={() => setShowHelpModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              color: '#FFFFFF',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              marginLeft: '16px'
            }}
          >
            <span>Help</span>
            <HelpCircle size={15} />
          </div>
        </div>

        {/* Note banner with GSTR-1A link */}
        <div style={{
          backgroundColor: '#E0F2FE',
          border: '1px solid #BAE6FD',
          color: '#0369A1',
          padding: '12px 16px',
          borderRadius: '2px',
          marginBottom: '18px',
          fontSize: '12.5px',
          lineHeight: 1.5
        }}>
          Note – Auto populated liability can be amended through form GSTR-1A. Kindly click{' '}
          <span 
            onClick={() => {
              if (onNavigate) {
                onNavigate('gstr1a');
              } else {
                alert('GSTR-1A allows amending liability before filing GSTR-3B.');
              }
            }}
            style={{ color: '#2563EB', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
          >
            here on GSTR-1A
          </span>{' '}
          link to amend your liability if not yet filed. The amended data in GSTR-1A shall be updated in below table.
        </div>

        {/* 3 Collapsible Accordion Sections */}
        {renderAccordionSection('unregistered', 'Supplies made to Unregistered Persons')}
        {renderAccordionSection('composition', 'Supplies made to Composition Taxable Persons')}
        {renderAccordionSection('uin', 'Supplies made to UIN holders')}

        {/* Action Buttons: CANCEL and CONFIRM */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#204A74',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 26px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#183B5E'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#204A74'}
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            style={{
              backgroundColor: '#204A74',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 26px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#183B5E'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#204A74'}
          >
            CONFIRM
          </button>
        </div>

      </div>
    </div>
  );
}
