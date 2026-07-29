import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Tag, Plus, Trash2, Sparkles, Check, AlertCircle, Compass } from 'lucide-react';

interface InterestsManagerProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onNavigateToRecommendations: () => void;
}

const SUGGESTED_INTERESTS = [
  'Artificial Intelligence',
  'Electric Vehicles',
  'Cybersecurity',
  'Quantum Computing',
  'Renewable Energy',
  'Fintech & Banking',
  'Space Exploration',
  'Health & Longevity',
  'Cloud Infrastructure',
  'Robotics & Automation',
  'Web3 & Crypto',
  'Genomics & Biotech'
];

export const InterestsManager: React.FC<InterestsManagerProps> = ({
  user,
  onUpdateUser,
  onNavigateToRecommendations,
}) => {
  const [newTopic, setNewTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddInterest = async (topicToAdd: string) => {
    const clean = topicToAdd.trim();
    if (!clean) return;

    if (user.interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      setError(`"${clean}" is already in your saved interests.`);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/user/interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, interest: clean }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to add interest');

      onUpdateUser(data);
      setNewTopic('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveInterest = async (topicToRemove: string) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/user/interests/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, interest: topicToRemove }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Failed to remove interest');

      onUpdateUser(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-[#ECFDF5]">
      {/* Top Banner */}
      <div className="bg-[#0F1E18] rounded-2xl p-6 sm:p-8 border border-[#1F3D32] shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#162A23] border border-[#1F3D32] text-[#10B981] text-xs font-bold mb-3">
              <Tag className="w-3.5 h-3.5" />
              <span>Personalized Topic Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ECFDF5] tracking-tight">
              Manage Your Interests
            </h1>
            <p className="text-sm text-[#9CA3AF] mt-1 max-w-xl">
              Add or remove any topic area. PulsePoint generates customized recommendations by scanning news for all your active interests.
            </p>
          </div>

          <button
            id="view-recommendations-btn-from-interests"
            onClick={onNavigateToRecommendations}
            className="self-start sm:self-auto flex items-center space-x-2 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-extrabold text-sm px-5 py-3 rounded-xl shadow-md transition-all shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>View Recommendations</span>
          </button>
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-[#0F1E18] rounded-2xl p-6 border border-[#1F3D32] shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-[#ECFDF5] uppercase tracking-wider flex items-center space-x-2">
          <Plus className="w-4 h-4 text-[#10B981]" />
          <span>Add New Interest Topic</span>
        </h2>

        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddInterest(newTopic);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <input
              id="add-interest-input"
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="e.g. Generative AI, Semiconductor Manufacturing, Solar Efficiency..."
              className="w-full px-4 py-3 bg-[#07130F] border border-[#1F3D32] rounded-xl text-sm font-medium text-[#ECFDF5] placeholder-[#9CA3AF]/50 focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] transition-all"
            />
          </div>
          <button
            id="add-interest-submit-btn"
            type="submit"
            disabled={loading || !newTopic.trim()}
            className="bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-extrabold text-sm px-6 py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Add Topic</span>
          </button>
        </form>

        {/* Suggested presets */}
        <div>
          <span className="block text-xs font-semibold text-[#9CA3AF] mb-2">Quick Add Popular Topics:</span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INTERESTS.map((suggested) => {
              const isAdded = user.interests.some((i) => i.toLowerCase() === suggested.toLowerCase());
              return (
                <button
                  key={suggested}
                  id={`preset-topic-${suggested.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  disabled={isAdded || loading}
                  onClick={() => handleAddInterest(suggested)}
                  className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all flex items-center space-x-1.5 ${
                    isAdded
                      ? 'bg-[#07130F] border-[#1F3D32] text-[#9CA3AF]/50 cursor-default'
                      : 'bg-[#162A23] hover:bg-[#1F3D32] border-[#1F3D32] text-[#14B8A6] hover:border-[#10B981]/40'
                  }`}
                >
                  <span>{suggested}</span>
                  {isAdded ? <Check className="w-3 h-3 text-[#9CA3AF]/50" /> : <Plus className="w-3 h-3 text-[#10B981]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Saved Interests Display */}
      <div className="bg-[#0F1E18] rounded-2xl p-6 border border-[#1F3D32] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#1F3D32] pb-4">
          <div className="flex items-center space-x-2">
            <Tag className="w-5 h-5 text-[#10B981]" />
            <h2 className="text-lg font-bold text-[#ECFDF5]">Your Saved Interests</h2>
          </div>
          <span className="bg-[#162A23] text-[#10B981] text-xs font-extrabold px-3 py-1 rounded-full border border-[#1F3D32]">
            {user.interests.length} Active Topics
          </span>
        </div>

        {user.interests.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#07130F]/60 rounded-xl border border-dashed border-[#1F3D32]">
            <Tag className="w-10 h-10 text-[#9CA3AF]/40 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#ECFDF5]">No Interests Added Yet</h3>
            <p className="text-xs text-[#9CA3AF] mt-1 max-w-sm mx-auto">
              Add topics above or pick from suggested topics to start receiving custom recommendations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {user.interests.map((interest) => (
              <div
                key={interest}
                id={`interest-card-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                className="flex items-center justify-between p-3.5 bg-[#162A23] border border-[#1F3D32] hover:border-[#10B981]/50 rounded-xl transition-all group"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0" />
                  <span className="text-sm font-bold text-[#ECFDF5] truncate">{interest}</span>
                </div>
                <button
                  id={`remove-interest-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => handleRemoveInterest(interest)}
                  disabled={loading}
                  title={`Remove ${interest}`}
                  className="p-1.5 text-[#9CA3AF] hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors opacity-80 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
