"""
Prompts Module for Trend Intelligence Engine
Contains structured, calibrated prompt templates for Gemini AI analysis.
"""

# Prompt templates are carefully formatted to request STRICT JSON output
# from Gemini. They include metric placeholders and explicit instructions
# so the model returns machine-parseable content without markdown fences.

from typing import Dict, Any, List

def build_trend_analysis_prompt(keyword: str, metrics: Dict[str, Any], depth: str = "standard") -> str:
    """Constructs a structured prompt for single-keyword trend intelligence."""
    search_volume = metrics.get('search_volume', 'N/A')
    momentum = metrics.get('momentum_percentage', 'N/A')
    sentiment_score = metrics.get('sentiment', {}).get('score', 'N/A')
    sentiment_label = metrics.get('sentiment', {}).get('label', 'N/A')
    related_queries = ", ".join(metrics.get('top_related_queries', []))
    category = metrics.get('category', 'General')

    # Assemble a single large prompt block which the AI will parse and use
    # to produce a JSON-formatted analysis. Keep content plain (no fences).
    return f"""
You are an expert market intelligence analyst and trend strategist.
Analyze the following trend metrics for keyword: "{keyword}" in category "{category}".

METRICS:
- Search Volume Index: {search_volume}
- Momentum Growth Rate: {momentum}%
- Sentiment Score: {sentiment_score} ({sentiment_label})
- Top Search Queries: {related_queries}
- Timeframe: {metrics.get('timeframe_days', 30)} days
- Analysis Depth: {depth}

INSTRUCTIONS:
Provide an executive intelligence assessment in STRICT JSON format with the following keys:
- "summary": A concise 2-3 sentence executive summary explaining the current trajectory.
- "strategic_action_items": A list of 3-4 actionable recommendations for businesses or product teams.
- "content_ideas": A list of 3 viral content or campaign ideas leveraging this trend.
- "market_outlook": A 1-2 sentence projection for the next 6 to 12 months.

Return ONLY raw valid JSON without markdown wrapping (no ```json code blocks).
"""


def build_comparison_prompt(keywords: List[str], comparison_data: Dict[str, Any]) -> str:
    """Constructs a prompt for multi-keyword comparative market analysis."""
    kw_str = ", ".join(keywords)
    leader = comparison_data.get("leader", "N/A")
    
    summary_metrics = []
    for kw, data in comparison_data.get("comparisons", {}).items():
        summary_metrics.append(
            f"- {kw}: Volume={data.get('search_volume')}, Momentum={data.get('momentum_percentage')}%, Sentiment={data.get('sentiment', {}).get('label')}"
        )
    metrics_block = "\n".join(summary_metrics)

    # The comparison prompt asks Gemini to synthesize metrics into a
    # compact JSON evaluation comparing the provided keywords.
    return f"""
You are a competitive market strategist.
Compare the following topics side-by-side: {kw_str}.

COMPARTIVE DATA:
Leader by volume: {leader}
Metrics Summary:
{metrics_block}

INSTRUCTIONS:
Provide a comparative market evaluation in STRICT JSON format with keys:
- "summary": A synthesis of which keyword holds strategic advantage and why.
- "key_differentiators": A list of 3 critical market observations differentiating these topics.
- "recommended_focus": The recommended target topic for immediate investment or content creation.

Return ONLY raw valid JSON without markdown wrapping.
"""


def build_prediction_prompt(keyword: str, metrics: Dict[str, Any]) -> str:
    """Constructs a prompt for long-term future trend prediction."""
    # The prediction prompt requests a 1-year and 3-year outlook in JSON.
    return f"""
You are a technology futurist and market forecaster.
Predict the future horizon for topic: "{keyword}".

CURRENT BASELINE:
- Current Search Index: {metrics.get('search_volume', 'N/A')}
- Growth Rate: {metrics.get('momentum_percentage', 'N/A')}%
- Category: {metrics.get('category', 'Technology')}

INSTRUCTIONS:
Provide a 1-year and 3-year market horizon prediction in STRICT JSON format with keys:
- "summary": Executive synthesis of future adoption.
- "strategic_action_items": List of 3 forward-looking strategic moves.
- "content_ideas": List of 3 thought leadership topics for this domain.
- "market_outlook": 1-2 sentence future adoption prediction.

Return ONLY raw valid JSON.
"""
