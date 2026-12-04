import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export const SupabaseService = {
  isReady: () => isSupabaseConfigured && Boolean(supabase),

  profiles: {
    async get(userId) {
      if (!SupabaseService.isReady() || !userId) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) throw error;
      return data;
    },
    async update(userId, updates) {
      if (!SupabaseService.isReady() || !userId) return null;
      // Never allow role escalation from client
      const { role: _ignored, id: _id, ...safeUpdates } = updates;
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...safeUpdates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  projects: {
    async list(userId) {
      if (!SupabaseService.isReady() || !userId) return [];
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async create(userId, project) {
      if (!SupabaseService.isReady() || !userId) return null;
      const { data, error } = await supabase
        .from('projects')
        .insert({
          user_id: userId,
          name: project.name,
          industry: project.industry || 'Technology',
          idea: project.idea || '',
          status: project.status || 'active',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    async update(projectId, updates) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('projects')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', projectId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    async remove(projectId) {
      if (!SupabaseService.isReady() || !projectId) return;
      const { error } = await supabase.from('projects').delete().eq('id', projectId);
      if (error) throw error;
    },
  },

  roadmaps: {
    async get(projectId) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('roadmaps')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    async save(projectId, roadmapData) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('roadmaps')
        .upsert({
          project_id: projectId,
          phases: roadmapData.phases || [],
          budget_breakdown: roadmapData.budgetBreakdown || [],
          risk_analysis: roadmapData.riskAnalysis || [],
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  analyses: {
    async getByProject(projectId) {
      if (!SupabaseService.isReady() || !projectId) return [];
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async save(projectId, moduleName, outputJson) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('analyses')
        .insert({
          project_id: projectId,
          module: moduleName,
          output_json: outputJson,
          status: 'completed',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  financials: {
    async get(projectId) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('financial_models')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    async save(projectId, model) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('financial_models')
        .upsert({
          project_id: projectId,
          pricing: model.pricing || {},
          costs: model.costs || {},
          revenue_assumptions: model.revenue_assumptions || {},
          scenarios: model.scenarios || {},
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  pitchDecks: {
    async get(projectId) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('pitch_decks')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    async save(projectId, title, slides) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const existing = await SupabaseService.pitchDecks.get(projectId);
      if (existing) {
        const { data, error } = await supabase
          .from('pitch_decks')
          .update({ title, slides, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase
        .from('pitch_decks')
        .insert({ project_id: projectId, title, slides })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  reports: {
    async list(projectId) {
      if (!SupabaseService.isReady() || !projectId) return [];
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async create(projectId, title, contentJson) {
      if (!SupabaseService.isReady() || !projectId) return null;
      const { data, error } = await supabase
        .from('reports')
        .insert({ project_id: projectId, title, content_json: contentJson })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  logos: {
    async list(userId) {
      if (!SupabaseService.isReady() || !userId) return [];
      const { data, error } = await supabase
        .from('logo_designs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    async create(userId, logo) {
      if (!SupabaseService.isReady() || !userId) return null;
      const { data, error } = await supabase
        .from('logo_designs')
        .insert({
          user_id: userId,
          project_id: logo.project_id || null,
          brand_name: logo.brand_name,
          category: logo.category || '',
          style: logo.style || '',
          colors: logo.colors || [],
          brief_json: logo.brief_json || {},
          image_path: logo.image_path || null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
  },

  contact: {
    async submit({ user_id = null, name, email, subject, message }) {
      if (!SupabaseService.isReady()) return null;
      const { data, error } = await supabase
        .from('contact_submissions')
        .insert({ user_id, name, email, subject, message })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    async listAll() {
      if (!SupabaseService.isReady()) return [];
      const { data, error } = await supabase
        .from('contact_submissions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  },
};
