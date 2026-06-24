import { request } from '@umijs/max';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuestionType = 'CONCEPT' | 'CODING' | 'SCENARIO' | 'CHOICE';
export type MasteryFeedback = 'perfect' | 'normal' | 'vague' | 'forgot';

export type ModuleItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  _count?: { questions: number };
};

export type CodeBlock = {
  title: string;
  language: string;
  code: string;
  output?: string;
};

export type Question = {
  id: string;
  title: string;
  content: string;
  answer: string;
  analysis: string;
  tags: string[];
  difficulty: Difficulty;
  type: QuestionType;
  codeBlocks: CodeBlock[];
  followUps: string[];
  isHot: boolean;
  module: ModuleItem;
};

export type DashboardData = {
  questionCount: number;
  moduleCount: number;
  dueReviewCount: number;
  learnedCount: number;
  wrongCount: number;
  streakDays: number;
  hotQuestions: Question[];
};

export type ReviewRule = {
  id: string;
  name: string;
  offsetValue: number;
  offsetUnit: 'minute' | 'hour' | 'day';
  enabled: boolean;
  sort: number;
};

export type ReviewRecord = {
  id: string;
  nextReviewAt: string;
  reviewStage: number;
  masteryLevel: number;
  question: Question;
};

export type AuthUser = {
  id: string;
  username: string;
  displayName: string;
};

export type AuthResult = {
  user: AuthUser;
  token: string;
};

export type QuestionDraft = Question & {
  status: 'PENDING' | 'PUBLISHED' | 'REJECTED';
  publishedQuestionId?: string;
};

export type CrawlerSource = {
  id: string;
  name: string;
  url: string;
  moduleId: string;
  enabled: boolean;
  module: ModuleItem;
};

export type CrawlerJob = {
  id: string;
  url: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  message?: string;
  extractedCount: number;
  createdAt: string;
  source?: CrawlerSource;
};

export type UpsertQuestionPayload = {
  title: string;
  content: string;
  answer: string;
  analysis: string;
  moduleId?: string;
  moduleSlug?: string;
  tags?: string[];
  difficulty?: Difficulty;
  type?: QuestionType;
  codeBlocks?: CodeBlock[];
  followUps?: string[];
  isHot?: boolean;
  source?: string;
};

function getUserHeaders() {
  if (typeof localStorage === 'undefined') {
    return {};
  }
  const userId = localStorage.getItem('studyUserId');
  return userId ? { 'x-user-id': userId } : {};
}

function apiRequest<T>(url: string, options?: Record<string, unknown>) {
  return request<T>(url, {
    ...options,
    headers: {
      ...getUserHeaders(),
      ...((options?.headers as Record<string, string> | undefined) ?? {})
    }
  });
}

export function getDashboard() {
  return apiRequest<DashboardData>('/api/dashboard');
}

export function getModules() {
  return apiRequest<ModuleItem[]>('/api/modules');
}

export function getQuestions(params?: { module?: string; keyword?: string; difficulty?: string }) {
  return apiRequest<Question[]>('/api/questions', { params });
}

export function getQuestion(id: string) {
  return apiRequest<Question>(`/api/questions/${id}`);
}

export function getRandomQuestion(params?: { module?: string }) {
  return apiRequest<Question>('/api/practice/random', { params });
}

export function submitAnswer(data: { questionId: string; mastery: MasteryFeedback }) {
  return apiRequest<ReviewRecord>('/api/study/answer', { method: 'POST', data });
}

export function getTodayReviews() {
  return apiRequest<ReviewRecord[]>('/api/review/today');
}

export function getReviewRules() {
  return apiRequest<ReviewRule[]>('/api/review/rules');
}

export function createReviewRule(data: Omit<ReviewRule, 'id' | 'enabled'>) {
  return apiRequest<ReviewRule>('/api/review/rules', { method: 'POST', data });
}

export function updateReviewRule(id: string, data: Partial<ReviewRule>) {
  return apiRequest<ReviewRule>(`/api/review/rules/${id}`, { method: 'PATCH', data });
}

export function login(data: { username: string; password: string }) {
  return apiRequest<AuthResult>('/api/auth/login', { method: 'POST', data });
}

export function register(data: { username: string; password: string; displayName?: string }) {
  return apiRequest<AuthResult>('/api/auth/register', { method: 'POST', data });
}

export function getAdminQuestions(params?: { keyword?: string; module?: string }) {
  return apiRequest<Question[]>('/api/admin/questions', { params });
}

export function createAdminQuestion(data: UpsertQuestionPayload) {
  return apiRequest<Question>('/api/admin/questions', { method: 'POST', data });
}

export function updateAdminQuestion(id: string, data: UpsertQuestionPayload) {
  return apiRequest<Question>(`/api/admin/questions/${id}`, { method: 'PATCH', data });
}

export function deleteAdminQuestion(id: string) {
  return apiRequest<{ success: boolean }>(`/api/admin/questions/${id}`, { method: 'DELETE' });
}

export function getQuestionDrafts() {
  return apiRequest<QuestionDraft[]>('/api/admin/drafts');
}

export function createQuestionDraft(data: UpsertQuestionPayload) {
  return apiRequest<QuestionDraft>('/api/admin/drafts', { method: 'POST', data });
}

export function publishDraft(id: string) {
  return apiRequest<Question>(`/api/admin/drafts/${id}/publish`, { method: 'POST' });
}

export function rejectDraft(id: string) {
  return apiRequest<QuestionDraft>(`/api/admin/drafts/${id}/reject`, { method: 'POST' });
}

export function importQuestionsJson(items: unknown[]) {
  return apiRequest<{ created: QuestionDraft[]; invalid: Array<{ index: number; reason: string }> }>('/api/admin/imports/json', {
    method: 'POST',
    data: { items }
  });
}

export function getCrawlerSources() {
  return apiRequest<CrawlerSource[]>('/api/admin/crawler/sources');
}

export function createCrawlerSource(data: { name: string; url: string; moduleId: string }) {
  return apiRequest<CrawlerSource>('/api/admin/crawler/sources', { method: 'POST', data });
}

export function getCrawlerJobs() {
  return apiRequest<CrawlerJob[]>('/api/admin/crawler/jobs');
}

export function runCrawlerSource(id: string) {
  return apiRequest<{ jobId: string; created: QuestionDraft[] }>(`/api/admin/crawler/sources/${id}/run`, { method: 'POST' });
}

export function runCrawlerUrl(data: { url: string; moduleId: string; name?: string }) {
  return apiRequest<{ jobId: string; created: QuestionDraft[] }>('/api/admin/crawler/run-url', { method: 'POST', data });
}
