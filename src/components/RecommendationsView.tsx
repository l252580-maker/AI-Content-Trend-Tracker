import React, { useState } from 'react';
import { UserProfile, RecommendationItem } from '../types';
import { RecommendationCard } from './RecommendationCard';
import { Compass, Sparkles, Sliders, Tag, AlertCircle, RefreshCw, BookmarkCheck } from 'lucide-react';

interface RecommendationsViewProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onNavigateToInterests: () => void;
  recommendationCount: number;
  setRecommendationCount: (count: number) => void;
  recommendations: RecommendationItem[];
  setRecommendations: (items: RecommendationItem[]) => void;
  hasGenerated: boolean;
  setHasGenerated: (hasGenerated: boolean) => void;
  selectedFilterInterest: string;
  setSelectedFilterInterest: (interest: string) => void;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  user,
  onUpdateUser,
  onNavigateToInterests,
  recommendationCount,
  setRecommendationCount,
  recommendations,
  setRecommendations,
  hasGenerated,
  setHasGenerated,
  selectedFilterInterest,
  setSelectedFilterInterest,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    if (!user.interests || user.interests.length === 0) {
      setError('You have no saved interests. Please add at least one interest topic first.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          count: recommendationCount,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Failed to generate recommendations');
      }

      setRecommendations(data.recommendations || []);
      setHasGenerated(true);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSelection = async (topic: string, interest: string, summary: string) => {
    try {
      const response = await fetch('/api/user/covered-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          topic,
          interest,
          summary,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to add covered topic');

      onUpdateUser(data);
    } catch (err: any) {
      setError(err.message || 'Failed to update covered topics');
    }
  };

  // Filter recommendations by interest if filter selected
  const filteredRecommendations = selectedFilterInterest === 'all'
    ? recommendations
    : recommendations.filter((r) => r.interest.toLowerCase() === selectedFilterInterest.toLowerCase());

  const isTopicCovered = (topicTitle: string) => {
    return user.covered_topics.some(
      (c) => c.topic.toLowerCase() === topicTitle.toLowerCase()
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-[#ECFDF5]">
      {/* Control Banner */}
      <div className="bg-gradient-to-r from-[#0F1E18] via-[#162A23] to-[#0F1E18] rounded-3xl p-6 sm:p-8 text-[#ECFDF5] border border-[#1F3D32] shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:20px_20px]" />
        
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#162A23] border border-[#1F3D32] text-[#10B981] text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>Multi-Interest Gemini Scoring Engine</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#ECFDF5]">
                Recommended Topics
              </h1>
              <p className="text-sm text-[#9CA3AF] mt-2 max-w-xl">
                Fetches latest news across all {user.interests.length} saved interest areas, evaluates relevance with Gemini AI, and deduplicates against your covered topics.
              </p>
            </div>

            {/* Quick Interest Badge List */}
            <div className="flex flex-wrap items-center gap-1.5 max-w-xs">
              {user.interests.slice(0, 4).map((i) => (
                <span key={i} className="text-[11px] font-semibold bg-[#07130F] text-[#ECFDF5] px-2.5 py-1 rounded-lg border border-[#1F3D32]">
                  {i}
                </span>
              ))}
              {user.interests.length > 4 && (
                <span className="text-[11px] font-bold text-[#14B8A6]">
                  +{user.interests.length - 4} more
                </span>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#1F3D32] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Number of Recommendations Selector */}
            <div className="flex items-center space-x-3 bg-[#07130F]/90 p-1.5 rounded-2xl border border-[#1F3D32] w-fit">
              <span className="text-xs font-bold text-[#9CA3AF] pl-2.5 flex items-center space-x-1">
                <Sliders className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Recommendations Count:</span>
              </span>
              <div className="flex items-center space-x-1">
                {[3, 5, 8, 10].map((num) => (
                  <button
                    key={num}
                    id={`select-count-${num}`}
                    onClick={() => setRecommendationCount(num)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      recommendationCount === num
                        ? 'bg-[#10B981] text-[#07130F] shadow-sm'
                        : 'text-[#9CA3AF] hover:bg-[#162A23]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Action Button */}
            <button
              id="view-recommendations-main-btn"
              onClick={fetchRecommendations}
              disabled={loading || user.interests.length === 0}
              className="flex items-center justify-center space-x-2 bg-gradient-to-r from-[#10B981] to-[#14B8A6] hover:from-[#059669] hover:to-teal-600 text-[#07130F] font-black text-sm px-7 py-3.5 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#07130F] border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing News with Gemini...</span>
                </>
              ) : (
                <>
                  <Compass className="w-5 h-5 text-[#07130F]" />
                  <span>{hasGenerated ? 'Refresh Recommendations' : 'View Recommendations'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800/60 rounded-2xl text-rose-300 text-xs sm:text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold block text-rose-200">Recommendation Notice</span>
            <span>{error}</span>
          </div>
          {user.interests.length === 0 && (
            <button
              onClick={onNavigateToInterests}
              className="text-xs font-bold bg-rose-900/60 hover:bg-rose-900 text-rose-100 px-3 py-1.5 rounded-xl transition-colors border border-rose-700"
            >
              Add Interests
            </button>
          )}
        </div>
      )}

      {/* Empty State before first generation */}
      {!hasGenerated && !loading && (
        <div className="text-center py-16 px-6 bg-[#0F1E18] rounded-3xl border border-[#1F3D32] shadow-md">
          <div className="w-16 h-16 bg-[#162A23] rounded-2xl flex items-center justify-center text-[#10B981] mx-auto mb-4 border border-[#1F3D32]">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#ECFDF5]">Ready to Discover Fresh Insights?</h2>
          <p className="text-sm text-[#9CA3AF] mt-2 max-w-md mx-auto">
            Click <strong className="text-[#ECFDF5]">"View Recommendations"</strong> above to trigger Gemini AI analysis across all your saved interest areas.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {user.interests.map((interest) => (
              <span key={interest} className="text-xs font-medium bg-[#162A23] text-[#14B8A6] px-3 py-1 rounded-xl border border-[#1F3D32]">
                {interest}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-xs font-bold text-[#10B981] animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Scanning live news & calculating Gemini relevance scores across {user.interests.length} topics...</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-[#0F1E18] rounded-2xl p-6 border border-[#1F3D32] space-y-3 animate-pulse">
                <div className="h-4 bg-[#162A23] rounded-md w-1/3" />
                <div className="h-6 bg-[#162A23] rounded-md w-3/4" />
                <div className="h-12 bg-[#162A23] rounded-md w-full" />
                <div className="h-8 bg-[#162A23] rounded-md w-full" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Generated Results View */}
      {hasGenerated && !loading && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0F1E18] p-4 rounded-2xl border border-[#1F3D32] shadow-sm">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-[#ECFDF5] uppercase tracking-wider">
                Showing {filteredRecommendations.length} Recommendations
              </span>
              <span className="text-xs text-[#9CA3AF] font-medium">
                (Default target: {recommendationCount})
              </span>
            </div>

            {/* Interest filter chips */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setSelectedFilterInterest('all')}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                  selectedFilterInterest === 'all'
                    ? 'bg-[#10B981] text-[#07130F]'
                    : 'bg-[#162A23] text-[#9CA3AF] hover:text-[#ECFDF5]'
                }`}
              >
                All Interests
              </button>
              {user.interests.map((interest) => (
                <button
                  key={interest}
                  onClick={() => setSelectedFilterInterest(interest)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                    selectedFilterInterest.toLowerCase() === interest.toLowerCase()
                      ? 'bg-[#10B981] text-[#07130F]'
                      : 'bg-[#162A23] text-[#9CA3AF] hover:text-[#ECFDF5]'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          {filteredRecommendations.length === 0 ? (
            <div className="text-center py-12 bg-[#0F1E18] rounded-2xl border border-[#1F3D32]">
              <p className="text-sm font-bold text-[#ECFDF5]">No recommendations found for this filter.</p>
              <button
                onClick={() => setSelectedFilterInterest('all')}
                className="mt-2 text-xs font-semibold text-[#10B981] hover:underline"
              >
                Clear Interest Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredRecommendations.map((item) => (
                <RecommendationCard
                  key={item.id}
                  item={item}
                  isCovered={isTopicCovered(item.topic)}
                  onConfirmSelection={handleConfirmSelection}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
