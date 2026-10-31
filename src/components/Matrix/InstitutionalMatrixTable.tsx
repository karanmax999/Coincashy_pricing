import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpRight } from 'lucide-react';
import { CountryConfig, LiquidityClass } from '../../domain/types';

interface MatrixProps {
  countries: CountryConfig[];
  onSelectCountry: (code: string) => void;
}

export const InstitutionalMatrixTable: React.FC<MatrixProps> = ({ countries, onSelectCountry }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');

  const filtered = useMemo(() => {
    return countries.filter(c => {
      const matchSearch = c.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.rail.toLowerCase().includes(searchTerm.toLowerCase());
      const matchClass = selectedClass === 'ALL' || c.class === selectedClass;
      return matchSearch && matchClass;
    });
  }, [countries, searchTerm, selectedClass]);

  const classes: Array<'ALL' | LiquidityClass> = ['ALL', 'Major', 'Liquid', 'Emerging', 'Restricted'];

  const getMinMaxTicket = (cls: LiquidityClass) => {
    switch (cls) {
      case 'Major': return '$10K / $50M';
      case 'Liquid': return '$25K / $20M';
      case 'Emerging': return '$50K / $5M';
      case 'Restricted': return '$50K / $2M';
    }
  };

  const getRiskBadge = (cls: LiquidityClass, notes: string) => {
    if (cls === 'Restricted' || notes.toLowerCase().includes('parallel')) {
      return { label: 'RESTRICTED', color: 'var(--amber)', bg: 'rgba(247,107,21,0.15)' };
    }
    if (cls === 'Emerging') {
      return { label: 'MEDIUM RISK', color: '#BA88FF', bg: 'rgba(142,78,198,0.15)' };
    }
    return { label: 'LOW RISK (G10)', color: 'var(--emerald)', bg: 'rgba(48,164,108,0.15)' };
  };

  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={15} color="var(--dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search country, currency, or rail..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ width: '100%', height: '40px', padding: '0 12px 0 34px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '8px', color: '#FFF', fontSize: '0.82rem', outline: 'none' }}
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
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left', minWidth: '940px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line-strong)', color: 'var(--dim)', background: 'var(--vault-3)' }}>
              <th className="table-sticky-col" style={{ padding: '10px 8px' }}>Country</th>
              <th style={{ padding: '10px 8px' }}>Code</th>
              <th style={{ padding: '10px 8px' }}>Category</th>
              <th style={{ padding: '10px 8px' }}>Min / Max Ticket</th>
              <th style={{ padding: '10px 8px' }}>&lt;$100K</th>
              <th style={{ padding: '10px 8px' }}>$100K–500K</th>
              <th style={{ padding: '10px 8px' }}>$500K–1M</th>
              <th style={{ padding: '10px 8px' }}>$1M–10M</th>
              <th style={{ padding: '10px 8px' }}>&gt;$10M</th>
              <th style={{ padding: '10px 8px' }}>Rail & Settlement</th>
              <th style={{ padding: '10px 8px' }}>Risk Status</th>
              <th style={{ padding: '10px 8px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => {
              const risk = getRiskBadge(c.class, c.notes);
              return (
                <tr
                  key={c.code}
                  style={{ borderBottom: '1px solid var(--line)', transition: 'background 0.15s ease' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td className="table-sticky-col" style={{ padding: '10px 8px', fontWeight: 700, color: '#FFF', whiteSpace: 'nowrap' }}>
                    <span style={{ marginRight: '6px' }}>{c.flag}</span>
                    {c.country}
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--gold)', fontWeight: 700 }}>{c.code}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <span className={`badge badge-${c.class.toLowerCase()}`}>{c.class}</span>
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--dim)' }}>
                    {getMinMaxTicket(c.class)}
                  </td>
                  {c.fiatToCryptoTiers.map((t: number, idx: number) => (
                    <td key={idx} className="font-mono" style={{ padding: '10px 8px', color: idx === 4 ? 'var(--emerald)' : 'var(--chalk)' }}>
                      {t.toFixed(2)}%
                    </td>
                  ))}
                  <td style={{ padding: '10px 8px', color: 'var(--dim)', fontSize: '0.74rem' }}>
                    <strong>{c.rail}</strong>
                    <div style={{ color: 'var(--faint)' }}>{c.settlementTime}</div>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: risk.bg, color: risk.color, fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {risk.label}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <button
                      onClick={() => onSelectCountry(c.code)}
                      style={{ padding: '5px 8px', background: 'var(--blue)', color: '#FFF', border: 'none', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <span>Load</span>
                      <ArrowUpRight size={12} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
