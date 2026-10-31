import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PriceFeedService, LiveRatesCache } from '../domain/PriceFeedService';
import { RfqEngine } from '../domain/RfqEngine';
import { QuoteRepository } from '../domain/QuoteRepository';
import { ClientProfile, FlowType, UserRole, RfqQuote, SettlementRailOption } from '../domain/types';

export function useRfqDesk() {
  const [userRole, setUserRole] = useState<UserRole>('TRADER');
  const [userName, setUserName] = useState<string>('Alex Vance (Desk Head)');
  const [activeTab, setActiveTab] = useState<'rfq_desk' | 'matrix' | 'blotter' | 'settings'>('rfq_desk');

  // Clients & Tiers
  const clients = useMemo(() => QuoteRepository.getClients(), []);
  const [selectedClient, setSelectedClient] = useState<ClientProfile>(clients[0]);

  // Desk State
  const [flow, setFlow] = useState<FlowType>('fiat_to_crypto');
  const [sourceCode, setSourceCode] = useState<string>('PLN');
  const [targetCode, setTargetCode] = useState<string>('USDT');
  const [sourceAmount, setSourceAmount] = useState<number>(500_000);
  const [traderMarginBps, setTraderMarginBps] = useState<number>(0);
  const [customDeskSpreadBps, setCustomDeskSpreadBps] = useState<number | undefined>(undefined);
  const [customRates, setCustomRates] = useState<Record<string, number>>({});
  
  // Available rails & selected rail
  const availableRails = useMemo(() => {
    return QuoteRepository.getRailsForCurrency(flow === 'crypto_to_fiat' ? targetCode : sourceCode);
  }, [flow, sourceCode, targetCode]);
  const [selectedRail, setSelectedRail] = useState<SettlementRailOption>(availableRails[0] || QuoteRepository.getRailsForCurrency('PLN')[0]);

  // Keep rail in sync with currency
  useEffect(() => {
    if (availableRails.length > 0 && !availableRails.some(r => r.id === selectedRail.id)) {
      setSelectedRail(availableRails[0]);
    }
  }, [availableRails, selectedRail]);

  // Live Rates React Query (Polls every 30s)
  const { data: ratesCache, isFetching, refetch } = useQuery<LiveRatesCache>({
    queryKey: ['live_otc_rates'],
    queryFn: () => PriceFeedService.getLiveRates(false),
    refetchInterval: 30_000,
    staleTime: 25_000
  });

  // Countdown timer to next rate refresh
  const [secondsToNextRefresh, setSecondsToNextRefresh] = useState<number>(30);
  useEffect(() => {
    const timer = setInterval(() => {
      if (ratesCache) {
        const remaining = Math.max(0, Math.ceil((ratesCache.expiresAt.getTime() - Date.now()) / 1000));
        setSecondsToNextRefresh(remaining);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [ratesCache]);

  // Active Quote State
  const [activeQuote, setActiveQuote] = useState<RfqQuote | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [blotterQuotes, setBlotterQuotes] = useState<RfqQuote[]>(() => QuoteRepository.getAllQuotes());

  // Compute live quote on inputs change
  const liveSnapshot = useMemo(() => {
    if (!ratesCache) return null;
    return PriceFeedService.resolveCrossRate(sourceCode, targetCode, ratesCache, customRates);
  }, [sourceCode, targetCode, ratesCache, customRates]);

  // Recalculate quote
  useEffect(() => {
    if (!liveSnapshot) return;
    if (activeQuote && (activeQuote.status === 'FIRM' || activeQuote.status === 'ACCEPTED')) {
      // Don't auto-overwrite locked firm or accepted quotes
      return;
    }

    const q = RfqEngine.calculateRfq({
      quoteId: activeQuote?.id,
      client: selectedClient,
      flow,
      sourceCurrency: sourceCode,
      targetCurrency: targetCode,
      sourceAmount,
      rateSnapshot: liveSnapshot,
      rail: selectedRail,
      customDeskSpreadBps,
      traderMarginBps,
      userRole,
      userName,
      status: activeQuote?.status === 'DRAFT' ? 'DRAFT' : 'INDICATIVE'
    });

    setActiveQuote(q);
  }, [liveSnapshot, selectedClient, flow, sourceCode, targetCode, sourceAmount, selectedRail, customDeskSpreadBps, traderMarginBps, userRole, userName]);

  // Firm Quote countdown timer (30s)
  useEffect(() => {
    if (!activeQuote || activeQuote.status !== 'FIRM' || !activeQuote.expiresAt) return;

    const timer = setInterval(() => {
      const exp = new Date(activeQuote.expiresAt!).getTime();
      const diffSec = Math.max(0, Math.ceil((exp - Date.now()) / 1000));

      if (diffSec === 0) {
        const expired = { ...activeQuote, status: 'EXPIRED' as const, secondsRemaining: 0 };
        setActiveQuote(expired);
        QuoteRepository.saveQuote(expired, 'STATUS_CHANGE', userRole, userName, 'Firm quote expired after 30s without execution');
        setBlotterQuotes(QuoteRepository.getAllQuotes());
        clearInterval(timer);
      } else {
        setActiveQuote(prev => prev ? { ...prev, secondsRemaining: diffSec } : null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeQuote?.status, activeQuote?.expiresAt, userRole, userName]);

  // Actions
  const handleFlowChange = useCallback((newFlow: FlowType) => {
    setFlow(newFlow);
    if (newFlow === 'fiat_to_crypto') {
      setSourceCode('PLN');
      setTargetCode('USDT');
      setSourceAmount(500_000);
    } else if (newFlow === 'crypto_to_fiat') {
      setSourceCode('USDT');
      setTargetCode('EUR');
      setSourceAmount(100_000);
    } else if (newFlow === 'crypto_to_crypto') {
      setSourceCode('USDT');
      setTargetCode('BTC');
      setSourceAmount(100_000);
    } else {
      setSourceCode('EUR');
      setTargetCode('PLN');
      setSourceAmount(100_000);
    }
  }, []);

  const swapCurrencies = useCallback(() => {
    const prevSrc = sourceCode;
    const prevTgt = targetCode;
    setSourceCode(prevTgt);
    setTargetCode(prevSrc);
    if (flow === 'fiat_to_crypto') setFlow('crypto_to_fiat');
    else if (flow === 'crypto_to_fiat') setFlow('fiat_to_crypto');
  }, [sourceCode, targetCode, flow]);

  const lockFirmQuote = useCallback(() => {
    if (!activeQuote || !liveSnapshot) return;
    if (userRole !== 'TRADER' && userRole !== 'ADMIN') {
      alert('Only users with TRADER or ADMIN role can lock a firm executable quote.');
      return;
    }

    const firm = RfqEngine.calculateRfq({
      quoteId: activeQuote.id,
      client: selectedClient,
      flow,
      sourceCurrency: sourceCode,
      targetCurrency: targetCode,
      sourceAmount,
      rateSnapshot: liveSnapshot,
      rail: selectedRail,
      customDeskSpreadBps,
      traderMarginBps,
      userRole,
      userName,
      status: 'FIRM'
    });

    setActiveQuote(firm);
    QuoteRepository.saveQuote(firm, 'FIRM_LOCKED', userRole, userName, 'Trader locked firm quote with 30s execution window');
    setBlotterQuotes(QuoteRepository.getAllQuotes());
  }, [activeQuote, liveSnapshot, userRole, selectedClient, flow, sourceCode, targetCode, sourceAmount, selectedRail, customDeskSpreadBps, traderMarginBps, userName]);

  const markAccepted = useCallback(() => {
    if (!activeQuote) return;
    if (activeQuote.status !== 'FIRM') {
      alert('Only a FIRM locked quote within the 30-second window can be accepted.');
      return;
    }

    const accepted: RfqQuote = { ...activeQuote, status: 'ACCEPTED' };
    setActiveQuote(accepted);
    QuoteRepository.saveQuote(accepted, 'ACCEPTED', userRole, userName, 'Client confirmed trade execution. Moving to Settlement.');
    setBlotterQuotes(QuoteRepository.getAllQuotes());
  }, [activeQuote, userRole, userName]);

  const cancelQuote = useCallback(() => {
    if (!activeQuote) return;
    const cancelled: RfqQuote = { ...activeQuote, status: 'CANCELLED' };
    setActiveQuote(cancelled);
    QuoteRepository.saveQuote(cancelled, 'CANCELLED', userRole, userName, 'Quote was cancelled by desk operator.');
    setBlotterQuotes(QuoteRepository.getAllQuotes());
  }, [activeQuote, userRole, userName]);

  const saveDraft = useCallback(() => {
    if (!activeQuote) return;
    const draft: RfqQuote = { ...activeQuote, status: 'DRAFT' };
    setActiveQuote(draft);
    QuoteRepository.saveQuote(draft, 'CREATED', userRole, userName, 'Quote saved as draft.');
    setBlotterQuotes(QuoteRepository.getAllQuotes());
  }, [activeQuote, userRole, userName]);

  const copyQuoteToClipboard = useCallback(() => {
    if (!activeQuote) return;

    const expiryLine = activeQuote.status === 'FIRM' && activeQuote.secondsRemaining
      ? `Valid Until: ${new Date(activeQuote.expiresAt!).toLocaleTimeString()} (${activeQuote.secondsRemaining}s remaining)`
      : `Valid Until: ${new Date(Date.now() + 900_000).toLocaleTimeString()} (Indicative)`;

    const text = [
      `COINCASHY INSTITUTIONAL DESK — QUOTE ${activeQuote.id}`,
      `Generated: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${new Date().toLocaleTimeString()} IST`,
      expiryLine,
      ``,
      `Trade: ${activeQuote.side} ${activeQuote.targetCurrency} / SELL ${activeQuote.sourceCurrency}`,
      `You Send: ${activeQuote.sourceAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${activeQuote.sourceCurrency}`,
      `You Receive: ${activeQuote.clientNetPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${activeQuote.targetCurrency}`,
      `All-In Rate: 1 ${activeQuote.sourceCurrency} = ${activeQuote.finalClientRate.toFixed(8)} ${activeQuote.targetCurrency}`,
      ``,
      `Mid Rate: 1 ${activeQuote.sourceCurrency} = ${activeQuote.midMarketRate.toFixed(8)} ${activeQuote.targetCurrency}`,
      `Desk Spread: ${(activeQuote.deskSpreadBps / 100).toFixed(2)}%`,
      `Trader Margin: ${(activeQuote.traderMarginBps / 100).toFixed(2)}%`,
      `Settlement Fee: ${activeQuote.railFeeUsd > 0 ? `$${activeQuote.railFeeUsd} USD` : 'Included'}`,
      ``,
      `Settlement Rail: ${activeQuote.rail.name}`,
      `Estimated Delivery: ${activeQuote.deliveryEstimate}`,
      `Quote Status: ${activeQuote.status}`,
      ``,
      `This quote is ${activeQuote.status === 'FIRM' ? 'FIRM for immediate execution' : 'indicative and subject to market movement, compliance approval, and final settlement instructions.'}`
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopyFeedback('Quote copied to clipboard!');
    setTimeout(() => setCopyFeedback(null), 3000);
  }, [activeQuote]);

  const loadCountryIntoCalculator = useCallback((countryCode: string) => {
    setSourceCode(countryCode);
    setTargetCode('USDT');
    setFlow('fiat_to_crypto');
    setActiveTab('rfq_desk');
  }, []);

  return {
    userRole,
    setUserRole,
    userName,
    setUserName,
    activeTab,
    setActiveTab,
    clients,
    selectedClient,
    setSelectedClient,
    flow,
    setFlow: handleFlowChange,
    sourceCode,
    setSourceCode,
    targetCode,
    setTargetCode,
    sourceAmount,
    setSourceAmount,
    traderMarginBps,
    setTraderMarginBps,
    customDeskSpreadBps,
    setCustomDeskSpreadBps,
    customRates,
    setCustomRate: (code: string, rate: number) => setCustomRates(prev => ({ ...prev, [code]: rate })),
    availableRails,
    selectedRail,
    setSelectedRail,
    swapCurrencies,
    activeQuote,
    liveSnapshot,
    isRatesFetching: isFetching,
    secondsToNextRefresh,
    refetchRates: () => refetch(),
    lockFirmQuote,
    markAccepted,
    cancelQuote,
    saveDraft,
    copyQuoteToClipboard,
    copyFeedback,
    blotterQuotes,
    loadCountryIntoCalculator
  };
}
