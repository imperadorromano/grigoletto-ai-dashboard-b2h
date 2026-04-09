import { supabase } from './supabase';
import {
  AdminUserSummary,
  AdminAnalytics,
  FullUserData,
  UserProfile,
  BusinessContext,
  DimensionId,
  ActionItem,
  BusinessMetrics,
  AdminComment
} from '../types';

// Check if current user is admin
export async function checkIsAdmin(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    return profile?.is_admin === true;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

// Get all users with summary info
export async function getAllUsers(): Promise<AdminUserSummary[]> {
  try {
    // Get all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesError) throw profilesError;
    if (!profiles) return [];

    // Get contexts for all users
    const { data: contexts } = await supabase
      .from('business_contexts')
      .select('user_id, industry, company_size')
      .in('user_id', profiles.map(p => p.id));

    // Get response counts for all users
    const { data: responseCounts } = await supabase
      .from('audit_responses')
      .select('user_id, question_id');

    // Get latest scores for all users
    const { data: latestScores } = await supabase
      .from('audit_history')
      .select('user_id, score, created_at')
      .in('user_id', profiles.map(p => p.id))
      .order('created_at', { ascending: false });

    // Build user summaries
    const userSummaries: AdminUserSummary[] = profiles.map(profile => {
      const userContexts = contexts?.filter(c => c.user_id === profile.id) || [];
      const latestContext = userContexts[userContexts.length - 1];
      const userResponses = responseCounts?.filter(r => r.user_id === profile.id) || [];
      const userScores = latestScores?.filter(s => s.user_id === profile.id) || [];
      const latestScore = userScores[0];

      return {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        company_name: profile.company_name,
        industry: latestContext?.industry,
        companySize: latestContext?.company_size,
        overallScore: latestScore?.score,
        responseCount: userResponses.length,
        hasCompletedSurvey: userResponses.length > 0,
        createdAt: profile.created_at,
        lastActive: latestScore?.created_at || profile.created_at,
      };
    });

    return userSummaries;
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
}

// Get complete user data for editing
export async function getUserDetail(userId: string): Promise<FullUserData> {
  try {
    // Get profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    // Get latest context
    const { data: contexts } = await supabase
      .from('business_contexts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1);

    const context = contexts?.[0] ? {
      industry: contexts[0].industry,
      companySize: contexts[0].company_size,
      primaryGoal: contexts[0].quick_win || '',
      biggestProblem: contexts[0].biggest_problem,
      quickWin: contexts[0].quick_win,
      metrics: contexts[0].metrics as BusinessMetrics,
    } : undefined;

    // Get audit responses
    const { data: responses } = await supabase
      .from('audit_responses')
      .select('*')
      .eq('user_id', userId);

    const auditResponses = responses?.map(r => ({
      questionId: r.question_id,
      dimension: r.dimension as DimensionId,
      response: r.response,
      score: r.score,
    })) || [];

    // Calculate dimension scores
    const dimensionScores: Record<DimensionId, number> = {} as Record<DimensionId, number>;
    const dimensions: DimensionId[] = ['strategy', 'tool_stack', 'team_literacy', 'process_automation', 'data_infrastructure', 'ai_investment', 'governance', 'integration'];

    dimensions.forEach(dim => {
      const dimResponses = auditResponses.filter(r => r.dimension === dim);
      if (dimResponses.length > 0) {
        const avgScore = dimResponses.reduce((sum, r) => sum + r.score, 0) / dimResponses.length;
        dimensionScores[dim] = Math.round(avgScore);
      } else {
        dimensionScores[dim] = 0;
      }
    });

    // Calculate overall score
    const scores = Object.values(dimensionScores).filter(s => s > 0);
    const overallScore = scores.length > 0
      ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
      : 0;

    // Get action items
    const { data: actions } = await supabase
      .from('action_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    const actionItems: ActionItem[] = actions?.map(a => ({
      id: a.id,
      dimension: a.dimension as DimensionId,
      title: a.title,
      status: a.status as 'pending' | 'in-progress' | 'completed',
      dueDate: a.due_date,
    })) || [];

    // Get history
    const { data: historyData } = await supabase
      .from('audit_history')
      .select('score, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    const history = historyData?.map(h => ({
      date: h.created_at,
      score: h.score,
    })) || [];

    return {
      profile: {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        company_name: profile.company_name,
        is_admin: profile.is_admin,
      },
      context,
      auditResponses,
      actionItems,
      history,
      dimensionScores,
      overallScore,
    };
  } catch (error) {
    console.error('Error fetching user detail:', error);
    throw error;
  }
}

// Update user profile
export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        email: updates.email,
        full_name: updates.full_name,
        company_name: updates.company_name,
      })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

// Update user business context
export async function updateUserContext(userId: string, context: BusinessContext): Promise<void> {
  try {
    // Get latest context ID for this user
    const { data: existing } = await supabase
      .from('business_contexts')
      .select('id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (existing && existing.length > 0) {
      // Update existing context
      const { error } = await supabase
        .from('business_contexts')
        .update({
          industry: context.industry,
          company_size: context.companySize,
          biggest_problem: context.biggestProblem,
          quick_win: context.quickWin,
          metrics: context.metrics,
        })
        .eq('id', existing[0].id);

      if (error) throw error;
    } else {
      // Create new context
      const { error } = await supabase
        .from('business_contexts')
        .insert({
          user_id: userId,
          industry: context.industry,
          company_size: context.companySize,
          biggest_problem: context.biggestProblem,
          quick_win: context.quickWin,
          metrics: context.metrics,
        });

      if (error) throw error;
    }
  } catch (error) {
    console.error('Error updating user context:', error);
    throw error;
  }
}

// Update audit response and recalculate scores
export async function updateAuditResponse(
  userId: string,
  questionId: string,
  dimension: DimensionId,
  response: any,
  score: number
): Promise<void> {
  try {
    // Check if response exists
    const { data: existing } = await supabase
      .from('audit_responses')
      .select('id')
      .eq('user_id', userId)
      .eq('question_id', questionId)
      .single();

    if (existing) {
      // Update existing response
      const { error } = await supabase
        .from('audit_responses')
        .update({
          response,
          score,
          dimension,
        })
        .eq('id', existing.id);

      if (error) throw error;
    } else {
      // Create new response
      const { error } = await supabase
        .from('audit_responses')
        .insert({
          user_id: userId,
          question_id: questionId,
          dimension,
          response,
          score,
        });

      if (error) throw error;
    }

    // Recalculate and update overall score in history
    await recalculateUserScore(userId);
  } catch (error) {
    console.error('Error updating audit response:', error);
    throw error;
  }
}

// Helper: Recalculate user's overall score
async function recalculateUserScore(userId: string): Promise<void> {
  try {
    // Get all responses
    const { data: responses } = await supabase
      .from('audit_responses')
      .select('dimension, score')
      .eq('user_id', userId);

    if (!responses || responses.length === 0) return;

    // Calculate dimension scores
    const dimensions: DimensionId[] = ['strategy', 'tool_stack', 'team_literacy', 'process_automation', 'data_infrastructure', 'ai_investment', 'governance', 'integration'];
    const dimensionScores: number[] = [];

    dimensions.forEach(dim => {
      const dimResponses = responses.filter(r => r.dimension === dim);
      if (dimResponses.length > 0) {
        const avgScore = dimResponses.reduce((sum, r) => sum + r.score, 0) / dimResponses.length;
        dimensionScores.push(avgScore);
      }
    });

    // Calculate overall score
    const overallScore = dimensionScores.length > 0
      ? Math.round(dimensionScores.reduce((sum, s) => sum + s, 0) / dimensionScores.length)
      : 0;

    // Update history with new score
    const { data: latestHistory } = await supabase
      .from('audit_history')
      .select('id, score')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (latestHistory && latestHistory.length > 0) {
      // Update latest history entry
      await supabase
        .from('audit_history')
        .update({ score: overallScore })
        .eq('id', latestHistory[0].id);
    } else {
      // Create new history entry
      await supabase
        .from('audit_history')
        .insert({
          user_id: userId,
          score: overallScore,
        });
    }
  } catch (error) {
    console.error('Error recalculating user score:', error);
  }
}

// Update action items (add, update status, or delete)
export async function updateActionItem(userId: string, actionItem: ActionItem): Promise<void> {
  try {
    const { error } = await supabase
      .from('action_items')
      .update({
        title: actionItem.title,
        status: actionItem.status,
        due_date: actionItem.dueDate,
        dimension: actionItem.dimension,
      })
      .eq('id', actionItem.id)
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating action item:', error);
    throw error;
  }
}

export async function addActionItem(userId: string, actionItem: Omit<ActionItem, 'id'>): Promise<void> {
  try {
    const { error } = await supabase
      .from('action_items')
      .insert({
        user_id: userId,
        dimension: actionItem.dimension,
        title: actionItem.title,
        status: actionItem.status,
        due_date: actionItem.dueDate,
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error adding action item:', error);
    throw error;
  }
}

export async function deleteActionItem(actionItemId: string, userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('action_items')
      .delete()
      .eq('id', actionItemId)
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting action item:', error);
    throw error;
  }
}

// Create new user
export async function createUser(profile: Omit<UserProfile, 'id'>, password: string): Promise<UserProfile> {
  try {
    // Create auth user
    const { data, error } = await supabase.auth.signUp({
      email: profile.email,
      password: password,
      options: {
        data: {
          full_name: profile.full_name,
          company_name: profile.company_name,
        },
      },
    });

    if (error) throw error;
    if (!data.user) throw new Error('Failed to create user');

    // Profile should be created by trigger, fetch it
    const { data: newProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) throw profileError;

    return {
      id: newProfile.id,
      email: newProfile.email,
      full_name: newProfile.full_name,
      company_name: newProfile.company_name,
    };
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

// Delete user and all associated data
export async function deleteUser(userId: string): Promise<void> {
  try {
    // Delete all user data (cascade should handle most of this if FK constraints are set up)
    await supabase.from('action_items').delete().eq('user_id', userId);
    await supabase.from('audit_history').delete().eq('user_id', userId);
    await supabase.from('audit_responses').delete().eq('user_id', userId);
    await supabase.from('business_contexts').delete().eq('user_id', userId);
    await supabase.from('profiles').delete().eq('id', userId);

    // Note: Deleting from auth.users requires admin privileges
    // This might need to be done via Supabase Admin API or SQL function
    // For now, we'll just delete the profile and associated data
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Get analytics data
export async function getAnalytics(): Promise<AdminAnalytics> {
  try {
    // Get all profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('created_at')
      .order('created_at', { ascending: false });

    const totalUsers = profiles?.length || 0;

    // New users this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newUsersThisMonth = profiles?.filter(p => new Date(p.created_at) >= startOfMonth).length || 0;

    // Get contexts
    const { data: contexts } = await supabase
      .from('business_contexts')
      .select('user_id, industry, company_size');

    // Survey completion rate
    const uniqueUsersWithContext = new Set(contexts?.map(c => c.user_id) || []).size;
    const surveyCompletionRate = totalUsers > 0 ? (uniqueUsersWithContext / totalUsers) * 100 : 0;

    // Get all audit responses for scoring
    const { data: allResponses } = await supabase
      .from('audit_responses')
      .select('user_id, dimension, score');

    // Calculate average dimension scores
    const dimensions: DimensionId[] = ['strategy', 'tool_stack', 'team_literacy', 'process_automation', 'data_infrastructure', 'ai_investment', 'governance', 'integration'];
    const averageDimensionScores: Record<DimensionId, number> = {} as Record<DimensionId, number>;

    dimensions.forEach(dim => {
      const dimResponses = allResponses?.filter(r => r.dimension === dim) || [];
      if (dimResponses.length > 0) {
        const avgScore = dimResponses.reduce((sum, r) => sum + r.score, 0) / dimResponses.length;
        averageDimensionScores[dim] = Math.round(avgScore);
      } else {
        averageDimensionScores[dim] = 0;
      }
    });

    // Average overall score
    const dimensionScoresArray = Object.values(averageDimensionScores).filter(s => s > 0);
    const averageOverallScore = dimensionScoresArray.length > 0
      ? Math.round(dimensionScoresArray.reduce((sum, s) => sum + s, 0) / dimensionScoresArray.length)
      : 0;

    // Industry distribution
    const industryMap = new Map<string, number>();
    contexts?.forEach(c => {
      if (c.industry) {
        industryMap.set(c.industry, (industryMap.get(c.industry) || 0) + 1);
      }
    });
    const industryDistribution = Array.from(industryMap.entries()).map(([industry, count]) => ({ industry, count }));

    // Company size distribution
    const sizeMap = new Map<string, number>();
    contexts?.forEach(c => {
      if (c.company_size) {
        sizeMap.set(c.company_size, (sizeMap.get(c.company_size) || 0) + 1);
      }
    });
    const companySizeDistribution = Array.from(sizeMap.entries()).map(([size, count]) => ({ size, count }));

    // Score distribution
    const { data: latestScores } = await supabase
      .from('audit_history')
      .select('user_id, score, created_at')
      .order('created_at', { ascending: false });

    // Get latest score per user
    const userLatestScores = new Map<string, number>();
    latestScores?.forEach(s => {
      if (!userLatestScores.has(s.user_id)) {
        userLatestScores.set(s.user_id, s.score);
      }
    });

    const scoreRanges = ['0-20', '21-40', '41-60', '61-80', '81-100'];
    const scoreDistribution = scoreRanges.map(range => {
      const [min, max] = range.split('-').map(Number);
      const count = Array.from(userLatestScores.values()).filter(s => s >= min && s <= max).length;
      return { range, count };
    });

    // Recent signups (last 30 days)
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    const recentProfiles = profiles?.filter(p => new Date(p.created_at) >= last30Days) || [];

    const signupsByDate = new Map<string, number>();
    recentProfiles.forEach(p => {
      const date = new Date(p.created_at).toISOString().split('T')[0];
      signupsByDate.set(date, (signupsByDate.get(date) || 0) + 1);
    });
    const recentSignups = Array.from(signupsByDate.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalUsers,
      newUsersThisMonth,
      surveyCompletionRate: Math.round(surveyCompletionRate),
      averageOverallScore,
      averageDimensionScores,
      industryDistribution,
      companySizeDistribution,
      scoreDistribution,
      recentSignups,
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
}

// Get comments for a user
export async function getUserComments(userId: string): Promise<AdminComment[]> {
  try {
    const { data, error } = await supabase
      .from('admin_comments')
      .select('*, profiles!admin_comments_admin_id_fkey(full_name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((c: any) => ({
      id: c.id,
      user_id: c.user_id,
      admin_id: c.admin_id,
      comment: c.comment,
      created_at: c.created_at,
      updated_at: c.updated_at,
      admin_name: c.profiles?.full_name || 'Admin',
    }));
  } catch (error) {
    console.error('Error fetching comments:', error);
    throw error;
  }
}

// Add a comment to a user
export async function addUserComment(userId: string, comment: string): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('admin_comments')
      .insert({
        user_id: userId,
        admin_id: user.id,
        comment: comment,
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
}

// Update a comment
export async function updateUserComment(commentId: string, comment: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('admin_comments')
      .update({
        comment: comment,
        updated_at: new Date().toISOString(),
      })
      .eq('id', commentId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating comment:', error);
    throw error;
  }
}

// Delete a comment
export async function deleteUserComment(commentId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('admin_comments')
      .delete()
      .eq('id', commentId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}
