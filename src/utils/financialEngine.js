/**
 * Deterministic Financial Planning Engine for VentureForge AI
 * All calculations are performed deterministically in JavaScript (never by LLM).
 */

export const DEFAULT_FINANCIAL_ASSUMPTIONS = {
  initialInvestment: 150000,
  monthlyFixedCosts: 25000,
  variableCostPerUnit: 200,
  pricePerUnit: 600,
  expectedMonthlyUnits: 100,
  monthlyGrowthRatePct: 8,
};

export function calculateScenario(assumptions, volumeMultiplier = 1, label = 'Moderate') {
  const initialInvestment = Math.max(0, Number(assumptions.initialInvestment) || 0);
  const monthlyFixedCosts = Math.max(0, Number(assumptions.monthlyFixedCosts) || 0);
  const variableCostPerUnit = Math.max(0, Number(assumptions.variableCostPerUnit) || 0);
  const pricePerUnit = Math.max(0, Number(assumptions.pricePerUnit) || 0);
  const baseUnits = Math.max(0, Math.round((Number(assumptions.expectedMonthlyUnits) || 0) * volumeMultiplier));
  const growthRate = Math.max(0, Math.min(100, Number(assumptions.monthlyGrowthRatePct) || 0)) / 100;

  const contributionMarginPerUnit = pricePerUnit - variableCostPerUnit;
  const breakEvenUnitsPerMonth =
    contributionMarginPerUnit > 0 ? Math.ceil(monthlyFixedCosts / contributionMarginPerUnit) : null;

  let cumulativeCashFlow = -initialInvestment;
  let breakEvenMonth = null;
  const monthlyProjections = [];

  for (let month = 1; month <= 12; month++) {
    const units = Math.round(baseUnits * Math.pow(1 + growthRate, month - 1));
    const revenue = units * pricePerUnit;
    const variableCosts = units * variableCostPerUnit;
    const grossProfit = revenue - variableCosts;
    const operatingProfit = grossProfit - monthlyFixedCosts;
    cumulativeCashFlow += operatingProfit;

    if (breakEvenMonth === null && cumulativeCashFlow >= 0) {
      breakEvenMonth = month;
    }

    monthlyProjections.push({
      month,
      units,
      revenue,
      variableCosts,
      fixedCosts: monthlyFixedCosts,
      grossProfit,
      operatingProfit,
      cumulativeCashFlow,
    });
  }

  const totalAnnualRevenue = monthlyProjections.reduce((sum, m) => sum + m.revenue, 0);
  const totalAnnualGrossProfit = monthlyProjections.reduce((sum, m) => sum + m.grossProfit, 0);
  const totalAnnualOperatingProfit = monthlyProjections.reduce((sum, m) => sum + m.operatingProfit, 0);

  return {
    label,
    volumeMultiplier,
    contributionMarginPerUnit,
    breakEvenUnitsPerMonth,
    breakEvenMonth,
    totalAnnualRevenue,
    totalAnnualGrossProfit,
    totalAnnualOperatingProfit,
    endingCashFlow: cumulativeCashFlow,
    monthlyProjections,
  };
}

export function generateFinancialScenarios(assumptions) {
  return {
    conservative: calculateScenario(assumptions, 0.7, 'Conservative'),
    moderate: calculateScenario(assumptions, 1.0, 'Moderate'),
    optimistic: calculateScenario(assumptions, 1.4, 'Optimistic'),
    disclaimer: 'Deterministic projections based on user-provided assumptions. Not guaranteed financial results.',
  };
}
