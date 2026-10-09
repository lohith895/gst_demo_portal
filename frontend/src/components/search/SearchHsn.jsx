import React, { useState, useEffect } from 'react';
import { Search, Tag, Package, HelpCircle } from 'lucide-react';
import { api } from '../../services/api';

export default function SearchHsn() {
  const [query, setQuery] = useState('');
  const [hsnList, setHsnList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHsn('');
  }, []);

  const loadHsn = async (q) => {
    setLoading(true);
    try {
      const data = await api.searchHsn(q);
      setHsnList(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadHsn(query.trim());
  };

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '65vh' }}>
      <div style={{ marginBottom: '25px', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px' }}>
        <h2 style={{ fontSize: '1.6rem', color: '#18436B', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tag size={24} /> Search HSN / SAC Code
        </h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
          Directory of Harmonized System of Nomenclature (HSN) for Goods and Services Accounting Code (SAC).
        </p>
      </div>

      <div className="card" style={{ maxWidth: '750px', marginBottom: '25px', padding: '20px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="text"
              placeholder="Search by 4-digit code (e.g. 8471, 998313) or description keyword (computer, consulting)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.length >= 2 || e.target.value === '') {
                  loadHsn(e.target.value);
                }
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
                  <tr key={item.code}>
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
                    <td style={{ color: '#64748B' }}>{item.ratePercent / 2}% + {item.ratePercent / 2}%</td>
                    <td><strong style={{ color: '#18436B' }}>{item.ratePercent}%</strong></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                    {loading ? 'Searching HSN directory...' : 'No HSN/SAC codes found matching criteria.'}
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
