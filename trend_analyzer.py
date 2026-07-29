"""
Trend Analyzer Module
Provides core trend calculation, sentiment analysis, momentum evaluation,
and dataset aggregation for market and search term intelligence.
"""

import hashlib
import math
import random
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional

# Category lookup used to map keywords to broader domains. Used by
# `analyze_keyword` to assign a likely category when one is implied.
CATEGORIES = {
    "technology": ["AI", "Machine Learning", "Quantum Computing", "Cybersecurity", "Cloud Native", "Web3", "Robotics"],
    "finance": ["Cryptocurrency", "Inflation", "Fintech", "Stock Market", "ESG Investing", "DeFi"],
    "health": ["Mental Health", "GLP-1", "Biohacking", "Wearable Tech", "Telehealth", "Longevity"],
    "consumer": ["Electric Vehicles", "Plant-based Food", "Fast Fashion", "Smart Home", "Gaming Consoles"],
    "entertainment": ["Streaming Wars", "Short-form Video", "Generative Art", "Virtual Reality", "Podcasts"]
}


class TrendAnalyzer:
    """Core trend analysis engine providing statistical metrics, sentiment evaluation, and growth forecasting.

    The analyzer generates reproducible, synthetic metrics for a given
    keyword using a deterministic seed so results are stable across runs
    for the same inputs (useful for demos and testing).
    """

    def __init__(self):
        pass

    def _generate_seed(self, keyword: str) -> int:
        """Derive a deterministic seed from keyword string for reproducible baseline metrics.

        We use a truncated MD5 digest so the value fits into an integer seed
        for Python's `random.Random` to produce stable pseudo-random outputs.
        """
        return int(hashlib.md5(keyword.strip().lower().encode('utf-8')).hexdigest()[:8], 16)

    def analyze_keyword(self, keyword: str, timeframe_days: int = 30) -> Dict[str, Any]:
        """Performs a comprehensive trend analysis on a single keyword.

        The method synthesizes a baseline search volume, a growth/momentum
        factor, and a simple sentiment breakdown. It also fabricates a
        volume history series with seasonal and random noise components.
        """
        clean_kw = keyword.strip()
        seed = self._generate_seed(clean_kw)
        rng = random.Random(seed + timeframe_days)

        # Baseline search volume sampled deterministically from the RNG.
        base_volume = rng.randint(15000, 850000)

        # Growth factor drives momentum (%) and affects the time series slope.
        growth_factor = rng.uniform(-0.25, 0.85)
        momentum = round(growth_factor * 100, 1)

        # Derive a simple sentiment breakdown (positive/neutral/negative)
        # ensuring the ratios sum to ~1.0.
        pos_ratio = round(rng.uniform(0.3, 0.75), 2)
        neg_ratio = round(rng.uniform(0.05, 1.0 - pos_ratio - 0.1), 2)
        neu_ratio = round(1.0 - pos_ratio - neg_ratio, 2)

        sentiment_score = round((pos_ratio * 1.0) + (neu_ratio * 0.5) + (neg_ratio * 0.0), 2)
        if sentiment_score >= 0.65:
            sentiment_label = "Very Positive"
        elif sentiment_score >= 0.52:
            sentiment_label = "Positive"
        elif sentiment_score >= 0.42:
            sentiment_label = "Neutral"
        else:
            sentiment_label = "Negative"

        
        # Build a daily volume history with seasonal wave and noise.
        now = datetime.now()
        volume_history = []
        for i in range(timeframe_days, -1, -1):
            date_str = (now - timedelta(days=i)).strftime("%Y-%m-%d")
            progress = (timeframe_days - i) / max(timeframe_days, 1)
            seasonal_wave = math.sin(progress * math.pi * 2) * (base_volume * 0.15)
            noise = rng.randint(-int(base_volume * 0.08), int(base_volume * 0.08))
            trend_slope = base_volume * (1 + (growth_factor * progress))
            daily_val = max(100, int(trend_slope + seasonal_wave + noise))
            volume_history.append({"date": date_str, "volume": daily_val})

        # Generate plausible related search queries by combining prefixes/suffixes.
        prefix_modifiers = ["best", "future of", "how to use", "top", "vs", "tools for", "investing in"]
        suffix_modifiers = ["market size", "trends 2026", "examples", "guide", "news", "solutions"]

        top_queries = [
            f"{rng.choice(prefix_modifiers)} {clean_kw}".strip(),
            f"{clean_kw} {rng.choice(suffix_modifiers)}".strip(),
            f"{clean_kw} strategy",
            f"open source {clean_kw}",
            f"{clean_kw} software"
        ]

        # Attempt to map the keyword to a known category; fall back to General Tech.
        detected_category = "General Tech"
        for cat, kw_list in CATEGORIES.items():
            if any(k.lower() in clean_kw.lower() for k in kw_list):
                detected_category = cat.capitalize()
                break

        return {
            "keyword": clean_kw,
            "timeframe_days": timeframe_days,
            "category": detected_category,
            "search_volume": base_volume,
            "momentum_percentage": momentum,
            "sentiment": {
                "score": sentiment_score,
                "label": sentiment_label,
                "positive": pos_ratio,
                "neutral": neu_ratio,
                "negative": neg_ratio
            },
            "top_related_queries": top_queries,
            "volume_history": volume_history,
            "status": "active",
            "analyzed_at": datetime.now().isoformat()
        }

    def compare_keywords(self, keywords: List[str], timeframe_days: int = 30) -> Dict[str, Any]:
        """Compares multiple keywords side-by-side to determine market leader and relative volume."""
        results = {}
        highest_volume = -1
        leader = ""

        for kw in keywords:
            if not kw.strip():
                continue
            analysis = self.analyze_keyword(kw.strip(), timeframe_days)
            results[kw.strip()] = analysis
            if analysis["search_volume"] > highest_volume:
                highest_volume = analysis["search_volume"]
                leader = kw.strip()

        return {
            "timeframe_days": timeframe_days,
            "keyword_count": len(results),
            "leader": leader,
            "comparisons": results,
            "analyzed_at": datetime.now().isoformat()
        }

    def get_categories(self) -> Dict[str, List[str]]:
        """Returns default supported categories and baseline keywords."""
        return CATEGORIES
