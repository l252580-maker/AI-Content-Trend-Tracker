import React, { useState, useEffect } from 'react';
import { UserProfile, RecommendationItem } from './types';
import { Header } from './components/Header';
import { AuthView } from './components/AuthView';
import { InterestsManager } from './components/InterestsManager';
import { RecommendationsView } from './components/RecommendationsView';
import { CoveredTopicsView } from './components/CoveredTopicsView';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'recommendations' | 'interests' | 'covered'>('recommendations');
  const [initializing, setInitializing] = useState<boolean>(true);

  // Persistent recommendations state across tab switches (runtime memory)
  const [recommendationCount, setRecommendationCount] = useState<number>(5);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [hasGeneratedRecommendations, setHasGeneratedRecommendations] = useState<boolean>(false);
  const [selectedFilterInterest, setSelectedFilterInterest] = useState<string>('all');

  // Initialize active user session from localStorage or load demo user
  useEffect(() => {
    const savedUsername = localStorage.getItem('pulsepoint_username') || 'alex';
    fetchUserProfile(savedUsername);
  }, []);

  const fetchUserProfile = async (username: string) => {
    setInitializing(true);
    try {
      const response = await fetch(`/api/user/profile?username=${encodeURIComponent(username)}`);
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        localStorage.setItem('pulsepoint_username', data.username);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to load user profile', err);
      setUser(null);
    } finally {
      setInitializing(false);
    }
  };

  const handleAuthSuccess = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    localStorage.setItem('pulsepoint_username', authenticatedUser.username);
    setActiveTab('recommendations');
    // Reset recommendations for newly signed in user
    setRecommendations([]);
    setHasGeneratedRecommendations(false);
    setSelectedFilterInterest('all');
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem('pulsepoint_username');
    setRecommendations([]);
    setHasGeneratedRecommendations(false);
    setSelectedFilterInterest('all');
  };

  const handleUserUpdated = (updatedUser: UserProfile) => {
    setUser(updatedUser);
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#07130F] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#10B981] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#9CA3AF]">Loading PulsePoint Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07130F] text-[#ECFDF5] font-sans selection:bg-[#10B981] selection:text-[#07130F] flex flex-col">
      {/* App Header */}
      <Header
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSignOut={handleSignOut}
        onOpenAuth={() => setUser(null)}
      />

      {/* Main Content Area */}
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        {!user ? (
          <AuthView onAuthSuccess={handleAuthSuccess} />
        ) : activeTab === 'recommendations' ? (
          <RecommendationsView
            user={user}
            onUpdateUser={handleUserUpdated}
            onNavigateToInterests={() => setActiveTab('interests')}
            recommendationCount={recommendationCount}
            setRecommendationCount={setRecommendationCount}
            recommendations={recommendations}
            setRecommendations={setRecommendations}
            hasGenerated={hasGeneratedRecommendations}
            setHasGenerated={setHasGeneratedRecommendations}
            selectedFilterInterest={selectedFilterInterest}
            setSelectedFilterInterest={setSelectedFilterInterest}
          />
        ) : activeTab === 'interests' ? (
          <InterestsManager
            user={user}
            onUpdateUser={handleUserUpdated}
            onNavigateToRecommendations={() => setActiveTab('recommendations')}
          />
        ) : (
          <CoveredTopicsView
            user={user}
            onUpdateUser={handleUserUpdated}
            onNavigateToRecommendations={() => setActiveTab('recommendations')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1F3D32] bg-[#0F1E18] py-6 text-center text-xs text-[#9CA3AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] inline-block animate-pulse" />
            <span>PulsePoint AI • Multi-Interest Recommendation Engine</span>
          </span>
          <span>Powered by Python FastAPI & Google Gemini AI</span>
        </div>
      </footer>
    </div>
  );
}
