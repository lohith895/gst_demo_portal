import React, { useState, useEffect } from 'react';
import { Search, Tag, Package, HelpCircle, Layers } from 'lucide-react';
import { api } from '../../services/api';

export default function SearchHsn() {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [hsnList, setHsnList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHsn(query.trim(), selectedType);
  }, [selectedType]);

  const loadHsn = async (q, type = selectedType) => {
    setLoading(true);
    try {
      const typeParam = type === 'ALL' ? '' : type;
      const data = await api.searchHsn(q, typeParam);
      setHsnList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setHsnList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadHsn(query.trim(), selectedType);
  };

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '65vh' }}>
      <div style={{ marginBottom: '25px', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px' }}>
        <h2 style={{ fontSize: '1.6rem', color: '#18436B', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tag size={24} /> Search HSN / SAC Code
        </h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
          Official Master Directory of 22,600+ Harmonized System of Nomenclature (HSN) for Goods and Services Accounting Code (SAC).
        </p>
      </div>

      {/* Filter Tabs: ALL / GOODS / SERVICES */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {[
          { key: 'ALL', label: 'All Codes' },
          { key: 'GOODS', label: 'Goods (HSN - 21,900+)' },
          { key: 'SERVICES', label: 'Services (SAC - 680+)' }
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSelectedType(tab.key)}
            style={{
              padding: '7px 16px',
              fontSize: '13px',
              fontWeight: 600,
              borderRadius: '4px',
              border: selectedType === tab.key ? '1px solid #1E3A8A' : '1px solid #CBD5E1',
              background: selectedType === tab.key ? '#1E3A8A' : '#FFFFFF',
              color: selectedType === tab.key ? '#FFFFFF' : '#475569',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ maxWidth: '750px', marginBottom: '25px', padding: '20px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="text"
              placeholder="Search by code (e.g. 8471, 0801, 9983) or description keyword (e.g. machine, software, cashew)..."
              value={query}
              onChange={(e) => {
                const val = e.target.value;
                setQuery(val);
                loadHsn(val.trim(), selectedType);
              }}
              className="form-input"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0 20px' }}>
            <Search size={16} /> Search
          </button>
        </form>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="gov-table">
            <thead>
              <tr>
                <th>HSN / SAC Code</th>
                <th>Type</th>
                <th>Description</th>
                <th>Chapter</th>
                <th>GST Rate</th>
                <th>CGST + SGST</th>
                <th>IGST Rate</th>
              </tr>
            </thead>
            <tbody>
              {hsnList.length > 0 ? (
                hsnList.map((item) => (
                  <tr key={item.id || item.code}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#18436B', fontSize: '0.95rem' }}>
                      {item.code}
                    </td>
                    <td>
                      <span className={`badge ${item.type === 'GOODS' ? 'badge-info' : 'badge-navy'}`}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ maxWidth: '380px' }}>{item.description}</td>
                    <td>Ch. {item.chapter || item.code.substring(0, 2)}</td>
                    <td><strong style={{ color: '#059669', fontSize: '1rem' }}>{item.ratePercent}%</strong></td>
                    <td style={{ color: '#64748B' }}>{(item.ratePercent || 18) / 2}% + {(item.ratePercent || 18) / 2}%</td>
                    <td><strong style={{ color: '#18436B' }}>{item.ratePercent}%</strong></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                    {loading ? 'Searching live HSN database...' : 'No HSN/SAC codes found matching criteria.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
