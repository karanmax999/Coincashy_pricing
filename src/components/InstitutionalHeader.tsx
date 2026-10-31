import React from 'react';
import { ShieldCheck, RefreshCw, Layers, Table2, ListFilter, SlidersHorizontal, UserCheck } from 'lucide-react';
import { UserRole } from '../domain/types';

interface HeaderProps {
  userRole: UserRole;
  onRoleChange: (r: UserRole) => void;
  activeTab: 'rfq_desk' | 'matrix' | 'blotter' | 'settings';
  onTabChange: (t: 'rfq_desk' | 'matrix' | 'blotter' | 'settings') => void;
  secondsToNextRefresh: number;
  isRatesFetching: boolean;
  onRefreshRates: () => void;
}

export const InstitutionalHeader: React.FC<HeaderProps> = ({
  userRole, onRoleChange, activeTab, onTabChange, secondsToNextRefresh, isRatesFetching, onRefreshRates
}) => {
  return (
    <header className="header-bar" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--line)', marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'radial-gradient(circle, #3E63DD 0%, #0000FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(62,99,221,0.4)', flexShrink: 0 }}>
          <ShieldCheck size={22} color="#FFFFFF" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>COINCASHY</h1>
            <span style={{ fontSize: '0.68rem', padding: '2px 7px', background: 'rgba(226,184,102,0.15)', color: 'var(--gold)', border: '1px solid rgba(226,184,102,0.3)', borderRadius: '4px', fontWeight: 700 }}>OTC RFQ DESK</span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--dim)', margin: 0 }}>Institutional Multi-Asset Quoting & Execution System</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--vault-3)', padding: '4px', borderRadius: '10px', border: '1px solid var(--line)' }}>
        {[
          { id: 'rfq_desk' as const, label: 'RFQ Ticket', icon: Layers },
          { id: 'matrix' as const, label: '54-Country Matrix', icon: Table2 },
          { id: 'blotter' as const, label: 'Trade Blotter', icon: ListFilter },
          { id: 'settings' as const, label: 'Desk Tiers', icon: SlidersHorizontal }
        ].map(tab => {
          const Icon = tab.icon;
          const isAct = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius: '7px', border: 'none', background: isAct ? 'var(--vault-card)' : 'transparent', color: isAct ? '#FFF' : 'var(--dim)', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', transition: 'all 0.15s ease' }}
            >
              <Icon size={14} color={isAct ? 'var(--gold)' : 'currentColor'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--line)' }}>
          <UserCheck size={14} color="var(--gold)" />
          <span style={{ fontSize: '0.73rem', color: 'var(--dim)' }}>Role:</span>
          <select
            value={userRole}
            onChange={e => onRoleChange(e.target.value as UserRole)}
            style={{ background: 'transparent', border: 'none', color: '#FFF', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer', outline: 'none' }}
          >
            <option value="TRADER" style={{ background: '#111' }}>TRADER (Full Lock)</option>
            <option value="SALES" style={{ background: '#111' }}>SALES (Indicative)</option>
            <option value="COMPLIANCE" style={{ background: '#111' }}>COMPLIANCE</option>
            <option value="ADMIN" style={{ background: '#111' }}>ADMIN (Desk Head)</option>
          </select>
        </div>

        <button
          onClick={onRefreshRates}
          title="Frankfurter FX + CoinGecko Live Refresh"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--line)', color: 'var(--dim)', cursor: 'pointer', fontSize: '0.73rem' }}
        >
          <RefreshCw size={13} className={isRatesFetching ? 'animate-spin' : ''} color="var(--emerald)" />
          <span>Rates: <strong className="font-mono" style={{ color: '#FFF' }}>{secondsToNextRefresh}s</strong></span>
        </button>
      </div>
    </header>
  );
};
