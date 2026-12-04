import React, { useState, useMemo } from 'react';
import { Calculator, Save, AlertTriangle } from 'lucide-react';
import { DEFAULT_FINANCIAL_ASSUMPTIONS, generateFinancialScenarios } from '../utils/financialEngine';
import { SupabaseService } from '../db/supabaseService';
import { useAuth } from '../context/AuthContext';

const formatINR = (val) => {
  if (val === null || val === undefined || isNaN(val)) return 'N/A';
  const sign = val < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(val)).toLocaleString('en-IN')}`;
};

export default function FinancialPlanner({ projectId }) {
  const { showToast } = useAuth();
  const [assumptions, setAssumptions] = useState(DEFAULT_FINANCIAL_ASSUMPTIONS);
  const [activeScenario, setActiveScenario] = useState('moderate');
  const [saving, setSaving] = useState(false);

  const scenarios = useMemo(() => generateFinancialScenarios(assumptions), [assumptions]);
  const current = scenarios[activeScenario];

  const handleChange = (field, value) => {
    setAssumptions((prev) => ({ ...prev, [field]: Number(value) || 0 }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (projectId && SupabaseService.isReady()) {
        await SupabaseService.financials.save(projectId, {
          pricing: { pricePerUnit: assumptions.pricePerUnit },
          costs: {
            initialInvestment: assumptions.initialInvestment,
            monthlyFixedCosts: assumptions.monthlyFixedCosts,
            variableCostPerUnit: assumptions.variableCostPerUnit,
          },
          revenue_assumptions: {
            expectedMonthlyUnits: assumptions.expectedMonthlyUnits,
            monthlyGrowthRatePct: assumptions.monthlyGrowthRatePct,
          },
          scenarios,
        });
        showToast('Financial model saved to cloud!');
      } else {
        localStorage.setItem(`vf_financial_${projectId || 'default'}`, JSON.stringify({ assumptions, scenarios }));
        showToast('Financial model saved locally!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save financial model.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '1.5rem', marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Calculator size={20} color="#6366f1" />
          <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Financial Planning Engine (Deterministic)</h3>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Financial Model'}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.9rem', background: 'rgba(245,158,11,0.1)', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', color: '#fbbf24' }}>
        <AlertTriangle size={16} />
        <span>{scenarios.disclaimer}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { key: 'initialInvestment', label: 'Initial Investment (₹)' },
          { key: 'monthlyFixedCosts', label: 'Monthly Fixed Costs (₹)' },
          { key: 'variableCostPerUnit', label: 'Variable Cost / Unit (₹)' },
          { key: 'pricePerUnit', label: 'Price / Unit (₹)' },
          { key: 'expectedMonthlyUnits', label: 'Expected Monthly Units' },
          { key: 'monthlyGrowthRatePct', label: 'Monthly Growth (%)' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label style={{ display: 'block', fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.3rem' }}>{label}</label>
            <input
              type="number"
              min="0"
              value={assumptions[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.25)', color: '#fff' }}
            />
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        {['conservative', 'moderate', 'optimistic'].map((key) => (
          <button
            key={key}
            className={`btn ${activeScenario === key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveScenario(key)}
            style={{ textTransform: 'capitalize' }}
          >
            {key}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>12-Month Revenue</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatINR(current.totalAnnualRevenue)}</div>
        </div>
        <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>12-Month Gross Profit</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatINR(current.totalAnnualGrossProfit)}</div>
        </div>
        <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>12-Month Operating Profit</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{formatINR(current.totalAnnualOperatingProfit)}</div>
        </div>
        <div style={{ padding: '1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Break-Even</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {current.breakEvenUnitsPerMonth ? `${current.breakEvenUnitsPerMonth} units/mo` : 'N/A'}
            {current.breakEvenMonth ? ` (Month ${current.breakEvenMonth})` : ' (>12 mos)'}
          </div>
        </div>
      </div>
    </div>
  );
}
