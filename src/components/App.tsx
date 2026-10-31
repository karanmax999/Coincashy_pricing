import React from 'react';
import { useRfqDesk } from '../hooks/useRfqDesk';
import { InstitutionalHeader } from './InstitutionalHeader';
import { ClientSelector } from './QuoteBuilder/ClientSelector';
import { FlowSelector } from './FlowSelector';
import { CurrencyPair } from './CurrencyPair';
import { AmountInput } from './AmountInput';
import { TierProgress } from './TierProgress';
import { RailSelector } from './QuoteBuilder/RailSelector';
import { TraderAdjustments } from './QuoteBuilder/TraderAdjustments';
import { ComplianceWarnings } from './QuoteBuilder/ComplianceWarnings';
import { BuilderActions } from './QuoteBuilder/BuilderActions';
import { LiveTicketHeader } from './QuoteTicket/LiveTicketHeader';
import { TicketPayoutDisplay } from './QuoteTicket/TicketPayoutDisplay';
import { TicketWaterfallBreakdown } from './QuoteTicket/TicketWaterfallBreakdown';
import { TicketMetadata } from './QuoteTicket/TicketMetadata';
import { TicketActions } from './QuoteTicket/TicketActions';
import { QuoteBlotterTable } from './QuoteBlotter/QuoteBlotterTable';
import { InstitutionalMatrixTable } from './Matrix/InstitutionalMatrixTable';
import { TierSettingsModal } from './Settings/TierSettingsModal';
import { COUNTRIES, CRYPTO_ASSETS } from '../data/countryData';

export const App: React.FC = () => {
  const desk = useRfqDesk();
  const quote = desk.activeQuote;

  return (
    <div className="desk-container">
      <InstitutionalHeader
        userRole={desk.userRole}
        onRoleChange={desk.setUserRole}
        activeTab={desk.activeTab}
        onTabChange={desk.setActiveTab}
        secondsToNextRefresh={desk.secondsToNextRefresh}
        isRatesFetching={desk.isRatesFetching}
        onRefreshRates={desk.refetchRates}
      />

      {desk.activeTab === 'rfq_desk' && quote && (
        <div className="rfq-grid">
          {/* Left Column: Quote Builder */}
          <section>
            <ClientSelector
              clients={desk.clients}
              selectedClient={desk.selectedClient}
              onSelectClient={desk.setSelectedClient}
            />

            <FlowSelector
              flow={desk.flow}
              onSelect={desk.setFlow}
            />

            <CurrencyPair
              flow={desk.flow}
              sourceCode={desk.sourceCode}
              targetCode={desk.targetCode}
              countries={COUNTRIES}
              cryptoAssets={CRYPTO_ASSETS}
              onSourceChange={desk.setSourceCode}
              onTargetChange={desk.setTargetCode}
              onSwap={desk.swapCurrencies}
            />

            <AmountInput
              amount={desk.sourceAmount}
              sourceCurrency={desk.sourceCode}
              notionalUsd={quote.notionalUsd}
              onChange={desk.setSourceAmount}
            />

            <TierProgress
              quote={{
                flow: quote.flow,
                sourceAmount: quote.sourceAmount,
                sourceCurrency: quote.sourceCurrency,
                targetCurrency: quote.targetCurrency,
                sourceRateUsd: desk.liveSnapshot?.sourceUsdRate ?? 1,
                targetRateUsd: desk.liveSnapshot?.targetUsdRate ?? 1,
                notionalUsd: quote.notionalUsd,
                tierIndex: quote.tier.tierIndex as any,
                tierLabel: quote.tier.label,
                baseFeePercent: quote.deskSpreadBps / 100,
                basisPointsAdj: quote.traderMarginBps,
                effectiveFeePercent: quote.allInFeePercent,
                midExchangeRate: quote.midMarketRate,
                effectiveExchangeRate: quote.finalClientRate,
                grossTargetAmount: quote.targetAmount,
                feeAmountTarget: (quote.targetAmount * (quote.allInFeePercent / 100)),
                feeAmountUsd: quote.deskExpectedRevUsd,
                netTargetAmount: quote.clientNetPayout,
                rail: quote.rail.name,
                settlementTime: quote.deliveryEstimate,
                notes: '',
                governingClass: 'Major'
              }}
            />

            <RailSelector
              availableRails={desk.availableRails}
              selectedRail={desk.selectedRail}
              onSelectRail={desk.setSelectedRail}
            />

            <TraderAdjustments
              userRole={desk.userRole}
              deskSpreadBps={quote.deskSpreadBps}
              traderMarginBps={desk.traderMarginBps}
              onMarginChange={desk.setTraderMarginBps}
              requiresManagerApproval={quote.requiresManagerApproval}
            />

            <ComplianceWarnings flags={quote.complianceFlags} />

            <BuilderActions
              userRole={desk.userRole}
              copyFeedback={desk.copyFeedback}
              onSaveDraft={desk.saveDraft}
              onRequestFirm={desk.lockFirmQuote}
              onCopyQuote={desk.copyQuoteToClipboard}
              hasBlockingCompliance={quote.complianceFlags.some(f => f.severity === 'BLOCKING')}
            />
          </section>

          {/* Right Column: Live Quote Ticket */}
          <section className="glass-panel" style={{ padding: '20px', background: 'var(--vault-2)', position: 'sticky', top: '16px' }}>
            <LiveTicketHeader quote={quote} />
            <TicketPayoutDisplay quote={quote} />
            <TicketWaterfallBreakdown quote={quote} />
            <TicketMetadata quote={quote} />
            <TicketActions
              quote={quote}
              userRole={desk.userRole}
              copyFeedback={desk.copyFeedback}
              onCopyQuote={desk.copyQuoteToClipboard}
              onRefreshRate={desk.refetchRates}
              onLockFirm={desk.lockFirmQuote}
              onMarkAccepted={desk.markAccepted}
              onCancel={desk.cancelQuote}
            />
          </section>
        </div>
      )}

      {desk.activeTab === 'matrix' && (
        <InstitutionalMatrixTable
          countries={COUNTRIES}
          onSelectCountry={desk.loadCountryIntoCalculator}
        />
      )}

      {desk.activeTab === 'blotter' && (
        <QuoteBlotterTable
          quotes={desk.blotterQuotes}
        />
      )}

      {desk.activeTab === 'settings' && (
        <TierSettingsModal
          userRole={desk.userRole}
          userName={desk.userName}
        />
      )}
    </div>
  );
};
