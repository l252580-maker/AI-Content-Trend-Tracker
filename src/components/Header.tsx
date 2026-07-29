import React from 'react';
import { UserProfile } from '../types';
import { Sparkles, BookmarkCheck, Tag, LogOut, User, Compass, Zap } from 'lucide-react';

interface HeaderProps {
  user: UserProfile | null;
  activeTab: 'recommendations' | 'interests' | 'covered';
  setActiveTab: (tab: 'recommendations' | 'interests' | 'covered') => void;
  onSignOut: () => void;
  onOpenAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  activeTab,
  setActiveTab,
  onSignOut,
  onOpenAuth,
}) => {
  return (
    <header className="border-b border-[#1F3D32] bg-[#0F1E18]/95 backdrop-blur-md sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('recommendations')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#14B8A6] flex items-center justify-center text-[#07130F] shadow-sm ring-1 ring-[#10B981]/30">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-[#ECFDF5] text-lg tracking-tight">PulsePoint</span>
                <span className="text-[10px] font-extrabold tracking-wider uppercase bg-[#162A23] text-[#10B981] px-2 py-0.5 rounded-full border border-[#1F3D32]">
                  AI Multi-Interest
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF] font-medium">Smart News & Topic Recommendations</p>
            </div>
          </div>

          {/* Nav Tabs */}
          {user && (
            <nav className="hidden md:flex items-center space-x-1 bg-[#07130F]/90 p-1 rounded-xl border border-[#1F3D32]">
              <button
                id="nav-recommendations-tab"
                onClick={() => setActiveTab('recommendations')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === 'recommendations'
                    ? 'bg-[#162A23] text-[#10B981] shadow-xs border border-emerald-500/30'
                    : 'text-[#9CA3AF] hover:text-[#ECFDF5] hover:bg-[#162A23]/50'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Recommendations</span>
              </button>

              <button
                id="nav-interests-tab"
                onClick={() => setActiveTab('interests')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === 'interests'
                    ? 'bg-[#162A23] text-[#10B981] shadow-xs border border-emerald-500/30'
                    : 'text-[#9CA3AF] hover:text-[#ECFDF5] hover:bg-[#162A23]/50'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>Interests</span>
                <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-[#10B981]/20 text-[#10B981] font-bold border border-[#10B981]/30">
                  {user.interests.length}
                </span>
              </button>

              <button
                id="nav-covered-tab"
                onClick={() => setActiveTab('covered')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === 'covered'
                    ? 'bg-[#162A23] text-[#10B981] shadow-xs border border-emerald-500/30'
                    : 'text-[#9CA3AF] hover:text-[#ECFDF5] hover:bg-[#162A23]/50'
                }`}
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>Covered Topics</span>
                <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-[#14B8A6]/20 text-[#14B8A6] font-bold border border-[#14B8A6]/30">
                  {user.covered_topics.length}
                </span>
              </button>
            </nav>
          )}

          {/* User Profile / Auth Action */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2.5 bg-[#162A23] hover:bg-[#1F3D32] px-3 py-1.5 rounded-xl border border-[#1F3D32] text-[#ECFDF5] transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-[#10B981] text-[#07130F] flex items-center justify-center font-black text-xs uppercase shadow-xs">
                    {user.username.charAt(0)}
                  </div>
                  <div className="text-left">
                    <span className="block text-xs font-bold text-[#ECFDF5] leading-none">@{user.username}</span>
                    <span className="text-[10px] text-[#9CA3AF] font-medium">{user.interests.length} topic areas</span>
                  </div>
                </div>

                <button
                  id="sign-out-button"
                  onClick={onSignOut}
                  title="Sign Out"
                  className="p-2 text-[#9CA3AF] hover:text-rose-400 hover:bg-rose-950/30 rounded-xl transition-colors border border-transparent hover:border-rose-900/40"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="open-auth-button"
                onClick={onOpenAuth}
                className="flex items-center space-x-2 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-extrabold text-sm px-4 py-2 rounded-xl transition-all shadow-md"
              >
                <User className="w-4 h-4" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Row */}
        {user && (
          <div className="md:hidden flex items-center justify-around py-2 border-t border-[#1F3D32]">
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`flex items-center space-x-1 text-xs font-semibold py-1.5 px-3 rounded-lg ${
                activeTab === 'recommendations' ? 'bg-[#162A23] text-[#10B981]' : 'text-[#9CA3AF]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Recommendations</span>
            </button>
            <button
              onClick={() => setActiveTab('interests')}
              className={`flex items-center space-x-1 text-xs font-semibold py-1.5 px-3 rounded-lg ${
                activeTab === 'interests' ? 'bg-[#162A23] text-[#10B981]' : 'text-[#9CA3AF]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Interests ({user.interests.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('covered')}
              className={`flex items-center space-x-1 text-xs font-semibold py-1.5 px-3 rounded-lg ${
                activeTab === 'covered' ? 'bg-[#162A23] text-[#10B981]' : 'text-[#9CA3AF]'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>Covered ({user.covered_topics.length})</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
