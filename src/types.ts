export interface CoveredTopic {
  id: string;
  topic: string;
  interest: string;
  summary: string;
  covered_at: string;
}

export interface UserProfile {
  username: string;
  interests: string[];
  covered_topics: CoveredTopic[];
  created_at?: string;
}

export interface RecommendationItem {
  id: string;
  topic: string;
  interest: string;
  score: number;
  summary: string;
  source: string;
  published_at: string;
  why_recommended: string;
}

export interface RecommendationsResponse {
  username: string;
  recommendations: RecommendationItem[];
  total_generated: number;
  interests_analyzed: string[];
}

export interface HealthResponse {
  status: string;
  version: string;
  backend_language: string;
  gemini_enabled: boolean;
  timestamp: string;
}
