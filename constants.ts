
import { DimensionConfig, Question, DimensionId } from './types';

export const DIMENSIONS: Record<DimensionId, DimensionConfig> = {
  strategy: { id: 'strategy', title: 'AI Strategy', description: 'Alignment of AI with business goals.', color: '#6366f1' },
  tool_stack: { id: 'tool_stack', title: 'Tool Stack', description: 'Adoption of modern AI tools.', color: '#8b5cf6' },
  team_literacy: { id: 'team_literacy', title: 'Team Literacy', description: 'AI skills and training across the org.', color: '#ec4899' },
  process_automation: { id: 'process_automation', title: 'Process Auto', description: 'Workflows automated by AI.', color: '#f43f5e' },
  data_infrastructure: { id: 'data_infrastructure', title: 'Data Infra', description: 'Readiness of data for AI models.', color: '#f97316' },
  ai_investment: { id: 'ai_investment', title: 'Investment', description: 'Financial commitment to AI.', color: '#eab308' },
  governance: { id: 'governance', title: 'Governance', description: 'Ethics, safety, and compliance.', color: '#22c55e' },
  integration: { id: 'integration', title: 'Integration', description: 'API connectivity and embedding.', color: '#06b6d4' },
};

export const CONTEXT_QUESTIONS: Question[] = [
  // Keeping basic demographic info as it's useful for benchmarking, but compressing it if needed. 
  // For now, let's keep Industry/Size as they are standard "Context" openers.
  {
    id: 'c_industry',
    category: 'context',
    text: 'What industry does your organization operate in?',
    type: 'choice',
    options: ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Marketing/Media', 'Other']
  },
  {
    id: 'c_size',
    category: 'context',
    text: 'How many employees work at your company?',
    type: 'choice',
    options: ['1-10', '11-50', '51-200', '201-1000', '1000+']
  },
  // The User's requested questions:
  {
    id: 'c_bottleneck',
    category: 'context',
    text: 'What’s the biggest problem right now?',
    description: 'Based on your gut feeling, what do you think the biggest bottleneck is right now?',
    type: 'text-area'
  },
  {
    id: 'c_metrics',
    category: 'context',
    text: 'Your key metrics?',
    description: 'Please provide your estimated monthly figures.',
    type: 'metrics',
    subFields: [
        { id: 'monthlyRevenue', label: 'Monthly Revenue', placeholder: '$0.00' },
        { id: 'totalCosts', label: 'Total Costs', placeholder: '$0.00' },
        { id: 'profit', label: 'Profit', placeholder: '$0.00' },
        { id: 'leads', label: 'Number of Leads', placeholder: '0' },
        { id: 'conversionRate', label: 'Conversion Rate (%)', placeholder: '0%' },
        { id: 'cac', label: 'CAC', placeholder: '$0.00' },
        { id: 'ltv', label: 'LTV', placeholder: '$0.00' },
    ]
  },
  {
    id: 'c_quick_win',
    category: 'context',
    text: "What's a quick win you'd love?",
    description: "Describe a specific outcome that would make immediate impact.",
    type: 'text-area'
  }
];

export const SURVEY_QUESTIONS: Question[] = [
  {
    id: 'q1',
    category: 'audit',
    dimension: 'strategy',
    text: 'How well defined is your roadmap for AI implementation over the next 12-24 months?',
    type: 'scale'
  },
  {
    id: 'q2',
    category: 'audit',
    dimension: 'tool_stack',
    text: 'Which AI capabilities are currently deployed in production?',
    type: 'multi-select',
    options: ['Generative Text (LLMs)', 'Code Assistants', 'Image/Video Generation', 'Predictive Analytics', 'Customer Support Bots', 'RPA/Automation']
  },
  {
    id: 'q3',
    category: 'audit',
    dimension: 'team_literacy',
    text: 'What percentage of your workforce has received formal training on AI tools?',
    type: 'percentage'
  },
  {
    id: 'q4',
    category: 'audit',
    dimension: 'process_automation',
    text: 'To what extent are your core business workflows automated by AI agents or triggers?',
    type: 'scale'
  },
  {
    id: 'q5',
    category: 'audit',
    dimension: 'data_infrastructure',
    text: 'Rate the accessibility and cleanliness of your data for training/fine-tuning models.',
    type: 'scale'
  },
  {
    id: 'q6',
    category: 'audit',
    dimension: 'ai_investment',
    text: 'What is your estimated annual budget for AI software and talent?',
    type: 'tiered',
    options: ['Bootstrapping ($0-$5k)', 'Pilot ($5k-$50k)', 'Scaling ($50k-$250k)', 'Enterprise ($250k-$1M)', 'Strategic ($1M+)']
  },
  {
    id: 'q7',
    category: 'audit',
    dimension: 'governance',
    text: 'Do you have established policies for AI ethics, data privacy, and bias mitigation?',
    type: 'choice',
    options: ['No policies', 'Informal guidelines', 'Documented policies', 'Strict enforcement & auditing']
  },
  {
    id: 'q8',
    category: 'audit',
    dimension: 'integration',
    text: 'How deeply embedded is AI into your proprietary products or internal platforms?',
    type: 'scale'
  }
];

export const INITIAL_ACTION_ITEMS = [
  { title: "Define a 3-month AI roadmap", dimension: "strategy" },
  { title: "Audit current software subscriptions", dimension: "tool_stack" },
  { title: "Host an internal 'AI Lunch & Learn'", dimension: "team_literacy" },
  { title: "Identify top 3 repetitive tasks", dimension: "process_automation" },
  { title: "Clean customer CRM data", dimension: "data_infrastructure" },
];
