
export enum JobStatus {
  TO_APPLY = 'TO_APPLY',
  REFERRAL_NEEDED = 'REFERRAL_NEEDED',
  APPLIED = 'APPLIED',
  RECRUITER_SCREEN = 'RECRUITER_SCREEN',
  TECH_SCREEN = 'TECH_SCREEN',
  ONSITE = 'ONSITE',
  OFFER = 'OFFER',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export type ApplicationSource = 'LinkedIn' | 'Company Site' | 'Referral' | 'Recruiter' | 'Agency' | 'Other';

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  type: 'general' | 'interview' | 'ai-insight';
}

export interface TimelineEvent {
  status: JobStatus;
  date: string;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location?: string;
  salaryRange?: string;
  url?: string;
  status: JobStatus;
  dateAdded: string;
  lastUpdated: string;
  notes: Note[];
  nextAction?: string;
  nextActionDate?: string;
  // New fields
  responseNeeded?: boolean;
  isScheduling?: boolean;
  history?: TimelineEvent[];
  interestLevel?: number; // 1-5
  source?: ApplicationSource | string;
  referralContact?: string;
}

export interface DailyHabit {
  date: string;
  leetcodeCount: number;
  systemDesignMinutes: number;
  applicationsSent: number;
  networkingOutreach: number;
}

export interface SystemDesignTopic {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'mastered';
  notes?: string;
}

export const STATUS_CONFIG: Record<JobStatus, { label: string; color: string; icon: string; bg: string }> = {
  [JobStatus.TO_APPLY]: { label: 'To Apply', color: 'text-slate-600', bg: 'bg-slate-100', icon: 'fa-regular fa-bookmark' },
  [JobStatus.REFERRAL_NEEDED]: { label: 'Referral Needed', color: 'text-orange-600', bg: 'bg-orange-100', icon: 'fa-solid fa-people-arrows' },
  [JobStatus.APPLIED]: { label: 'Applied', color: 'text-blue-600', bg: 'bg-blue-100', icon: 'fa-solid fa-paper-plane' },
  [JobStatus.RECRUITER_SCREEN]: { label: 'Recruiter Screen', color: 'text-indigo-600', bg: 'bg-indigo-100', icon: 'fa-solid fa-phone' },
  [JobStatus.TECH_SCREEN]: { label: 'Tech Screen', color: 'text-violet-600', bg: 'bg-violet-100', icon: 'fa-solid fa-code' },
  [JobStatus.ONSITE]: { label: 'Onsite Loop', color: 'text-fuchsia-600', bg: 'bg-fuchsia-100', icon: 'fa-solid fa-building' },
  [JobStatus.OFFER]: { label: 'Offer Received', color: 'text-emerald-600', bg: 'bg-emerald-100', icon: 'fa-solid fa-trophy' },
  [JobStatus.REJECTED]: { label: 'Rejected', color: 'text-rose-600', bg: 'bg-rose-100', icon: 'fa-solid fa-ban' },
  [JobStatus.WITHDRAWN]: { label: 'Withdrawn', color: 'text-gray-500', bg: 'bg-gray-100', icon: 'fa-solid fa-box-archive' },
};
