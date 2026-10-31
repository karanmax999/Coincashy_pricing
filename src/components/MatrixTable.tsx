import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import { CountryConfig, LiquidityClass } from '../domain/types';

interface MatrixTableProps {
  countries: CountryConfig[];
  onSelectCountry?: (code: string) => void;
}

export const MatrixTable: React.FC<MatrixTableProps> = ({ countries, onSelectCountry }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return countries.filter(c => {
      const matchSearch = c.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchClass = selectedClass === 'ALL' || c.class === selectedClass;
      return matchSearch && matchClass;
    });
  }, [countries, searchTerm, selectedClass]);

  const classes: Array<'ALL' | LiquidityClass> = ['ALL', 'Major', 'Liquid', 'Emerging', 'Restricted'];

  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={15} color="var(--dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search country or currency..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ width: '100%', height: '42px', padding: '0 12px 0 34px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflowX: 'auto', maxWidth: '100%', paddingBottom: '2px' }}>
          <Filter size={14} color="var(--dim)" style={{ flexShrink: 0 }} />
          {classes.map(cls => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              style={{ padding: '6px 10px', height: '32px', borderRadius: '6px', border: '1px solid var(--line)', background: selectedClass === cls ? 'var(--blue)' : 'var(--vault-3)', color: '#FFF', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      <div className="table-scroll-container">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left', minWidth: '680px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line-strong)', color: 'var(--dim)', background: 'var(--vault-3)' }}>
              <th className="table-sticky-col" style={{ padding: '10px 8px' }}>Country</th>
              <th style={{ padding: '10px 8px' }}>Code</th>
              <th style={{ padding: '10px 8px' }}>Class</th>
              <th style={{ padding: '10px 8px' }}>Rate / USD</th>
              <th style={{ padding: '10px 8px' }}>&lt;$100K</th>
              <th style={{ padding: '10px 8px' }}>$100K–500K</th>
              <th style={{ padding: '10px 8px' }}>$500K–1M</th>
              <th style={{ padding: '10px 8px' }}>$1M–10M</th>
              <th style={{ padding: '10px 8px' }}>&gt;$10M</th>
              <th style={{ padding: '10px 8px' }}>Rail & Settlement</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr
                key={c.code}
                onClick={() => onSelectCountry && onSelectCountry(c.code)}
                style={{ borderBottom: '1px solid var(--line)', cursor: onSelectCountry ? 'pointer' : 'default', transition: 'background 0.15s ease' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td className="table-sticky-col" style={{ padding: '10px 8px', fontWeight: 600, color: '#FFF', whiteSpace: 'nowrap' }}>
                  <span style={{ marginRight: '6px' }}>{c.flag}</span>
                  {c.country}
                </td>
                <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--gold)', fontWeight: 600 }}>{c.code}</td>
                <td style={{ padding: '10px 8px' }}>
                  <span className={`badge badge-${c.class.toLowerCase()}`}>{c.class}</span>
                </td>
                <td className="font-mono" style={{ padding: '10px 8px' }}>
                  {c.perUsd !== null ? c.perUsd.toFixed(4) : <span style={{ color: 'var(--amber)' }}>LP Rate</span>}
                </td>
                {c.fiatToCryptoTiers.map((t: number, idx: number) => (
                  <td key={idx} className="font-mono" style={{ padding: '10px 8px', color: idx === 4 ? 'var(--emerald)' : 'var(--chalk)' }}>
                    {t.toFixed(2)}%
                  </td>
                ))}
                <td style={{ padding: '10px 8px', color: 'var(--dim)', fontSize: '0.75rem', minWidth: '150px' }}>
                  <strong>{c.rail}</strong>
                  <div style={{ color: 'var(--faint)' }}>{c.settlementTime}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
