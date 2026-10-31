import React, { useState } from 'react';
import { History, Eye, Search } from 'lucide-react';
import { RfqQuote, QuoteStatus } from '../../domain/types';
import { AuditLogModal } from './AuditLogModal';

interface BlotterProps {
  quotes: RfqQuote[];
  onSelectQuote?: (q: RfqQuote) => void;
}

export const QuoteBlotterTable: React.FC<BlotterProps> = ({ quotes }) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [auditQuoteId, setAuditQuoteId] = useState<string | null>(null);

  const statuses: Array<'ALL' | QuoteStatus> = ['ALL', 'FIRM', 'INDICATIVE', 'ACCEPTED', 'EXPIRED', 'DRAFT', 'CANCELLED'];

  const filtered = quotes.filter(q => {
    const matchStatus = filterStatus === 'ALL' || q.status === filterStatus;
    const matchSearch = q.id.toLowerCase().includes(search.toLowerCase()) ||
      q.client.name.toLowerCase().includes(search.toLowerCase()) ||
      q.pair.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FFF' }}>Institutional Trade Blotter</h2>
          <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', background: 'var(--vault-4)', color: 'var(--dim)', border: '1px solid var(--line)' }}>
            {quotes.length} Total Quotes
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '200px' }}>
            <Search size={14} color="var(--dim)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Filter blotter..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', height: '34px', padding: '0 8px 0 28px', background: 'var(--vault-3)', border: '1px solid var(--line)', borderRadius: '6px', color: '#FFF', fontSize: '0.78rem', outline: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '4px', overflowX: 'auto' }}>
            {statuses.map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{ padding: '6px 9px', borderRadius: '6px', border: '1px solid var(--line)', background: filterStatus === st ? 'var(--blue)' : 'var(--vault-3)', color: '#FFF', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' }}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => setAuditQuoteId('ALL')}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', borderRadius: '6px', background: 'var(--vault-4)', border: '1px solid var(--line)', color: 'var(--gold)', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
          >
            <History size={13} />
            Global Logs
          </button>
        </div>
      </div>

      <div className="table-scroll-container">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line-strong)', color: 'var(--dim)', background: 'var(--vault-3)' }}>
              <th className="table-sticky-col" style={{ padding: '10px 8px' }}>Quote ID</th>
              <th style={{ padding: '10px 8px' }}>Counterparty</th>
              <th style={{ padding: '10px 8px' }}>Pair & Side</th>
              <th style={{ padding: '10px 8px' }}>Notional USD</th>
              <th style={{ padding: '10px 8px' }}>Sent Amount</th>
              <th style={{ padding: '10px 8px' }}>Client Net Payout</th>
              <th style={{ padding: '10px 8px' }}>All-In Rate</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
              <th style={{ padding: '10px 8px' }}>Audit</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--dim)' }}>
                  No quotes found matching this filter.
                </td>
              </tr>
            ) : (
              filtered.map(q => (
                <tr key={q.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td className="table-sticky-col font-mono" style={{ padding: '10px 8px', color: 'var(--gold)', fontWeight: 700 }}>
                    {q.id}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#FFF', fontWeight: 600 }}>
                    {q.client.name}
                    <div style={{ fontSize: '0.68rem', color: 'var(--dim)' }}>{q.client.jurisdiction}</div>
                  </td>
                  <td style={{ padding: '10px 8px', color: '#FFF' }}>
                    <span style={{ fontSize: '0.7rem', padding: '2px 5px', borderRadius: '4px', background: q.side === 'BUY' ? 'rgba(48,164,108,0.2)' : 'rgba(62,99,221,0.2)', color: q.side === 'BUY' ? 'var(--emerald)' : '#7090FF', fontWeight: 700, marginRight: '4px' }}>
                      {q.side}
                    </span>
                    <strong>{q.pair}</strong>
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--chalk)' }}>
                    ${Math.round(q.notionalUsd).toLocaleString()}
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px' }}>
                    {q.sourceAmount.toLocaleString()} {q.sourceCurrency}
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--emerald)', fontWeight: 700 }}>
                    {q.clientNetPayout.toLocaleString(undefined, { maximumFractionDigits: 4 })} {q.targetCurrency}
                  </td>
                  <td className="font-mono" style={{ padding: '10px 8px', color: 'var(--dim)' }}>
                    {q.finalClientRate.toFixed(6)}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, background: q.status === 'FIRM' ? 'rgba(226,184,102,0.2)' : q.status === 'ACCEPTED' ? 'rgba(48,164,108,0.2)' : 'rgba(255,255,255,0.08)', color: q.status === 'FIRM' ? 'var(--gold)' : q.status === 'ACCEPTED' ? 'var(--emerald)' : 'var(--chalk)' }}>
                      {q.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <button
                      onClick={() => setAuditQuoteId(q.id)}
                      title="Inspect Audit Log"
                      style={{ padding: '4px 8px', background: 'var(--vault-4)', border: '1px solid var(--line)', borderRadius: '4px', color: 'var(--dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem' }}
                    >
                      <Eye size={12} />
                      Log
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AuditLogModal
        quoteId={auditQuoteId}
        onClose={() => setAuditQuoteId(null)}
      />
    </div>
  );
};
