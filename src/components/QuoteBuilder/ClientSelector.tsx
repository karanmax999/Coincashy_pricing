import React from 'react';
import { Building2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ClientProfile } from '../../domain/types';

interface ClientSelectorProps {
  clients: ClientProfile[];
  selectedClient: ClientProfile;
  onSelectClient: (c: ClientProfile) => void;
}

export const ClientSelector: React.FC<ClientSelectorProps> = ({ clients, selectedClient, onSelectClient }) => {
  return (
    <div className="glass-panel" style={{ padding: '14px 16px', marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Building2 size={15} color="var(--gold)" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--dim)', textTransform: 'uppercase' }}>
            Counterparty / Institutional Client
          </span>
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>
          Max Ticket: <strong className="font-mono" style={{ color: '#FFF' }}>${(selectedClient.maxTicketUsd / 1_000_000).toFixed(1)}M</strong>
        </div>
      </div>

      <select
        value={selectedClient.id}
        onChange={e => {
          const found = clients.find(c => c.id === e.target.value);
          if (found) onSelectClient(found);
        }}
        style={{ width: '100%', height: '42px', padding: '0 12px', background: 'var(--vault-3)', border: '1px solid var(--line-strong)', borderRadius: '8px', color: '#FFF', fontWeight: 600, fontSize: '0.85rem', outline: 'none', marginBottom: '8px' }}
      >
        {clients.map(c => (
          <option key={c.id} value={c.id} style={{ background: '#111' }}>
            [{c.clientCode}] {c.name} — {c.jurisdiction}
          </option>
        ))}
      </select>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.7rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '2px 6px', borderRadius: '4px', background: selectedClient.kycStatus === 'VERIFIED' ? 'rgba(48,164,108,0.15)' : 'rgba(247,107,21,0.15)', color: selectedClient.kycStatus === 'VERIFIED' ? 'var(--emerald)' : 'var(--amber)', fontWeight: 600 }}>
          {selectedClient.kycStatus === 'VERIFIED' ? <CheckCircle2 size={12} /> : <ShieldAlert size={12} />}
          KYC: {selectedClient.kycStatus}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '2px 6px', borderRadius: '4px', background: selectedClient.kybStatus === 'VERIFIED' ? 'rgba(48,164,108,0.15)' : 'rgba(235,70,70,0.15)', color: selectedClient.kybStatus === 'VERIFIED' ? 'var(--emerald)' : '#FF7070', fontWeight: 600 }}>
          KYB: {selectedClient.kybStatus}
        </span>
        <span style={{ padding: '2px 6px', borderRadius: '4px', background: selectedClient.riskLevel === 'LOW' ? 'rgba(62,99,221,0.15)' : 'rgba(247,107,21,0.15)', color: selectedClient.riskLevel === 'LOW' ? '#7090FF' : 'var(--amber)', fontWeight: 600 }}>
          Risk: {selectedClient.riskLevel}
        </span>
      </div>
    </div>
  );
};
