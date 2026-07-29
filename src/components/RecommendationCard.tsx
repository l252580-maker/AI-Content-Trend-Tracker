import React, { useState } from 'react';
import { RecommendationItem } from '../types';
import { CheckCircle2, BookmarkCheck, ArrowRight, Sparkles, Clock, Globe, ShieldAlert, Check } from 'lucide-react';

interface RecommendationCardProps {
  item: RecommendationItem;
  isCovered: boolean;
  onConfirmSelection: (topic: string, interest: string, summary: string) => Promise<void>;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  item,
  isCovered,
  onConfirmSelection,
}) => {
  const [selectedForConfirmation, setSelectedForConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirmSelection(item.topic, item.interest, item.summary);
      setSelectedForConfirmation(false);
    } catch (err) {
      console.error('Failed to confirm selection', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id={`recommendation-card-${item.id}`}
      className={`bg-[#0F1E18] text-[#ECFDF5] rounded-2xl border p-5 sm:p-6 transition-all shadow-md flex flex-col justify-between relative overflow-hidden ${
        isCovered
          ? 'border-[#10B981]/50 bg-emerald-950/20'
          : selectedForConfirmation
          ? 'border-[#14B8A6] ring-2 ring-[#14B8A6]/30'
          : 'border-[#1F3D32] hover:border-[#10B981]/40 hover:shadow-xl'
      }`}
    >
      {/* Top Meta Bar */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold px-2.5 py-1 bg-[#162A23] text-[#14B8A6] rounded-lg border border-[#1F3D32]">
              {item.interest}
            </span>
            <span className="text-xs font-semibold text-[#9CA3AF] flex items-center space-x-1">
              <Globe className="w-3 h-3 text-[#9CA3AF]" />
              <span>{item.source}</span>
            </span>
          </div>

          {/* Gemini Relevance Score Badge */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-amber-950/40 text-[#FBBF24] rounded-full border border-amber-500/30">
            <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            <span className="text-xs font-extrabold">{item.score}/100 Score</span>
          </div>
        </div>

        {/* Topic Title */}
        <h3 className="text-base sm:text-lg font-bold text-[#ECFDF5] leading-snug mb-2">
          {item.topic}
        </h3>

        {/* Summary Snippet */}
        <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed mb-3">
          {item.summary}
        </p>

        {/* Why Recommended Reason Box */}
        <div className="p-3 bg-[#07130F] rounded-xl border border-[#1F3D32] text-xs text-[#ECFDF5]/80 mb-4 flex items-start space-x-2">
          <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#ECFDF5]">Why recommended: </span>
            <span>{item.why_recommended}</span>
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="pt-3 border-t border-[#1F3D32] flex items-center justify-between">
        <div className="flex items-center space-x-1 text-[11px] text-[#9CA3AF] font-medium">
          <Clock className="w-3 h-3" />
          <span>{item.published_at}</span>
        </div>

        {isCovered ? (
          <div className="flex items-center space-x-1.5 text-xs font-bold text-[#10B981] bg-[#162A23] px-3 py-1.5 rounded-xl border border-[#10B981]/40">
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            <span>Topic Covered</span>
          </div>
        ) : selectedForConfirmation ? (
          <div className="flex items-center space-x-2">
            <button
              id={`cancel-select-btn-${item.id}`}
              onClick={() => setSelectedForConfirmation(false)}
              disabled={submitting}
              className="text-xs font-semibold px-3 py-1.5 text-[#9CA3AF] hover:text-[#ECFDF5] rounded-lg hover:bg-[#162A23] transition-colors"
            >
              Cancel
            </button>
            <button
              id={`confirm-select-btn-${item.id}`}
              onClick={handleConfirm}
              disabled={submitting}
              className="flex items-center space-x-1.5 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-3.5 h-3.5 border-2 border-[#07130F] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm Selection</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            id={`select-topic-btn-${item.id}`}
            onClick={() => setSelectedForConfirmation(true)}
            className="flex items-center space-x-1.5 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            <span>Select Topic</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
