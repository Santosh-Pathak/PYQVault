export interface Exam {
  _id: string;
  slug: string;
  name: string;
  shortName?: string;
  authority?: string;
  category: 'central-govt' | 'railway' | 'banking' | 'state' | 'engineering' | 'management';
  description?: string;
  logoUrl?: string;
  totalPapers: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExamDetail {
  exam: Exam;
  years: number[];
  subjects: string[];
  totalPapers: number;
}

export interface Paper {
  _id: string;
  examSlug: string;
  examName: string;
  year: number;
  shift?: string;
  subject?: string;
  language: string;
  fileId: string;
  driveLink: string;
  fileName?: string;
  fileSize?: number;
  sourceUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  autoScraped: boolean;
  tags?: string[];
  uploadedAt: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: string;
  details?: { field: string; message: string }[];
}

export interface LoginResponse {
  token: string;
  admin: { email: string };
}

export interface StatsData {
  totalPapers: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  examBreakdown: { examSlug: string; examName: string; count: number }[];
}

export interface Category {
  value: string;
  label: string;
}
