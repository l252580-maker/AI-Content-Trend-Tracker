import React, { useState } from 'react';
import { UserProfile, CoveredTopic } from '../types';
import { BookmarkCheck, Search, Trash2, Tag, Calendar, Sparkles, AlertCircle } from 'lucide-react';

interface CoveredTopicsViewProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onNavigateToRecommendations: () => void;
}

export const CoveredTopicsView: React.FC<CoveredTopicsViewProps> = ({
  user,
  onUpdateUser,
  onNavigateToRecommendations,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRemoveCoveredTopic = async (topicId: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/user/covered-topics/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          topic_id: topicId,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to remove topic');

      onUpdateUser(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const coveredTopics = user.covered_topics || [];
  const filteredTopics = coveredTopics.filter(
    (c) =>
      c.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.interest.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 text-[#ECFDF5]">
      {/* Top Banner */}
      <div className="bg-[#0F1E18] rounded-2xl p-6 sm:p-8 border border-[#1F3D32] shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#162A23] border border-[#1F3D32] text-[#10B981] text-xs font-bold mb-3">
              <BookmarkCheck className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Deduplication Memory Vault</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ECFDF5] tracking-tight">
              Covered Topics History
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-1 max-w-xl">
              Topics saved here are permanently remembered by PulsePoint to ensure future recommendation runs exclude duplicate or redundant news updates.
            </p>
          </div>

          <button
            id="view-recs-from-covered-btn"
            onClick={onNavigateToRecommendations}
            className="self-start sm:self-auto flex items-center space-x-2 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-extrabold text-sm px-5 py-3 rounded-xl shadow-md transition-all shrink-0"
          >
            <Sparkles className="w-4 h-4 text-[#07130F]" />
            <span>Generate New Recommendations</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#0F1E18] p-4 rounded-2xl border border-[#1F3D32] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
          <input
            id="covered-topics-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search covered topics or interest tags..."
            className="w-full pl-10 pr-4 py-2 bg-[#07130F] border border-[#1F3D32] rounded-xl text-xs sm:text-sm font-medium text-[#ECFDF5] placeholder-[#9CA3AF]/50 focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] transition-all"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs font-bold text-[#9CA3AF] px-3">
          <span>{filteredTopics.length} of {coveredTopics.length} Covered Topics</span>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Covered Topics List */}
      {coveredTopics.length === 0 ? (
        <div className="text-center py-16 px-6 bg-[#0F1E18] rounded-3xl border border-[#1F3D32] shadow-md">
          <div className="w-16 h-16 bg-[#162A23] rounded-2xl flex items-center justify-center text-[#10B981] mx-auto mb-4 border border-[#1F3D32]">
            <BookmarkCheck className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-[#ECFDF5]">No Topics Covered Yet</h2>
          <p className="text-xs sm:text-sm text-[#9CA3AF] mt-2 max-w-md mx-auto">
            When you select and confirm topics from your recommendations, they will appear here and serve as deduplication markers for future runs.
          </p>
          <button
            onClick={onNavigateToRecommendations}
            className="mt-6 inline-flex items-center space-x-2 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <span>Explore Recommendations</span>
          </button>
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="text-center py-12 bg-[#0F1E18] rounded-2xl border border-[#1F3D32]">
          <p className="text-sm font-bold text-[#ECFDF5]">No covered topics matching "{searchQuery}".</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-2 text-xs font-semibold text-[#10B981] hover:underline"
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTopics.map((item) => (
            <div
              key={item.id}
              id={`covered-topic-item-${item.id}`}
              className="bg-[#0F1E18] rounded-2xl p-5 border border-[#1F3D32] hover:border-[#10B981]/50 shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {item.interest && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 bg-[#162A23] text-[#14B8A6] rounded-lg border border-[#1F3D32]">
                      {item.interest}
                    </span>
                  )}
                  <span className="text-[11px] font-semibold text-[#9CA3AF] flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {item.covered_at ? new Date(item.covered_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}
                    </span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#ECFDF5] leading-tight">
                  {item.topic}
                </h3>

                {item.summary && (
                  <p className="text-xs text-[#9CA3AF] line-clamp-2">
                    {item.summary}
                  </p>
                )}
              </div>

              <button
                id={`remove-covered-${item.id}`}
                onClick={() => handleRemoveCoveredTopic(item.id)}
                disabled={loading}
                title="Remove from covered topics list"
                className="self-end sm:self-auto flex items-center space-x-1.5 text-xs font-semibold text-[#9CA3AF] hover:text-rose-400 hover:bg-rose-950/30 px-3 py-2 rounded-xl border border-[#1F3D32] hover:border-rose-900/40 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
