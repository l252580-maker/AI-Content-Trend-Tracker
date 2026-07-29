"""
Pydantic Request & Response Schemas
Defines request validation and response models for FastAPI routes.
"""

# This module defines Pydantic models used for request validation and
# consistent response payloads across the FastAPI application. Models
# are intentionally explicit to help clients and for automatic docs.

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class SignUpRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=50, example="alex", description="Unique username")
    password: str = Field(..., min_length=3, example="password123", description="User password")
    initial_interests: Optional[List[str]] = Field(default=None, description="Optional starting list of interests")

class SignInRequest(BaseModel):
    username: str = Field(..., example="alex")
    password: str = Field(..., example="password123")

class UserResponse(BaseModel):
    username: str
    interests: List[str]
    covered_topics: List[Dict[str, Any]]
    created_at: Optional[str] = ""

class AddInterestRequest(BaseModel):
    username: str = Field(..., example="alex")
    interest: str = Field(..., min_length=1, max_length=100, example="Artificial Intelligence")

class RemoveInterestRequest(BaseModel):
    username: str = Field(..., example="alex")
    interest: str = Field(..., example="Artificial Intelligence")

class ConfirmSelectionRequest(BaseModel):
    username: str = Field(..., example="alex")
    topic: str = Field(..., example="Next-Gen LLM Architectures")
    interest: Optional[str] = Field(default="", example="Artificial Intelligence")
    summary: Optional[str] = Field(default="", example="Summary of covered news topic")

class RemoveCoveredTopicRequest(BaseModel):
    username: str = Field(..., example="alex")
    topic_id: str = Field(..., example="cov_123")

class GenerateRecommendationsRequest(BaseModel):
    username: str = Field(..., example="alex")
    count: Optional[int] = Field(default=5, ge=1, le=20, description="Number of recommendations to return (default: 5)")

class RecommendationItem(BaseModel):
    id: str
    topic: str
    interest: str
    score: int = Field(..., description="Gemini / trend relevance score from 1 to 100")
    summary: str
    source: str
    published_at: str
    why_recommended: str

class RecommendationsResponse(BaseModel):
    username: str
    recommendations: List[RecommendationItem]
    total_generated: int
    interests_analyzed: List[str]

class SentimentDetail(BaseModel):
    score: float = Field(..., description="Normalized sentiment score from 0.0 to 1.0")
    label: str = Field(..., description="Categorical sentiment label (Very Positive, Positive, Neutral, Negative)")
    positive: float = Field(..., description="Ratio of positive sentiment")
    neutral: float = Field(..., description="Ratio of neutral sentiment")
    negative: float = Field(..., description="Ratio of negative sentiment")

class VolumeHistoryPoint(BaseModel):
    date: str = Field(..., description="ISO Date string (YYYY-MM-DD)")
    volume: int = Field(..., description="Search volume index for this date")

class AIInsights(BaseModel):
    keyword: str
    summary: str = Field(..., description="Executive summary of current trend momentum")
    strategic_action_items: List[str] = Field(..., description="High-impact business recommendation list")
    content_ideas: List[str] = Field(..., description="Viral marketing and content ideas")
    market_outlook: str = Field(..., description="6-12 month market forecast")
    ai_generated: bool = Field(..., description="Whether Gemini AI was used or fallback algorithm")

class TrendAnalysisRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=100, example="Artificial Intelligence")
    timeframe_days: Optional[int] = Field(default=30, ge=1, le=365)
    include_ai_insights: Optional[bool] = Field(default=True)

class ComparisonRequest(BaseModel):
    keywords: List[str] = Field(..., min_length=2, max_length=10)
    timeframe_days: Optional[int] = Field(default=30, ge=1, le=365)

class AIInsightsRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=100)
    depth: Optional[str] = Field(default="standard")

class PredictRequest(BaseModel):
    keyword: str = Field(..., min_length=1, max_length=100)

class TrendAnalysisResponse(BaseModel):
    keyword: str
    timeframe_days: int
    category: str
    search_volume: int
    momentum_percentage: float
    sentiment: SentimentDetail
    top_related_queries: List[str]
    volume_history: List[VolumeHistoryPoint]
    status: str
    analyzed_at: str
    ai_insights: Optional[AIInsights] = None

class ComparisonResponse(BaseModel):
    timeframe_days: int
    keyword_count: int
    leader: str
    comparisons: Dict[str, TrendAnalysisResponse]
    analyzed_at: str

class HealthResponse(BaseModel):
    status: str
    version: str
    backend_language: str
    gemini_enabled: bool
    timestamp: str

class ErrorResponse(BaseModel):
    error_code: str
    message: str
    detail: Optional[str] = None
