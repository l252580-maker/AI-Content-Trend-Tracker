"""
FastAPI Application Entry Point
Exposes REST API endpoints for User Accounts, Multi-Interest Recommendations,
Covered Topics Tracking, and Trend Intelligence.
"""

import os
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Request, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from trend_analyzer import TrendAnalyzer
from ai import GeminiTrendAI
from user_store import UserStore
from schemas import (
    SignUpRequest,
    SignInRequest,
    UserResponse,
    AddInterestRequest,
    RemoveInterestRequest,
    ConfirmSelectionRequest,
    RemoveCoveredTopicRequest,
    GenerateRecommendationsRequest,
    RecommendationsResponse,
    RecommendationItem,
    TrendAnalysisRequest,
    TrendAnalysisResponse,
    ComparisonRequest,
    ComparisonResponse,
    AIInsightsRequest,
    AIInsights,
    PredictRequest,
    HealthResponse,
    ErrorResponse,
)

app = FastAPI(
    title="Trend Intelligence & Interest Recommendation Engine",
    description="Multi-interest recommendation system powered by FastAPI and Gemini AI.",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize core service instances used by API endpoints below.
user_store = UserStore()
trend_analyzer = TrendAnalyzer()
gemini_ai = GeminiTrendAI()


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    # Convert FastAPI HTTPExceptions into our ErrorResponse payload.
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error_code=f"HTTP_{exc.status_code}",
            message=exc.detail if isinstance(exc.detail, str) else "HTTP Error occurred",
            detail=str(exc.detail)
        ).model_dump()
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Handle Pydantic validation errors and return structured error info.
    return JSONResponse(
        status_code=getattr(status, "HTTP_422_UNPROCESSABLE_CONTENT", 422),
        content=ErrorResponse(
            error_code="VALIDATION_ERROR",
            message="Invalid payload input provided",
            detail=str(exc.errors())
        ).model_dump()
    )

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    # Generic exception handler to avoid leaking internals to API clients.
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=ErrorResponse(
            error_code="INTERNAL_SERVER_ERROR",
            message="An unexpected server error occurred",
            detail=str(exc)
        ).model_dump()
    )


@app.get("/", tags=["System"])
async def root():
    return {
        "message": "Trend & Multi-Interest Recommendation API Operational",
        "version": "2.0.0",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    return HealthResponse(
        status="healthy",
        version="2.0.0",
        backend_language="Python",
        gemini_enabled=gemini_ai.is_available,
        timestamp=datetime.now().isoformat()
    )


@app.post("/api/auth/signup", response_model=UserResponse, tags=["Authentication"])
async def signup(payload: SignUpRequest):
    """Registers a new user with a unique username."""
    try:
        user_profile = user_store.signup(
            username=payload.username,
            password=payload.password,
            interests=payload.initial_interests
        )
        return UserResponse(**user_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sign up failed: {str(e)}"
        )

@app.post("/api/auth/login", response_model=UserResponse, tags=["Authentication"])
async def login(payload: SignInRequest):
    """Authenticates an existing user."""
    try:
        user_profile = user_store.login(
            username=payload.username,
            password=payload.password
        )
        return UserResponse(**user_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sign in failed: {str(e)}"
        )

@app.get("/api/user/profile", response_model=UserResponse, tags=["User Account"])
async def get_user_profile(username: str = Query(..., min_length=1)):
    """Retrieves current user profile, saved interests, and covered topics."""
    try:
        user_profile = user_store.get_profile(username)
        return UserResponse(**user_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(ve)
        )


@app.post("/api/user/interests", response_model=UserResponse, tags=["Interests"])
async def add_interest(payload: AddInterestRequest):
    """Adds a new interest topic to user profile."""
    try:
        user_store.add_interest(payload.username, payload.interest)
        updated_profile = user_store.get_profile(payload.username)
        return UserResponse(**updated_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )

@app.post("/api/user/interests/remove", response_model=UserResponse, tags=["Interests"])
@app.delete("/api/user/interests", response_model=UserResponse, tags=["Interests"])
async def remove_interest(payload: RemoveInterestRequest):
    """Removes an interest topic from user profile."""
    try:
        user_store.remove_interest(payload.username, payload.interest)
        updated_profile = user_store.get_profile(payload.username)
        return UserResponse(**updated_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )


@app.post("/api/recommendations/generate", response_model=RecommendationsResponse, tags=["Recommendations"])
async def generate_recommendations(payload: GenerateRecommendationsRequest):
    """
    Generates multi-interest topic recommendations:
    1. Reads user's saved interests & covered topics
    2. Fetches relevant news across every interest
    3. Scores topics using Gemini AI
    4. Filters out duplicates against user's covered topics
    5. Returns highest-scoring unique recommendations
    Note: Does NOT generate the Gemini AI Strategic Executive Report.
    """
    try:
        profile = user_store.get_profile(payload.username)
        interests = profile.get("interests", [])
        covered_topics = profile.get("covered_topics", [])

        if not interests:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No saved interests found. Please add at least one interest topic to generate recommendations."
            )

        requested_count = payload.count or 5
        raw_recs = gemini_ai.generate_recommendations(
            interests=interests,
            covered_topics=covered_topics,
            count=requested_count
        )

        formatted_recs = [RecommendationItem(**r) for r in raw_recs]

        return RecommendationsResponse(
            username=payload.username,
            recommendations=formatted_recs,
            total_generated=len(formatted_recs),
            interests_analyzed=interests
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate recommendations: {str(e)}"
        )


@app.post("/api/user/covered-topics", response_model=UserResponse, tags=["Covered Topics"])
async def confirm_selection(payload: ConfirmSelectionRequest):
    """Confirms topic selection and adds it to the user's Covered Topics list."""
    try:
        user_store.add_covered_topic(
            username=payload.username,
            topic=payload.topic,
            interest=payload.interest or "",
            summary=payload.summary or ""
        )
        updated_profile = user_store.get_profile(payload.username)
        return UserResponse(**updated_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )

@app.post("/api/user/covered-topics/remove", response_model=UserResponse, tags=["Covered Topics"])
@app.delete("/api/user/covered-topics", response_model=UserResponse, tags=["Covered Topics"])
async def remove_covered_topic(payload: RemoveCoveredTopicRequest):
    """Removes a topic from the user's Covered Topics list."""
    try:
        user_store.remove_covered_topic(payload.username, payload.topic_id)
        updated_profile = user_store.get_profile(payload.username)
        return UserResponse(**updated_profile)
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )


@app.get("/api/trends/categories", tags=["Metadata"])
@app.get("/api/categories", tags=["Metadata"])
async def get_categories():
    """Returns available categories and default topic ideas."""
    return {
        "categories": trend_analyzer.get_categories()
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
