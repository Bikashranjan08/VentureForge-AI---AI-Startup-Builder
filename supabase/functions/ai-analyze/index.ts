import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MODULE_PROMPTS: Record<string, string> = {
  business_ideas: 'Generate 3 practical startup business ideas based on user interests, skills, budget, and location. Return JSON: { ideas: [{ title, domain, pitch, suitability, targetAudience, estimatedCost, revenueModel, challenges }] }.',
  business_analyst: 'Analyze the startup idea: problem, solution, value proposition, and feasibility. Label estimates clearly. Return JSON: { summary, problem, solution, valueProposition, feasibilityNotes, disclaimer }.',
  market_analyst: 'Provide preliminary market research: target market segments, trends, and key assumptions requiring validation. Do not invent verified statistics. Return JSON: { marketOverview, segments, trends, assumptionsToValidate, disclaimer }.',
  customer_persona: 'Generate 2-3 realistic customer personas. Return JSON: { personas: [{ name, demographics, painPoints, motivations, channels }] }.',
  business_model: 'Create a Lean Canvas / Business Model. Return JSON: { keyPartners, keyActivities, valuePropositions, customerRelationships, channels, customerSegments, costStructure, revenueStreams }.',
  mvp_planner: 'Define an MVP plan with core features, nice-to-have features, and tech/ops stack. Return JSON: { mvpGoal, coreFeatures, futureFeatures, suggestedStack, timelineEstimate }.',
  marketing_strategy: 'Create a practical go-to-market and growth strategy. Return JSON: { positioning, acquisitionChannels, launchTactics, retentionIdeas }.',
  financial_assumptions: 'Suggest reasonable initial financial assumptions (never guaranteed). Return JSON: { initialInvestment, monthlyFixedCosts, variableCostPerUnit, pricePerUnit, expectedMonthlyUnits, notes }.',
  risk_analysis: 'Identify top startup risks and mitigations. Return JSON: { risks: [{ category, risk, severity, mitigation }] }.',
  startup_roadmap: 'Create a 4-phase startup roadmap tailored to this idea. Return JSON: { phases: [{ phaseNumber, title, duration, objective, keyMilestones, estimatedCost }] }.',
  startup_report: 'Synthesize a concise executive summary and launch conclusion for the startup report. Return JSON: { executiveSummary, launchStrategy, conclusion }.',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { module, startupData } = await req.json();
    if (!module || !MODULE_PROMPTS[module]) {
      return new Response(JSON.stringify({ error: 'Invalid or missing analysis module' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const llmApiKey = Deno.env.get('LLM_API_KEY');
    if (!llmApiKey) {
      return new Response(
        JSON.stringify({ error: 'LLM_API_KEY secret is not configured on Supabase Edge Functions.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isGroqKey = llmApiKey.startsWith('gsk_');
    const llmApiUrl = isGroqKey
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : (Deno.env.get('LLM_API_URL') || 'https://api.openai.com/v1/chat/completions');
    const llmModel = isGroqKey
      ? 'openai/gpt-oss-120b'
      : (Deno.env.get('LLM_MODEL') || 'gpt-4o-mini');

    const systemPrompt =
      'You are VentureForge AI, a startup planning assistant. Always respond with valid JSON only. Never invent verified market statistics, competitor revenue, or guaranteed financial outcomes; clearly mark estimates as preliminary.';

    const llmResponse = await fetch(llmApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${llmApiKey}`,
      },
      body: JSON.stringify({
        model: llmModel,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${MODULE_PROMPTS[module]}\n\nStartup Context:\n${JSON.stringify(startupData || {})}` },
        ],
        temperature: 0.5,
      }),
    });

    if (!llmResponse.ok) {
      const errText = await llmResponse.text();
      return new Response(JSON.stringify({ error: `LLM provider error: ${llmResponse.status}`, details: errText }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const llmJson = await llmResponse.json();
    const rawContent = llmJson.choices?.[0]?.message?.content;
    const parsed = JSON.parse(rawContent || '{}');

    return new Response(JSON.stringify({ module, data: parsed, source: 'ai' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Internal Edge Function error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
