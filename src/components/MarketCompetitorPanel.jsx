import React, { useState } from 'react';
import { TrendingUp, Swords, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { runAIAnalysis } from '../services/aiService';

export default function MarketCompetitorPanel({ selectedIdea }) {
  const [compData, setCompData] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [loadingComp, setLoadingComp] = useState(false);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [errorComp, setErrorComp] = useState('');
  const [errorMarket, setErrorMarket] = useState('');

  const startupContext = {
    title: selectedIdea?.title || '',
    domain: selectedIdea?.domain || '',
    pitch: selectedIdea?.pitch || '',
    targetAudience: selectedIdea?.targetAudience || '',
    estimatedCost: selectedIdea?.estimatedCost || '',
  };

  const fetchCompetitive = async (forceRefresh = false) => {
    setLoadingComp(true);
    setErrorComp('');
    try {
      const res = await runAIAnalysis({
        projectId: selectedIdea?.id,
        module: 'business_analyst',
        startupData: {
          ...startupContext,
          focus: 'Analyze real-world existing startups/competitors in this space, their journey, strengths, and gaps. Do not invent unverified metrics.',
        },
        forceRefresh,
      });
      setCompData(res?.data || null);
    } catch (err) {
      setErrorComp(err.message || 'Failed to load competitive analysis. Please sign in and ensure Edge Function is deployed.');
    } finally {
      setLoadingComp(false);
    }
  };

  const fetchMarket = async (forceRefresh = false) => {
    setLoadingMarket(true);
    setErrorMarket('');
    try {
      const res = await runAIAnalysis({
        projectId: selectedIdea?.id,
        module: 'market_analyst',
        startupData: {
          ...startupContext,
          focus: 'Analyze market demand, target segments, growth drivers, and success possibility. Clearly mark estimates as preliminary.',
        },
        forceRefresh,
      });
      setMarketData(res?.data || null);
    } catch (err) {
      setErrorMarket(err.message || 'Failed to load market analysis. Please sign in and ensure Edge Function is deployed.');
    } finally {
      setLoadingMarket(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginTop: '1.5rem' }}>
      {/* Competitive Analysis */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Swords size={20} color="#ec4899" />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Competitive Analysis (Edge AI)</h3>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => fetchCompetitive(Boolean(compData))}
            disabled={loadingComp}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', padding: '0.45rem 0.8rem' }}
          >
            {compData ? <RefreshCw size={14} /> : <Sparkles size={14} />}
            {loadingComp ? 'Analyzing...' : compData ? 'Regenerate' : 'Analyze Competitors'}
          </button>
        </div>

        {errorComp && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
            <AlertCircle size={16} /> <span>{errorComp}</span>
          </div>
        )}

        {!compData && !loadingComp && !errorComp && (
          <p style={{ fontSize: '0.9rem', opacity: 0.75, margin: 0 }}>
            Click <strong>Analyze Competitors</strong> to fetch real-time Edge AI analysis of existing startups, their journey, and positioning. No demo or fake data is shown.
          </p>
        )}

        {compData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', lineHeight: 1.55 }}>
            {compData.summary && <div><strong>Summary:</strong> {compData.summary}</div>}
            {compData.valueProposition && <div><strong>Differentiation:</strong> {compData.valueProposition}</div>}
            {compData.feasibilityNotes && <div><strong>Competitive Notes:</strong> {compData.feasibilityNotes}</div>}
            <div style={{ fontSize: '0.78rem', opacity: 0.65, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.5rem' }}>
              {compData.disclaimer || 'Preliminary AI research. Independently verify competitor metrics before making business decisions.'}
            </div>
          </div>
        )}
      </div>

      {/* Market Size & Growth Possibility */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} color="#10b981" />
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Market Size & Growth (Edge AI)</h3>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => fetchMarket(Boolean(marketData))}
            disabled={loadingMarket}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', padding: '0.45rem 0.8rem' }}
          >
            {marketData ? <RefreshCw size={14} /> : <Sparkles size={14} />}
            {loadingMarket ? 'Analyzing...' : marketData ? 'Regenerate' : 'Analyze Market'}
          </button>
        </div>

        {errorMarket && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
            <AlertCircle size={16} /> <span>{errorMarket}</span>
          </div>
        )}

        {!marketData && !loadingMarket && !errorMarket && (
          <p style={{ fontSize: '0.9rem', opacity: 0.75, margin: 0 }}>
            Click <strong>Analyze Market</strong> to fetch Edge AI insights on market demand, target segments, and growth possibility. No demo or fake data is shown.
          </p>
        )}

        {marketData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', lineHeight: 1.55 }}>
            {marketData.marketOverview && <div><strong>Market Overview:</strong> {marketData.marketOverview}</div>}
            {Array.isArray(marketData.segments) && marketData.segments.length > 0 && (
              <div>
                <strong>Key Segments:</strong>{' '}
                {marketData.segments
                  .map((s) => (typeof s === 'string' ? s : s.name || s.segment || s.title || Object.values(s).join(' — ')))
                  .join(', ')}
              </div>
            )}
            {Array.isArray(marketData.trends) && marketData.trends.length > 0 && (
              <div><strong>Growth Trends:</strong> {marketData.trends.join(', ')}</div>
            )}
            {Array.isArray(marketData.assumptionsToValidate) && marketData.assumptionsToValidate.length > 0 && (
              <div><strong>Assumptions to Validate:</strong> {marketData.assumptionsToValidate.join(', ')}</div>
            )}
            <div style={{ fontSize: '0.78rem', opacity: 0.65, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.5rem' }}>
              {marketData.disclaimer || 'Preliminary AI estimate. Requires independent market validation.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
