import React, { useState } from 'react';
import { FileText, Save, Printer, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SupabaseService } from '../db/supabaseService';

function buildReportSections(selectedIdea, user, currentRoadmap) {
  const title = selectedIdea?.title || user?.startupName || 'VentureForge Startup';
  const pitch = selectedIdea?.pitch || user?.pitch || 'Innovative startup solution.';
  const audience = selectedIdea?.targetAudience || user?.targetMarket || 'Target Customers';
  const budget = selectedIdea?.estimatedCost || user?.fundingGoal || '₹1,50,000';
  const phases = currentRoadmap?.phases || [];

  return [
    { title: '1. Executive Summary', body: `${title} aims to deliver: ${pitch} (Preliminary plan based on founder assumptions.)` },
    { title: '2. Business Idea', body: `${title} — Domain: ${selectedIdea?.domain || 'Technology / Services'}.` },
    { title: '3. Problem Statement', body: `Addresses key inefficiencies and pain points experienced by ${audience}.` },
    { title: '4. Proposed Solution', body: pitch },
    { title: '5. Product or Service Description', body: 'Core offering designed for rapid MVP validation and iterative customer feedback.' },
    { title: '6. Target Market', body: `Primary market: ${audience}. (Market size estimates require independent validation.)` },
    { title: '7. Customer Personas', body: `Early adopters within ${audience} seeking reliable, cost-effective solutions.` },
    { title: '8. Competitor Analysis', body: 'Positioning against existing local and digital alternatives through focused execution.' },
    { title: '9. Business Model', body: selectedIdea?.revenueModel || 'Direct sales / recurring subscription model.' },
    { title: '10. MVP Features', body: 'Core user onboarding, primary value delivery workflow, and feedback collection.' },
    {
      title: '11. Product Roadmap',
      body: phases.length > 0
        ? phases.map((p) => `Phase ${p.phaseNumber}: ${p.title} (${p.duration}) — ${p.objective}`).join('\n')
        : '4-phase execution plan from validation to scale.',
    },
    { title: '12. Marketing Strategy', body: 'Targeted digital outreach, community partnerships, and referral-led growth.' },
    { title: '13. Financial Plan', body: `Estimated initial budget: ${budget}. Deterministic projections are managed in the Financial Planning Engine (not guaranteed).` },
    { title: '14. Risk Analysis', body: 'Key risks include customer acquisition cost, execution timeline, and market validation.' },
    { title: '15. Launch Strategy', body: 'Soft launch with 25–50 pilot users, measure retention, then expand.' },
    { title: '16. Conclusion', body: `${title} is structured for lean validation and disciplined growth.` },
  ];
}

export default function ReportPage() {
  const { selectedIdea, user, currentRoadmap, setActivePage, showToast } = useAuth();
  const [sections] = useState(() => buildReportSections(selectedIdea, user, currentRoadmap));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const title = `${selectedIdea?.title || user?.startupName || 'Startup'} Business Report`;
      if (selectedIdea?.id && SupabaseService.isReady()) {
        await SupabaseService.reports.create(selectedIdea.id, title, { sections });
        showToast('Startup report saved to cloud!');
      } else {
        localStorage.setItem('vf_startup_report', JSON.stringify({ title, sections, savedAt: new Date().toISOString() }));
        showToast('Startup report saved locally!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save report.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-outline" onClick={() => setActivePage('roadmap')} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={16} /> Back to Roadmap
          </button>
          <FileText size={24} color="#6366f1" />
          <h1 style={{ margin: 0, fontSize: '1.6rem' }}>Startup Business Report</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button className="btn btn-outline" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Printer size={16} /> Export PDF
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Report'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {sections.map((sec) => (
          <div key={sec.title} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '1.25rem' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', color: '#a5b4fc' }}>{sec.title}</h3>
            <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6, opacity: 0.9 }}>{sec.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
