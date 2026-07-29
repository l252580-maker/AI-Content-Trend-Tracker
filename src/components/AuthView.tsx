import React, { useState } from 'react';
import { UserProfile } from '../types';
import { UserPlus, LogIn, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';

interface AuthViewProps {
  onAuthSuccess: (user: UserProfile) => void;
}

const PRESET_TOPICS = [
  'Artificial Intelligence',
  'Electric Vehicles',
  'Cybersecurity',
  'Fintech & DeFi',
  'Renewable Energy',
  'Space Exploration',
  'Biohacking & Health',
  'Quantum Computing'
];

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Artificial Intelligence',
    'Cybersecurity'
  ]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleInterest = (topic: string) => {
    if (selectedInterests.includes(topic)) {
      setSelectedInterests(selectedInterests.filter(t => t !== topic));
    } else {
      setSelectedInterests([...selectedInterests, topic]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const body = mode === 'signup'
        ? { username: username.trim(), password: password.trim(), initial_interests: selectedInterests }
        : { username: username.trim(), password: password.trim() };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Authentication failed');
      }

      onAuthSuccess(data);
    } catch (err: any) {
      setError(err.message || 'Authentication error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'alex', password: 'password123' })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Demo login failed');
      onAuthSuccess(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#07130F]">
      <div className="max-w-md w-full bg-[#0F1E18] rounded-2xl shadow-2xl border border-[#1F3D32] overflow-hidden text-[#ECFDF5]">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#162A23] via-[#0F1E18] to-[#162A23] border-b border-[#1F3D32] p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="w-12 h-12 bg-[#10B981]/10 rounded-xl flex items-center justify-center mx-auto mb-3 border border-[#10B981]/30">
            <Sparkles className="w-6 h-6 text-[#FBBF24]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#ECFDF5]">Welcome to PulsePoint</h2>
          <p className="text-xs text-[#9CA3AF] mt-1 max-w-xs mx-auto">
            AI-powered news recommendations tailored to your personal interests
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#1F3D32] bg-[#07130F]/80 p-1">
          <button
            id="tab-signup"
            type="button"
            onClick={() => { setMode('signup'); setError(null); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-2 ${
              mode === 'signup'
                ? 'bg-[#162A23] text-[#10B981] shadow-xs border border-[#10B981]/30'
                : 'text-[#9CA3AF] hover:text-[#ECFDF5]'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Account</span>
          </button>
          <button
            id="tab-login"
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-2 ${
              mode === 'login'
                ? 'bg-[#162A23] text-[#10B981] shadow-xs border border-[#10B981]/30'
                : 'text-[#9CA3AF] hover:text-[#ECFDF5]'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#ECFDF5] mb-1 uppercase tracking-wider">
              Unique Username
            </label>
            <input
              id="auth-username-input"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. sarah_tech"
              className="w-full px-3.5 py-2.5 bg-[#07130F] border border-[#1F3D32] rounded-xl text-sm font-medium text-[#ECFDF5] placeholder-[#9CA3AF]/50 focus:bg-[#07130F] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] transition-all"
            />
            <p className="text-[11px] text-[#9CA3AF] mt-1">
              Your interests and covered topics will be stored under this username.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#ECFDF5] mb-1 uppercase tracking-wider">
              Password
            </label>
            <input
              id="auth-password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-[#07130F] border border-[#1F3D32] rounded-xl text-sm font-medium text-[#ECFDF5] placeholder-[#9CA3AF]/50 focus:bg-[#07130F] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] transition-all"
            />
          </div>

          {mode === 'signup' && (
            <div className="pt-2 border-t border-[#1F3D32]">
              <label className="block text-xs font-bold text-[#ECFDF5] mb-2 flex items-center justify-between">
                <span>Select Initial Interests</span>
                <span className="text-[10px] text-[#10B981] font-semibold">{selectedInterests.length} selected</span>
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {PRESET_TOPICS.map((topic) => {
                  const isSelected = selectedInterests.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleInterest(topic)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all flex items-center space-x-1 ${
                        isSelected
                          ? 'bg-[#162A23] border-[#10B981] text-[#10B981] font-bold'
                          : 'bg-[#07130F] border-[#1F3D32] text-[#9CA3AF] hover:bg-[#162A23]/60'
                      }`}
                    >
                      <span>{topic}</span>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-[#10B981]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            id="auth-submit-button"
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-[#10B981] hover:bg-[#059669] text-[#07130F] font-black text-sm py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-[#07130F] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{mode === 'signup' ? 'Complete Sign Up' : 'Sign In to Account'}</span>
              </>
            )}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#1F3D32]" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest text-[#9CA3AF] bg-[#0F1E18] px-2">
              Or Instant Demo Access
            </div>
          </div>

          <button
            id="auth-demo-button"
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full bg-[#162A23] hover:bg-[#1F3D32] text-[#ECFDF5] font-semibold text-xs py-2.5 rounded-xl border border-[#1F3D32] transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Continue as Demo User (@alex)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
