import { UserProfile, AuditResponse, DashboardData, ActionItem, DimensionId, BusinessContext } from '../types';
import { INITIAL_ACTION_ITEMS, SURVEY_QUESTIONS, DIMENSIONS } from '../constants';
import { supabase } from './supabase';

// Helper to calculate score (kept local for consistency)
const calculateScore = (response: any, type: string, options?: string[]): number => {
  switch (type) {
    case 'scale':
      return Number(response) * 10;
    case 'percentage':
      return Math.min(Number(response), 100);
    case 'multi-select':
      if (!options) return 0;
      const selected = response as string[];
      return Math.min(Math.round((selected.length / options.length) * 100), 100);
    case 'tiered':
    case 'choice':
      if (!options) return 0;
      const index = options.indexOf(response as string);
      if (index === -1) return 0;
      return Math.round(((index + 1) / options.length) * 100);
    default:
      return 0;
  }
};

// Hardcoded admin emails - simpler than fighting RLS
const ADMIN_EMAILS = ['admin@admin.com'];

export const mockDb = {
  getUser: async (): Promise<UserProfile | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) return null;

    // Check if email is in admin list
    const isAdmin = ADMIN_EMAILS.includes(profile.email);

    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      company_name: profile.company_name,
      is_admin: isAdmin
    };
  },

  signIn: async (email: string, password?: string): Promise<UserProfile> => {
    // 1. If password is provided, perform actual login
    if (password) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      if (!data.user) throw new Error("Login failed");
    }

    // 2. Fetch user profile (works if session exists from previous login or just logged in above)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("No active session");

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!profile) {
       // Fallback if profile missing but auth exists
       const isAdmin = ADMIN_EMAILS.includes(user.email || email);
       return {
           id: user.id,
           email: user.email || email,
           full_name: 'User',
           company_name: 'Company',
           is_admin: isAdmin
       };
    }

    // Check if email is in admin list
    const isAdmin = ADMIN_EMAILS.includes(profile.email);

    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      company_name: profile.company_name,
      is_admin: isAdmin
    };
  },

  signUp: async (profile: UserProfile, password?: string): Promise<UserProfile> => {
    // Use the provided password, or a secure default if somehow missing (though UI enforces it)
    const userPassword = password || 'DefaultSecurePassword123!';

    const { data, error } = await supabase.auth.signUp({
      email: profile.email,
      password: userPassword, 
      options: {
        data: {
          full_name: profile.full_name,
          company_name: profile.company_name
        }
      }
    });

    if (error) throw error;
    
    // CRITICAL FIX: Ensure session is established. 
    // If email confirmation is enabled, data.session might be null. 
    // We attempt to sign in explicitly to confirm we can proceed, or catch the "Email not confirmed" state.
    if (data.user && !data.session) {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: profile.email,
            password: userPassword
        });
        
        // If immediate login fails, it usually means email verification is required.
        // We throw here to prevent the app from entering the "Authenticated" state without a session.
        if (loginError || !loginData.session) {
             throw new Error("Account created! Please verify your email address before logging in.");
        }
    }

    if (data.user) {
        // --- WEBHOOK INTEGRATION ---
        try {
          const nameParts = profile.full_name.trim().split(/\s+/);
          const firstName = nameParts[0] || '';
          const secondName = nameParts.slice(1).join(' ') || '';

          await fetch('https://services.leadconnectorhq.com/hooks/eD0Y8xCYSZc25DM2RSfS/webhook-trigger/ddc873b6-bd21-4254-b0e5-a9cb3f416f30', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              name: profile.full_name,
              email: profile.email,
              first_name: firstName,
              second_name: secondName,
              last_name: secondName // Including standard key as well for compatibility
            })
          });
        } catch (webhookError) {
          console.error("Lead webhook failed", webhookError);
          // Proceed silently so we don't block the user's signup flow if the webhook is down
        }

        // The trigger in SQL will handle profile creation.
        // We return the profile object with the new Supabase ID.
        return { ...profile, id: data.user.id };
    }
    throw new Error("Signup failed");
  },

  submitSurvey: async (data: { context: Record<string, any>; audit: Record<string, any> }): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    // 1. Save Business Context
    const metrics = data.context['c_metrics'] || {};
    await supabase.from('business_contexts').insert({
      user_id: user.id,
      industry: data.context['c_industry'] || 'Technology',
      company_size: data.context['c_size'] || '1-10',
      biggest_problem: data.context['c_bottleneck'] || '',
      quick_win: data.context['c_quick_win'] || '',
      metrics: metrics
    });

    // 2. Process and Save Audit Responses
    let totalScore = 0;
    let count = 0;
    const responsesPayload = [];

    SURVEY_QUESTIONS.forEach(q => {
      const raw = data.audit[q.id];
      const score = calculateScore(raw, q.type, q.options);
      responsesPayload.push({
        user_id: user.id,
        dimension: q.dimension,
        question_id: q.id,
        response: raw, // Supabase handles JSONB conversion
        score: score
      });
      totalScore += score;
      count++;
    });

    await supabase.from('audit_responses').insert(responsesPayload);

    // 3. Save History Snapshot
    const avgScore = count > 0 ? Math.round(totalScore / count) : 0;
    await supabase.from('audit_history').insert({
      user_id: user.id,
      score: avgScore
    });

    // 4. Seed Action Items (if none exist)
    const { count: itemCount } = await supabase
      .from('action_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (itemCount === 0) {
      const items = INITIAL_ACTION_ITEMS.map((item) => ({
        user_id: user.id,
        dimension: item.dimension,
        title: item.title,
        status: 'pending',
        due_date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0]
      }));
      await supabase.from('action_items').insert(items);
    }
  },

  getDashboardData: async (): Promise<DashboardData> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    // Fetch latest context
    const { data: contextData } = await supabase
      .from('business_contexts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    // Fetch all responses (we'll filter for latest in memory for simplicity, or just take them all)
    // A better SQL approach would be distinct on dimension, but for dashboard we aggregate
    const { data: responses } = await supabase
      .from('audit_responses')
      .select('*')
      .eq('user_id', user.id);

    // Fetch History
    const { data: history } = await supabase
      .from('audit_history')
      .select('created_at, score')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    // Calculate Scores
    const dimensionScores: Record<string, number> = {};
    Object.keys(DIMENSIONS).forEach(k => dimensionScores[k] = 0);

    // Simple aggregation: take the latest score for each dimension
    // Group responses by dimension
    const grouped: Record<string, any[]> = {};
    responses?.forEach(r => {
        if (!grouped[r.dimension]) grouped[r.dimension] = [];
        grouped[r.dimension].push(r);
    });
    
    // Average score per dimension (or take max/latest)
    Object.keys(grouped).forEach(dim => {
        const dimResponses = grouped[dim];
        // In this survey, 1 question = 1 dimension mostly, but if multiple, average them
        const total = dimResponses.reduce((acc, curr) => acc + curr.score, 0);
        dimensionScores[dim] = Math.round(total / dimResponses.length);
    });

    // Calculate Overall
    let sum = 0;
    let validDims = 0;
    Object.values(dimensionScores).forEach(s => {
        if (s > 0) { sum += s; validDims++; }
    });
    const overall = validDims > 0 ? Math.round(sum / validDims) : 0;

    // Formatting Context
    let context: BusinessContext | undefined = undefined;
    if (contextData) {
        context = {
            industry: contextData.industry,
            companySize: contextData.company_size,
            primaryGoal: 'Transformation',
            biggestProblem: contextData.biggest_problem,
            quickWin: contextData.quick_win,
            metrics: contextData.metrics
        };
    }

    // Formatting History
    const formattedHistory = history?.map(h => ({
        date: h.created_at,
        score: h.score
    })) || [];

    // Mock Benchmarks (Keep random for demo or implement a robust SQL query to average all users)
    const benchmarks: Record<string, number> = {};
    Object.keys(DIMENSIONS).forEach(k => {
        benchmarks[k] = Math.floor(Math.random() * (80 - 40 + 1)) + 40;
    });

    return {
      overallScore: overall,
      dimensionScores: dimensionScores as Record<DimensionId, number>,
      history: formattedHistory,
      context,
      benchmarks: benchmarks as Record<DimensionId, number>
    };
  },

  getActionItems: async (): Promise<ActionItem[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from('action_items')
      .select('*')
      .eq('user_id', user.id);
      
    return (data || []).map(d => ({
        id: d.id,
        dimension: d.dimension,
        title: d.title,
        status: d.status,
        dueDate: d.due_date
    }));
  },

  toggleActionItem: async (id: string) => {
    // Get current status first
    const { data } = await supabase.from('action_items').select('status').eq('id', id).single();
    if (data) {
        const newStatus = data.status === 'completed' ? 'pending' : 'completed';
        await supabase.from('action_items').update({ status: newStatus }).eq('id', id);
    }
  },

  addActionItem: async (item: Omit<ActionItem, 'id'>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('action_items').insert({
        user_id: user.id,
        dimension: item.dimension,
        title: item.title,
        status: item.status || 'pending',
        due_date: item.dueDate
    });
  },

  getMyComments: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from('admin_comments')
      .select('*, profiles!admin_comments_admin_id_fkey(full_name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    return (data || []).map((c: any) => ({
      id: c.id,
      user_id: c.user_id,
      admin_id: c.admin_id,
      comment: c.comment,
      created_at: c.created_at,
      updated_at: c.updated_at,
      admin_name: c.profiles?.full_name || 'Admin',
    }));
  },

  logout: async () => {
    await supabase.auth.signOut();
  }
};