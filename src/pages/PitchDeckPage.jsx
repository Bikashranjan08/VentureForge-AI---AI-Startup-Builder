import React, { useState, useEffect } from 'react';
import { Presentation, Plus, Trash2, Save, Printer, ChevronLeft, ChevronRight, ArrowLeft, Eye, Edit3, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SupabaseService } from '../db/supabaseService';
import { runAIAnalysis } from '../services/aiService';

function buildDefaultSlides(selectedIdea, user, currentRoadmap) {
  const title = selectedIdea?.title || user?.startupName || 'VentureForge Startup';
  const pitch = selectedIdea?.pitch || user?.pitch || 'Solving a real-world problem with a scalable solution.';
  const audience = selectedIdea?.targetAudience || user?.targetMarket || 'Early adopters and target customers';
  const budget = selectedIdea?.estimatedCost || user?.fundingGoal || '₹1,50,000';
  const phases = currentRoadmap?.phases || [];

  return [
    { id: 1, tag: '01 • COVER', title, subtitle: selectedIdea?.domain || 'Startup Venture', bullets: [pitch, `Target: ${audience}`, `Initial Budget: ${budget}`] },
    { id: 2, tag: '02 • PROBLEM', title: 'The Core Problem', subtitle: 'Why existing solutions fall short', bullets: [`Key pain point faced by ${audience}.`, 'High friction, slow turnaround, or fragmented tools.', 'Clear demand for a simpler, affordable alternative.'] },
    { id: 3, tag: '03 • SOLUTION', title: 'Our Solution', subtitle: title, bullets: [pitch, 'Designed for rapid onboarding and measurable value.', 'Built lean to validate quickly with early adopters.'] },
    { id: 4, tag: '04 • PRODUCT', title: 'Product / Service', subtitle: 'How it works', bullets: ['Step 1: Simple customer onboarding & setup.', 'Step 2: Core value delivery workflow.', 'Step 3: Feedback loop & continuous improvement.'] },
    { id: 5, tag: '05 • MARKET', title: 'Market Opportunity', subtitle: 'Preliminary Market Scope', bullets: [`Primary Focus: ${audience}`, 'Growing digital adoption in target segment.', 'Note: Market size figures require independent validation.'] },
    { id: 6, tag: '06 • CUSTOMERS', title: 'Target Customers', subtitle: 'Ideal Customer Profile', bullets: [`Primary Segment: ${audience}`, 'Early adopters seeking cost-effective, fast results.', 'Accessible via direct outreach & community channels.'] },
    { id: 7, tag: '07 • BUSINESS MODEL', title: 'Business Model', subtitle: 'How we generate revenue', bullets: [selectedIdea?.revenueModel || 'Recurring subscription / direct sales.', 'Low initial overhead with scalable unit economics.', 'Focus on customer retention and referrals.'] },
    { id: 8, tag: '08 • COMPETITION', title: 'Competitor Analysis', subtitle: 'Our Positioning', bullets: ['Existing alternatives are either expensive or complex.', 'Our edge: faster setup, localized pricing, and focused UX.', 'See Competitive Analysis (Edge AI) on Roadmap for details.'] },
    { id: 9, tag: '09 • GROWTH', title: 'Marketing & Growth', subtitle: 'Go-To-Market Strategy', bullets: ['Phase 1: Direct pilot with 25–50 early customers.', 'Phase 2: Content, local partnerships & referral incentives.', 'Phase 3: Scalable digital acquisition channels.'] },
    { id: 10, tag: '10 • FINANCIALS', title: 'Financial Overview', subtitle: 'Assumptions & Budget', bullets: [`Estimated Initial Budget: ${budget}`, `Time to MVP: ${selectedIdea?.timeline || '2–4 Weeks'}`, 'Deterministic 12-month projections managed in Financial Planner.'] },
    {
      id: 11,
      tag: '11 • ROADMAP',
      title: 'Execution Roadmap',
      subtitle: '4-Phase Launch Plan',
      bullets: phases.length > 0
        ? phases.map((p) => `Phase ${p.phaseNumber}: ${p.title} (${p.duration}) — ${p.estimatedCost}`)
        : ['Phase 1: Validation', 'Phase 2: MVP Launch', 'Phase 3: Public Scale', 'Phase 4: Expansion'],
    },
    { id: 12, tag: '12 • TEAM', title: 'Founding Team', subtitle: 'Leadership & Execution', bullets: [`${user?.name || 'Founder'} — ${user?.role || 'Founder & Builder'}`, `Location: ${user?.location || 'India'}`, 'Focused on lean execution and customer feedback.'] },
    { id: 13, tag: '13 • CONTACT', title: 'Thank You', subtitle: "Let's Build Together", bullets: [`Startup: ${title}`, `Contact: ${user?.email || 'founder@startup.io'}`, 'Open to pilot partners, mentors, and early feedback.'] },
  ];
}

export default function PitchDeckPage() {
  const { selectedIdea, user, currentRoadmap, setActivePage, showToast } = useAuth();
  const [slides, setSlides] = useState(() => buildDefaultSlides(selectedIdea, user, currentRoadmap));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);

  useEffect(() => {
    setSlides(buildDefaultSlides(selectedIdea, user, currentRoadmap));
    setActiveIndex(0);
  }, [selectedIdea?.title]);

  const handleGenerateAI = async () => {
    setGeneratingAI(true);
    try {
      const res = await runAIAnalysis({
        projectId: selectedIdea?.id,
        module: 'business_analyst',
        startupData: {
          title: selectedIdea?.title,
          domain: selectedIdea?.domain,
          pitch: selectedIdea?.pitch,
          targetAudience: selectedIdea?.targetAudience,
          estimatedCost: selectedIdea?.estimatedCost,
          revenueModel: selectedIdea?.revenueModel,
          task: 'Provide detailed problem, solution, value proposition, and feasibility for this startup pitch deck.',
        },
        forceRefresh: true,
      });
      const d = res?.data;
      if (d) {
        setSlides((prev) =>
          prev.map((s) => {
            if (s.id === 2 && d.problem) return { ...s, bullets: [d.problem, `Target: ${selectedIdea?.targetAudience || 'Customers'}`] };
            if (s.id === 3 && d.solution) return { ...s, bullets: [d.solution, d.valueProposition || ''].filter(Boolean) };
            if (s.id === 4 && d.valueProposition) return { ...s, bullets: [d.valueProposition, d.summary || ''].filter(Boolean) };
            if (s.id === 8 && d.feasibilityNotes) return { ...s, bullets: [d.feasibilityNotes, d.disclaimer || 'Preliminary AI analysis.'] };
            return s;
          })
        );
        showToast('Pitch deck enriched with Edge AI insights!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate AI pitch deck.', 'error');
    } finally {
      setGeneratingAI(false);
    }
  };

  const currentSlide = slides[activeIndex] || slides[0];

  const updateSlide = (field, value) => {
    setSlides((prev) =>
      prev.map((s, idx) => (idx === activeIndex ? { ...s, [field]: value } : s))
    );
  };

  const addSlide = () => {
    const newSlide = {
      id: Date.now(),
      tag: `${String(slides.length + 1).padStart(2, '0')} • CUSTOM`,
      title: `New Slide ${slides.length + 1}`,
      subtitle: 'Key Takeaways',
      bullets: ['Add your main point here...', 'Add supporting detail...'],
    };
    setSlides((prev) => [...prev, newSlide]);
    setActiveIndex(slides.length);
  };

  const removeSlide = (idx) => {
    if (slides.length <= 1) {
      showToast('A pitch deck must have at least one slide.', 'error');
      return;
    }
    setSlides((prev) => prev.filter((_, i) => i !== idx));
    setActiveIndex((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const title = `${selectedIdea?.title || user?.startupName || 'Startup'} Pitch Deck`;
      if (selectedIdea?.id && SupabaseService.isReady()) {
        await SupabaseService.pitchDecks.save(selectedIdea.id, title, slides);
        showToast('Pitch deck saved to cloud!');
      } else {
        localStorage.setItem('vf_pitch_deck', JSON.stringify({ title, slides }));
        showToast('Pitch deck saved locally!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save pitch deck.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '1150px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-outline" onClick={() => setActivePage('roadmap')} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={16} /> Back to Roadmap
          </button>
          <Presentation size={24} color="#6366f1" />
          <h1 style={{ margin: 0, fontSize: '1.45rem' }}>Pitch Deck Builder</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleGenerateAI} disabled={generatingAI} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={16} /> {generatingAI ? 'Generating AI...' : 'AI Enrich Deck'}
          </button>
          <button className="btn btn-outline" onClick={() => setIsEditing((e) => !e)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {isEditing ? <Eye size={16} /> : <Edit3 size={16} />}
            {isEditing ? 'Preview Slide' : 'Edit Slide'}
          </button>
          <button className="btn btn-outline" onClick={addSlide} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus size={16} /> Add Slide
          </button>
          <button className="btn btn-outline" onClick={() => window.print()} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Printer size={16} /> Export PDF
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Deck'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '540px', overflowY: 'auto' }}>
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              onClick={() => setActiveIndex(idx)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.6rem 0.8rem',
                borderRadius: '8px',
                cursor: 'pointer',
                background: idx === activeIndex ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.03)',
                border: idx === activeIndex ? '1px solid #6366f1' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span style={{ fontSize: '0.85rem', fontWeight: idx === activeIndex ? 700 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {idx + 1}. {slide.title}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeSlide(idx);
                }}
                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                title="Remove slide"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* Gamma-style Visual Slide Card */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          color: '#f8fafc',
          border: '1px solid rgba(99,102,241,0.35)',
          borderRadius: '20px',
          padding: '2.25rem',
          minHeight: '460px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', color: '#a5b4fc', background: 'rgba(99,102,241,0.2)', padding: '0.3rem 0.75rem', borderRadius: '999px' }}>
                {currentSlide?.tag || `SLIDE ${activeIndex + 1}`}
              </span>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} disabled={activeIndex === 0} onClick={() => setActiveIndex((i) => i - 1)}>
                  <ChevronLeft size={16} />
                </button>
                <button className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} disabled={activeIndex === slides.length - 1} onClick={() => setActiveIndex((i) => i + 1)}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <input
                  type="text"
                  value={currentSlide?.title || ''}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  placeholder="Slide Title"
                  style={{ fontSize: '1.4rem', fontWeight: 700, padding: '0.6rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
                />
                <input
                  type="text"
                  value={currentSlide?.subtitle || ''}
                  onChange={(e) => updateSlide('subtitle', e.target.value)}
                  placeholder="Subtitle"
                  style={{ fontSize: '1rem', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: '#cbd5e1' }}
                />
                <textarea
                  rows={6}
                  value={(currentSlide?.bullets || []).join('\n')}
                  onChange={(e) => updateSlide('bullets', e.target.value.split('\n'))}
                  placeholder="One bullet point per line..."
                  style={{ fontSize: '0.95rem', lineHeight: 1.6, padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
                />
              </div>
            ) : (
              <div>
                <h2 style={{ fontSize: '2.1rem', fontWeight: 800, margin: '0 0 0.4rem 0', color: '#ffffff' }}>
                  {currentSlide?.title}
                </h2>
                {currentSlide?.subtitle && (
                  <p style={{ fontSize: '1.05rem', color: '#a5b4fc', margin: '0 0 1.5rem 0', fontWeight: 500 }}>
                    {currentSlide.subtitle}
                  </p>
                )}
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {(currentSlide?.bullets || []).filter(Boolean).map((point, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '0.9rem 1.1rem', fontSize: '1rem', lineHeight: 1.5 }}>
                      • {point}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.8rem', color: '#94a3b8' }}>
            <span>{selectedIdea?.title || user?.startupName || 'VentureForge AI'}</span>
            <span>Slide {activeIndex + 1} / {slides.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
