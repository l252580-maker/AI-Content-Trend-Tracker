"""
Gemini Service Adapter Module
Delegates AI requests to the modular ai.py and prompts.py architecture.
"""

from typing import Dict, Any, Optional, List
from ai import GeminiTrendAI

class GeminiTrendAnalyzer:
    """Adapter class wrapping `GeminiTrendAI` to provide a compact
    interface for legacy callers. Methods simply delegate to the
    underlying AI engine and preserve the method signatures used by
    older code paths.
    """

    def __init__(self):
        # Create a single GeminiTrendAI instance used for all adapter calls.
        self.ai_engine = GeminiTrendAI()

    @property
    def is_available(self) -> bool:
        # Expose availability check directly from the underlying engine.
        return self.ai_engine.is_available

    def generate_trend_insights(self, keyword: str, metrics: Dict[str, Any], depth: str = "standard") -> Dict[str, Any]:
        return self.ai_engine.analyze_trend(keyword, metrics, depth)

    def compare_trends(self, keywords: List[str], comparison_data: Dict[str, Any]) -> Dict[str, Any]:
        return self.ai_engine.compare_trends(keywords, comparison_data)

    def predict_trend(self, keyword: str, metrics: Dict[str, Any]) -> Dict[str, Any]:
        return self.ai_engine.predict_trend(keyword, metrics)
