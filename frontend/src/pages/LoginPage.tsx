import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  ShieldAlert,
  User,
  Radio,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  Globe2,
  FileCheck
} from 'lucide-react';
import { api } from '../services/api';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'login' | 'register'
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Active Role Tab: 'PUBLIC_USER' | 'REPORTER' | 'ADMINISTRATOR'
  const [selectedRole, setSelectedRole] = useState<'PUBLIC_USER' | 'REPORTER' | 'ADMINISTRATOR'>('PUBLIC_USER');

  // Form Fields
  const [username, setUsername] = useState<string>('citizen');
  const [password, setPassword] = useState<string>('citizen123');
  const [email, setEmail] = useState<string>('citizen@vita.org');
  const [fullName, setFullName] = useState<string>('Public Community Observer');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Status
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Switch role tab and prefill demo credentials
  const handleRoleSelect = (role: 'PUBLIC_USER' | 'REPORTER' | 'ADMINISTRATOR') => {
    setSelectedRole(role);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (role === 'PUBLIC_USER') {
      setUsername('citizen');
      setPassword('citizen123');
      setEmail('citizen@vita.org');
      setFullName('Public Community Observer');
    } else if (role === 'REPORTER') {
      setUsername('reporter');
      setPassword('reporter123');
      setEmail('reporter@vita.org');
      setFullName('Disaster Field Correspondent');
    } else {
      setUsername('admin');
      setPassword('admin123');
      setEmail('admin@climate.gov.in');
      setFullName('Lead Climate Architect');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (authMode === 'login') {
        const res = await api.login({ username, password });
        localStorage.setItem('climate_token', res.access_token);
        localStorage.setItem('climate_role', res.role || selectedRole);
        localStorage.setItem('climate_user', res.username || username);
        
        // Notify other components (Header, Sidebar)
        window.dispatchEvent(new Event('auth-changed'));

        setSuccessMsg(`Welcome, ${res.username || username}! Redirecting...`);
        
        setTimeout(() => {
          if (res.role === 'ADMINISTRATOR') {
            navigate('/admin');
          } else if (res.role === 'REPORTER') {
            navigate('/alerts');
          } else {
            navigate('/');
          }
        }, 600);
      } else {
        // Registration
        await api.register({
          username,
          email,
          password,
          full_name: fullName,
          role: selectedRole
        });
        setSuccessMsg('Account created successfully! Logging you in...');
        
        // Auto-login after registration
        const res = await api.login({ username, password });
        localStorage.setItem('climate_token', res.access_token);
        localStorage.setItem('climate_role', res.role || selectedRole);
        localStorage.setItem('climate_user', res.username || username);
        window.dispatchEvent(new Event('auth-changed'));

        setTimeout(() => {
          navigate(selectedRole === 'REPORTER' ? '/alerts' : '/');
        }, 700);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      const detail = err.response?.data?.detail || 'Authentication failed. Please check your credentials.';
      setErrorMsg(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-xl bg-white/95 backdrop-blur-md rounded-2xl border border-[#D8E7DA] shadow-xl p-6 sm:p-8 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#EBF3EC] border border-[#BCD5BF] text-xs font-bold text-[#3E5643]">
            <Globe2 className="w-3.5 h-3.5 text-[#4D6D53]" />
            <span>VITA GEOINT Authentication Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {authMode === 'login' ? 'Sign In to Your Workspace' : 'Create a New Account'}
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {authMode === 'login'
              ? 'Select your access role below or use 1-click verified credentials to explore live geospatial intelligence.'
              : 'Register as a Public Citizen or Field Disaster Reporter to participate in real-time climate hazard reporting.'}
          </p>
        </div>

        {/* Role Selector Tabs (Public User vs Reporter vs Admin) */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Select Your Workspace Role:
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleRoleSelect('PUBLIC_USER')}
              className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                selectedRole === 'PUBLIC_USER'
                  ? 'bg-gradient-to-b from-[#EBF3EC] to-[#D8E7DA]/60 border-[#4D6D53] text-[#243326] shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <User className={`w-4 h-4 ${selectedRole === 'PUBLIC_USER' ? 'text-[#4D6D53]' : 'text-slate-400'}`} />
                {selectedRole === 'PUBLIC_USER' && <span className="w-2 h-2 rounded-full bg-[#4D6D53]"></span>}
              </div>
              <div className="text-xs font-bold leading-tight">Public User</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Citizen & Student</div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect('REPORTER')}
              className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                selectedRole === 'REPORTER'
                  ? 'bg-gradient-to-b from-[#EBF3EC] to-[#D8E7DA]/60 border-[#4D6D53] text-[#243326] shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Radio className={`w-4 h-4 ${selectedRole === 'REPORTER' ? 'text-amber-600' : 'text-slate-400'}`} />
                {selectedRole === 'REPORTER' && <span className="w-2 h-2 rounded-full bg-amber-600"></span>}
              </div>
              <div className="text-xs font-bold leading-tight">Field Reporter</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Hazard Volunteer</div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect('ADMINISTRATOR')}
              className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                selectedRole === 'ADMINISTRATOR'
                  ? 'bg-gradient-to-b from-[#EBF3EC] to-[#D8E7DA]/60 border-[#4D6D53] text-[#243326] shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <ShieldAlert className={`w-4 h-4 ${selectedRole === 'ADMINISTRATOR' ? 'text-rose-600' : 'text-slate-400'}`} />
                {selectedRole === 'ADMINISTRATOR' && <span className="w-2 h-2 rounded-full bg-rose-600"></span>}
              </div>
              <div className="text-xs font-bold leading-tight">Administrator</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Lead Architect</div>
            </button>
          </div>
        </div>

        {/* 1-Click Fast Demo Credentials Pill */}
        <div className="p-3 bg-gradient-to-r from-slate-50 via-[#F7FAF7] to-[#EBF3EC] border border-[#D8E7DA] rounded-xl flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#4D6D53] shrink-0" />
            <div>
              <span className="font-bold text-slate-800">1-Click Test Credentials: </span>
              <span className="font-mono text-[11px] text-[#3E5643] bg-white px-1.5 py-0.5 rounded border border-[#BCD5BF]">
                {username} / {password}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAuthSubmit}
            disabled={loading}
            className="px-2.5 py-1 bg-[#4D6D53] hover:bg-[#3E5643] text-white rounded-lg text-[11px] font-bold transition shadow-xs shrink-0"
          >
            {loading ? 'Logging in...' : 'Quick Sign In'}
          </button>
        </div>

        {/* Alerts / Success Banners */}
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D6D53]/20 focus:border-[#4D6D53]"
                placeholder="e.g. Ramesh Kumar"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D6D53]/20 focus:border-[#4D6D53]"
                placeholder="Enter your username"
              />
            </div>
          </div>

          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D6D53]/20 focus:border-[#4D6D53]"
                  placeholder="name@example.com"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D6D53]/20 focus:border-[#4D6D53]"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-[#4D6D53] to-[#7DA683] hover:from-[#3E5643] hover:to-[#628B68] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Authenticating...' : authMode === 'login' ? `Sign In as ${selectedRole.replace('_', ' ')}` : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Mode Switcher */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            {authMode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          </span>
          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className="font-bold text-[#4D6D53] hover:underline"
          >
            {authMode === 'login' ? 'Register as Public User or Reporter' : 'Sign in to existing account'}
          </button>
        </div>

        {/* Features by Role overview */}
        <div className="pt-2 text-[11px] text-slate-500 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
          <div className="font-bold text-slate-700">Capabilities for {selectedRole}:</div>
          {selectedRole === 'PUBLIC_USER' && (
            <div className="flex items-center space-x-1.5 text-slate-600">
              <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Full read access to 594 districts, live weather feeds, comparative radar, and PDF report downloads.</span>
            </div>
          )}
          {selectedRole === 'REPORTER' && (
            <div className="flex items-center space-x-1.5 text-slate-600">
              <Radio className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Direct field authorization to report localized flooding, earthquake damage, road cuts, and drought impacts.</span>
            </div>
          )}
          {selectedRole === 'ADMINISTRATOR' && (
            <div className="flex items-center space-x-1.5 text-slate-600">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>Full governance: adjust IPCC dimension weights, review field telemetry logs, and trigger NASA FIRMS sync.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
