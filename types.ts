
export type DimensionId = 
  | 'strategy' 
  | 'tool_stack' 
  | 'team_literacy' 
  | 'process_automation' 
  | 'data_infrastructure' 
  | 'ai_investment' 
  | 'governance' 
  | 'integration';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  company_name: string;
  is_admin?: boolean;
}

export interface BusinessMetrics {
  monthlyRevenue: string;
  totalCosts: string;
  profit: string;
  leads: string;
  conversionRate: string;
  cac: string;
  ltv: string;
}

export interface BusinessContext {
  industry: string;
  companySize: string;
  primaryGoal: string; // Kept for backward compat or if needed, can be mapped to Quick Win
  biggestProblem: string; // The "Bottleneck"
  quickWin: string;
  metrics: BusinessMetrics;
}

export interface Question {
  id: string;
  dimension?: DimensionId; // Optional for context questions
  category?: 'context' | 'audit';
  text: string;
  description?: string;
  type: 'scale' | 'multi-select' | 'percentage' | 'tiered' | 'choice' | 'text' | 'text-area' | 'metrics';
  options?: string[]; 
  subFields?: { id: keyof BusinessMetrics; label: string; placeholder: string }[];
}

export interface AuditResponse {
  dimension: DimensionId;
  score: number; // Normalized 0-100
  rawValue: string | number | string[] | BusinessMetrics;
}

export interface ActionItem {
  id: string;
  dimension: DimensionId;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate?: string;
}

export interface DimensionConfig {
  id: DimensionId;
  title: string;
  description: string;
  color: string;
}

export interface DashboardData {
  overallScore: number;
  dimensionScores: Record<DimensionId, number>; // 0-100
  history: { date: string; score: number }[];
  context?: BusinessContext;
  benchmarks: Record<DimensionId, number>; // Industry average comparison
}

// Admin-specific types
export interface AdminUserSummary {
  id: string;
  email: string;
  full_name: string;
  company_name: string;
  industry?: string;
  companySize?: string;
  overallScore?: number;
  responseCount: number;
  hasCompletedSurvey: boolean;
  createdAt: string;
  lastActive?: string;
}

export interface AdminAnalytics {
  totalUsers: number;
  newUsersThisMonth: number;
  surveyCompletionRate: number;
  averageOverallScore: number;
  averageDimensionScores: Record<DimensionId, number>;
  industryDistribution: { industry: string; count: number }[];
  companySizeDistribution: { size: string; count: number }[];
  scoreDistribution: { range: string; count: number }[];
  recentSignups: { date: string; count: number }[];
}

export interface FullUserData {
  profile: UserProfile;
  context?: BusinessContext;
  auditResponses: { questionId: string; dimension: DimensionId; response: any; score: number }[];
  actionItems: ActionItem[];
  history: { date: string; score: number }[];
  dimensionScores: Record<DimensionId, number>;
  overallScore: number;
}

export interface AdminComment {
  id: string;
  user_id: string;
  admin_id: string;
  comment: string;
  created_at: string;
  updated_at: string;
  admin_name?: string;
}
