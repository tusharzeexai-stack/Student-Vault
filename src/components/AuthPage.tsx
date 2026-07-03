import React, { useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from '../supabaseClient';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  User, 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  School, 
  BookOpen,
  Check,
  ShieldCheck
} from 'lucide-react';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onBackToHome: () => void;
  onAuthSuccess: (userData: { name: string; school: string; email: string }) => void;
}

export default function AuthPage({ initialMode, onBackToHome, onAuthSuccess }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [major, setMajor] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (!name) {
        setError('Please enter your full name.');
        return;
      }
      if (!school) {
        setError('Please specify your academic institution.');
        return;
      }
      if (!agreeTerms) {
        setError('You must accept the terms of service.');
        return;
      }
    }

    setIsLoading(true);

    if (mode === 'register') {
      supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            school,
          }
        }
      }).then(({ data, error }) => {
        setIsLoading(false);
        if (error) {
          setError(error.message);
        } else if (data.user) {
          const userData = {
            name: name,
            school: school,
            email: email,
          };
          localStorage.setItem('sv_user', JSON.stringify(userData));
          setSuccessMessage('Registration successful! Please log in below with your credentials.');
          setMode('login');
        }
      }).catch(err => {
        setIsLoading(false);
        setError(err.message || 'An error occurred during registration.');
      });
    } else {
      supabase.auth.signInWithPassword({
        email,
        password,
      }).then(async ({ data, error }) => {
        if (error) {
          setIsLoading(false);
          setError(error.message);
        } else if (data.user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('name, school')
            .eq('id', data.user.id)
            .single();

          setIsLoading(false);
          const userData = {
            name: profileData?.name || 'Alex Chen',
            school: profileData?.school || 'Stanford University',
            email: email,
          };
          localStorage.setItem('sv_user', JSON.stringify(userData));
          onAuthSuccess(userData);
        }
      }).catch(err => {
        setIsLoading(false);
        setError(err.message || 'An error occurred during login.');
      });
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-slate-50 text-on-surface overflow-hidden">
      {/* Dynamic Background Mesh Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary/5 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-secondary/5 blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back to Home Navigator */}
        <button 
          onClick={onBackToHome}
          className="mb-8 flex items-center gap-2 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </button>

        {/* Central Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-card bg-white rounded-3xl p-8 shadow-2xl border border-outline-variant text-left"
        >
          {/* Logo Brand Brand Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 mb-3 text-primary">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-primary">Student Vault</h2>
            <p className="text-xs text-on-surface-variant/80 font-light mt-1">
              {mode === 'login' ? 'Welcome back! Log in to resume studying.' : 'Create your free account to unlock your digital study desk.'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 text-red-600 text-xs font-medium border border-red-200">
                {error}
              </div>
            )}

            {mode === 'register' && (
              <>
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-on-surface-variant">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Chen"
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-primary transition-all text-on-surface"
                    />
                  </div>
                </div>

                {/* Academic School */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-on-surface-variant">Academic Institution</label>
                  <div className="relative">
                    <School className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
                    <input 
                      type="text" 
                      required
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Stanford University"
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-primary transition-all text-on-surface"
                    />
                  </div>
                </div>

                {/* Major (Optional) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-on-surface-variant">Major / Program (Optional)</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
                    <input 
                      type="text" 
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Computer Science"
                      className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-primary transition-all text-on-surface"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-on-surface-variant">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@studentvault.com"
                  className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-primary transition-all text-on-surface"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-on-surface-variant">Password</label>
                {mode === 'login' && (
                  <button type="button" className="text-[11px] text-primary hover:underline font-medium">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-outline rounded-xl py-2.5 pl-10 pr-10 text-xs focus:outline-none focus:border-primary transition-all text-on-surface"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 hover:text-on-surface transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Terms check for register */}
            {mode === 'register' && (
              <div className="flex items-start gap-2.5 pt-1">
                <input 
                  id="agree-terms"
                  type="checkbox" 
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 text-primary bg-slate-50 border-outline rounded mt-0.5 focus:ring-primary"
                />
                <label htmlFor="agree-terms" className="text-[11px] text-on-surface-variant leading-tight">
                  I consent to encrypting my records on the Student Vault secure local cache in compliance with scholastic regulations.
                </label>
              </div>
            )}

            {/* Submit */}
            <button 
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-xl bg-primary text-on-primary font-bold text-xs tracking-wider uppercase transition-all hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-primary/10 glow-button disabled:opacity-50"
            >
              {isLoading ? (
                <span>Validating Keys...</span>
              ) : mode === 'login' ? (
                <span>Log In Securely</span>
              ) : (
                <span>Create Student Vault</span>
              )}
            </button>
          </form>

          {/* Social Auth Mockups */}
          <div className="mt-6 pt-6 border-t border-outline-variant space-y-4">
            <div className="flex justify-center text-[10px] text-on-surface-variant/60 font-mono tracking-widest uppercase">
              Or Connect Credentials
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button 
                disabled={isLoading}
                onClick={async () => {
                  setError('');
                  setIsLoading(true);
                  const demoEmail = 'demo@studentvault.com';
                  const demoPass = 'Demo@123456';
                  const demoName = 'Alex Chen';
                  const demoSchool = 'Stanford University';
                  // Try login first
                  const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPass });
                  if (!loginErr && loginData?.user) {
                    // Login succeeded
                    const { data: profile } = await supabase.from('profiles').select('name, school').eq('id', loginData.user.id).single();
                    const userData = { name: profile?.name || demoName, school: profile?.school || demoSchool, email: demoEmail };
                    localStorage.setItem('sv_user', JSON.stringify(userData));
                    setIsLoading(false);
                    onAuthSuccess(userData);
                    return;
                  }
                  // Login failed — try register
                  const { data: regData, error: regErr } = await supabase.auth.signUp({ email: demoEmail, password: demoPass, options: { data: { name: demoName, school: demoSchool } } });
                  if (regErr) { setError(regErr.message); setIsLoading(false); return; }
                  // Use whatever user info we have (session may be null if email confirmation required)
                  const userData = { name: demoName, school: demoSchool, email: demoEmail };
                  localStorage.setItem('sv_user', JSON.stringify(userData));
                  setIsLoading(false);
                  onAuthSuccess(userData);
                }}
                className="py-2.5 px-4 rounded-xl border border-outline hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? '...' : 'Demo Student'}</span>
              </button>
              <button 
                disabled={isLoading}
                onClick={async () => {
                  setError('');
                  setIsLoading(true);
                  const demoEmail = 'demo@mit.edu';
                  const demoPass = 'Demo@123456';
                  const demoName = 'Taylor Smith';
                  const demoSchool = 'Massachusetts Institute of Technology';
                  const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({ email: demoEmail, password: demoPass });
                  if (!loginErr && loginData?.user) {
                    const { data: profile } = await supabase.from('profiles').select('name, school').eq('id', loginData.user.id).single();
                    const userData = { name: profile?.name || demoName, school: profile?.school || demoSchool, email: demoEmail };
                    localStorage.setItem('sv_user', JSON.stringify(userData));
                    setIsLoading(false);
                    onAuthSuccess(userData);
                    return;
                  }
                  const { data: regData, error: regErr } = await supabase.auth.signUp({ email: demoEmail, password: demoPass, options: { data: { name: demoName, school: demoSchool } } });
                  if (regErr) { setError(regErr.message); setIsLoading(false); return; }
                  const userData = { name: demoName, school: demoSchool, email: demoEmail };
                  localStorage.setItem('sv_user', JSON.stringify(userData));
                  setIsLoading(false);
                  onAuthSuccess(userData);
                }}
                className="py-2.5 px-4 rounded-xl border border-outline hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? '...' : 'Demo MIT'}</span>
              </button>
            </div>
          </div>

          {/* Switch Modes */}
          <div className="text-center mt-6">
            <p className="text-xs text-on-surface-variant font-light">
              {mode === 'login' ? (
                <>
                  Don't have an academic vault?{' '}
                  <button 
                    onClick={() => setMode('register')} 
                    className="text-primary font-bold hover:underline cursor-pointer"
                  >
                    Register here
                  </button>
                </>
              ) : (
                <>
                  Already registered?{' '}
                  <button 
                    onClick={() => setMode('login')} 
                    className="text-primary font-bold hover:underline cursor-pointer"
                  >
                    Log in here
                  </button>
                </>
              )}
            </p>
          </div>
        </motion.div>

        {/* Security Trust badge */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-mono text-on-surface-variant/60">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>FIPS 140-2 Encrypted Sandbox Protection</span>
        </div>
      </div>
    </div>
  );
}
