"""
Command Line Interface (CLI) for Trend Analyzer
Allows users to run trend analyses, compare keywords, and generate AI insights directly from terminal.
"""

# The CLI exposes several commands via argparse so users can run
# analyses and AI predictions directly from the terminal.

import argparse
import json
import sys
from trend_analyzer import TrendAnalyzer
from ai import GeminiTrendAI

def main():
    parser = argparse.ArgumentParser(description="Trend Intelligence & Market Insight CLI")
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # 'analyze' gathers metrics from TrendAnalyzer and optionally attaches AI insights.
    analyze_parser = subparsers.add_parser("analyze", help="Analyze trend metrics for a keyword")
    analyze_parser.add_argument("--keyword", "-k", required=True, help="Keyword or topic to analyze")
    analyze_parser.add_argument("--days", "-d", type=int, default=30, help="Timeframe in days (default: 30)")
    analyze_parser.add_argument("--ai", action="store_true", help="Include Gemini AI strategic insights")
    analyze_parser.add_argument("--json", action="store_true", help="Output raw JSON")

    # 'compare' runs side-by-side analyses and produces a compact tabular report.
    compare_parser = subparsers.add_parser("compare", help="Compare multiple keywords side-by-side")
    compare_parser.add_argument("--keywords", "-k", required=True, help="Comma-separated keywords (e.g. 'AI,Crypto,Web3')")
    compare_parser.add_argument("--days", "-d", type=int, default=30, help="Timeframe in days (default: 30)")
    compare_parser.add_argument("--json", action="store_true", help="Output raw JSON")

    # 'predict' requests a forecast from Gemini AI for a single keyword.
    predict_parser = subparsers.add_parser("predict", help="Generate AI market prediction for a keyword")
    predict_parser.add_argument("--keyword", "-k", required=True, help="Keyword or topic to predict")
    predict_parser.add_argument("--json", action="store_true", help="Output raw JSON")

    # 'categories' prints the default taxonomy from TrendAnalyzer.
    categories_parser = subparsers.add_parser("categories", help="List supported categories and topics")
    categories_parser.add_argument("--json", action="store_true", help="Output raw JSON")

    args = parser.parse_args()

    if not args.command:
        parser.print_help()
        sys.exit(1)

    analyzer = TrendAnalyzer()
    gemini = GeminiTrendAI()

    if args.command == "analyze":
        result = analyzer.analyze_keyword(args.keyword, args.days)
        if args.ai:
            ai_data = gemini.analyze_trend(args.keyword, result)
            result["ai_insights"] = ai_data

        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print("=" * 60)
            print(f" TREND ANALYSIS REPORT: {result['keyword'].upper()}")
            print("=" * 60)
            print(f"Category          : {result['category']}")
            print(f"Search Volume     : {result['search_volume']:,}")
            print(f"Growth Momentum   : {result['momentum_percentage']:+}%")
            print(f"Sentiment Score   : {result['sentiment']['score']} ({result['sentiment']['label']})")
            print(f"Positive / Neg / Neu: {result['sentiment']['positive']*100:.0f}% / {result['sentiment']['negative']*100:.0f}% / {result['sentiment']['neutral']*100:.0f}%")
            print("\nTop Related Queries:")
            for q in result['top_related_queries']:
                print(f"  - {q}")
            
            if "ai_insights" in result:
                ai = result["ai_insights"]
                print("\n" + "-" * 60)
                print(" GEMINI AI STRATEGIC INSIGHTS")
                print("-" * 60)
                print(f"Summary           : {ai['summary']}")
                print("\nStrategic Actions :")
                for item in ai['strategic_action_items']:
                    print(f"  • {item}")
                print("\nContent Ideas     :")
                for idea in ai['content_ideas']:
                    print(f"  • {idea}")
                print(f"\nMarket Outlook    : {ai['market_outlook']}")

    elif args.command == "compare":
        kw_list = [k.strip() for k in args.keywords.split(",") if k.strip()]
        result = analyzer.compare_keywords(kw_list, args.days)

        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print("=" * 60)
            print(" KEYWORD COMPARATIVE REPORT")
            print("=" * 60)
            print(f"Market Leader : {result['leader'].upper()}")
            print(f"Keywords      : {', '.join(kw_list)}\n")
            print(f"{'Keyword':<20} | {'Search Volume':<15} | {'Momentum':<10} | {'Sentiment'}")
            print("-" * 60)
            for kw, data in result["comparisons"].items():
                print(f"{kw:<20} | {data['search_volume']:<15,} | {data['momentum_percentage']:+}%{'':<3} | {data['sentiment']['label']}")

    elif args.command == "predict":
        metrics = analyzer.analyze_keyword(args.keyword, 30)
        ai_data = gemini.predict_trend(args.keyword, metrics)

        if args.json:
            print(json.dumps(ai_data, indent=2))
        else:
            print("=" * 60)
            print(f" MARKET PREDICTION & OUTLOOK: {args.keyword.upper()}")
            print("=" * 60)
            print(f"Summary : {ai_data['summary']}")
            print(f"Outlook : {ai_data['market_outlook']}")

    elif args.command == "categories":
        cats = analyzer.get_categories()
        if args.json:
            print(json.dumps(cats, indent=2))
        else:
            print("=" * 60)
            print(" SUPPORTED TREND CATEGORIES")
            print("=" * 60)
            for cat, topics in cats.items():
                print(f"\n[{cat.upper()}]")
                print(", ".join(topics))

if __name__ == "__main__":
    main()
