import React from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  ArrowRight, 
  FileText, 
  Sparkles, 
  Award, 
  BookOpen, 
  Globe, 
  Mail, 
  Users, 
  Plus, 
  Play,
  CheckCircle2
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onStart, onLogin }: LandingPageProps) {
  return (
    <div className="relative min-h-screen bg-background text-on-surface overflow-x-hidden">
      {/* Global Background Shader Overlay */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-secondary/8 blur-[130px] rounded-full animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-primary/8 blur-[160px] rounded-full animate-pulse-slow" style={{ animationDelay: '-2s' }}></div>
      </div>

      {/* Navigation Header */}
      <header className="fixed top-0 w-full z-40 bg-white/75 backdrop-blur-glass border-b border-outline-variant shadow-sm shadow-primary/2 flex justify-between items-center px-6 md:px-12 py-4">
        <div className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-all" onClick={onLogin}>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <GraduationCap className="text-primary w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-primary">Student Vault</span>
            <span className="text-[10px] text-on-surface-variant font-mono tracking-widest uppercase">Vibrant Palette</span>
          </div>
        </div>
        
        <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-on-surface-variant">
          <a className="hover:text-primary transition-colors cursor-pointer" href="#features">Features</a>
          <a className="hover:text-primary transition-colors cursor-pointer" href="#pricing">Pricing</a>
          <a className="hover:text-primary transition-colors cursor-pointer" href="#about">About</a>
        </nav>
        
        <div className="flex items-center gap-2 md:gap-3">
          <button 
            onClick={onLogin} 
            className="px-3 py-1.5 md:px-5 md:py-2 rounded-full font-semibold text-[10px] md:text-xs tracking-wide border border-primary/20 text-primary hover:bg-primary/5 transition-colors cursor-pointer"
          >
            Login
          </button>
          <button 
            onClick={onStart} 
            className="px-3 py-1.5 md:px-5 md:py-2 rounded-full font-semibold text-[10px] md:text-xs tracking-wide bg-primary text-on-primary glow-button font-bold cursor-pointer transition-all"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative pt-36 pb-24 px-6 md:px-12 max-w-[1440px] mx-auto">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center mb-32 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full bg-primary/5 border border-primary/10 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="font-semibold text-[11px] text-primary tracking-widest uppercase">The Future of Learning</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4.5xl md:text-6xl font-extrabold max-w-4xl text-on-surface mb-6 leading-[1.1] tracking-tight"
          >
            Your Academic Life, <br />
            <span className="text-secondary italic drop-shadow-[0_0_20px_rgba(244,63,94,0.15)]">Organized Forever</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base md:text-lg text-on-surface-variant max-w-2xl mb-12 font-light leading-relaxed"
          >
            One Place for Every Note, Certificate, Course and Achievement. Experience digital zen for the modern high-achiever.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-5"
          >
            <button 
              onClick={onStart} 
              className="px-9 py-4 rounded-full text-base font-bold bg-primary text-on-primary glow-button flex items-center gap-2.5 group cursor-pointer"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </button>
            <button 
              onClick={onStart}
              className="px-9 py-4 rounded-full text-base font-semibold border border-outline hover:bg-slate-100 transition-all text-on-surface flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4.5 h-4.5 fill-current text-on-surface-variant" />
              Watch Demo
            </button>
          </motion.div>

          {/* Interactive Mockup Preview Frame */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="mt-20 w-full max-w-5xl mx-auto relative px-2 cursor-pointer"
            onClick={onStart}
          >
            <div className="glass-card rounded-[40px] overflow-hidden shadow-2xl group p-2 bg-white border border-outline-variant">
              <div className="relative overflow-hidden rounded-[32px]">
                <img 
                  className="w-full h-auto aspect-video object-cover group-hover:scale-[1.015] transition-transform duration-700" 
                  alt="Student Vault UI Workspace Mockup"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7EJXX8OZb_BOQFLtUupAvm0sR3U-HDxAIrgraLAEKNVAsLfqnvDEpISENspeoPIf4XwUJuu5XLg00GnQYgiSNfqdUJ3wC-eHtYROLquUEPV-aG05h0EwI_ZZ675pVGJbYkgi1nA0M8BHClz_STIwvAl1yjPL6BXwaW-DzxGL4CVDwUUDBq8O7oIlWPN8NyJJT5m6MSmTwSCC8QUBha_2PyKVfyBbFLqlW_9qjJmarMbOUwPyZ8UV-qLJs5sBX7rbaWN4L-oVvR5M"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none"></div>
              </div>
            </div>
            
            {/* Ambient decorative glowing particles */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 blur-[60px] rounded-full pointer-events-none animate-pulse"></div>
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-secondary/20 blur-[60px] rounded-full pointer-events-none animate-pulse" style={{ animationDelay: '1s' }}></div>
          </motion.div>
        </section>

        {/* Features Bento Grid */}
        <section className="mb-32 pt-12" id="features">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4.5xl font-bold tracking-tight text-on-surface mb-4">
              Precision Tools for Excellence
            </h2>
            <p className="text-base text-on-surface-variant font-light max-w-lg mx-auto">
              Everything you need to master your curriculum and unlock your academic flow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[280px]">
            {/* Bento Box 1: Note Management */}
            <div 
              onClick={onStart}
              className="md:col-span-8 glass-card rounded-[32px] p-8 flex flex-col justify-between group overflow-hidden relative cursor-pointer bg-white text-left"
            >
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 border border-primary/15">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-2">Note Management</h3>
                <p className="text-on-surface-variant text-sm font-light max-w-md leading-relaxed">
                  Hierarchical tagging, rich markdown support, code highlight integration, and instant search for all your lectures, formulas, and research.
                </p>
              </div>
              <div className="mt-auto flex items-center gap-1.5 text-primary text-xs font-semibold group-hover:translate-x-1 transition-transform">
                <span>Configure Notes Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </div>
              
              {/* Abs decoration */}
              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-primary/5 blur-3xl rounded-full group-hover:scale-125 transition-transform duration-700 pointer-events-none"></div>
            </div>

            {/* Bento Box 2: AI Assistant */}
            <div 
              onClick={onStart}
              className="md:col-span-4 glass-card rounded-[32px] p-8 flex flex-col justify-between text-center bg-secondary-container/30 border-secondary/15 cursor-pointer group hover:bg-secondary-container/40"
            >
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mb-6 glow-purple border border-secondary/20">
                  <Sparkles className="w-8 h-8 fill-current text-secondary" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-2 text-secondary">AI Study Assistant</h3>
                <p className="text-on-surface-variant text-sm font-light leading-relaxed">
                  Personalized tutoring, exam generation, and instant summaries powered by your actual notes.
                </p>
              </div>
              <div className="text-secondary text-xs font-semibold flex items-center justify-center gap-1 group-hover:scale-105 transition-transform">
                <span>Consult Tutor</span>
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Bento Box 3: Certificate Vault */}
            <div 
              onClick={onStart}
              className="md:col-span-4 glass-card rounded-[32px] p-8 flex flex-col justify-between items-start cursor-pointer bg-primary-container/20 border-primary/10 hover:bg-primary-container/35 group"
            >
              <div className="w-full text-left">
                <div className="w-12 h-12 rounded-xl bg-primary-container/25 flex items-center justify-center text-primary mb-6 border border-primary/20">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-2">Certificate Vault</h3>
                <p className="text-on-surface-variant text-sm font-light leading-relaxed">
                  Secure, verifiable, and structured repository for all your professional qualifications, licenses, and achievements.
                </p>
              </div>
              <div className="w-full space-y-2 mt-auto text-left">
                <div className="flex justify-between text-[11px] font-mono text-on-surface-variant">
                  <span>VERIFICATION AUDIT</span>
                  <span className="text-primary font-bold">88% COMPLETE</span>
                </div>
                <div className="w-full h-1 bg-outline rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary w-[88%] rounded-full shadow-[0_0_10px_rgba(79,70,229,0.2)]"></div>
                </div>
              </div>
            </div>

            {/* Bento Box 4: Course Tracking */}
            <div 
              onClick={onStart}
              className="md:col-span-8 glass-card rounded-[32px] p-8 flex items-center justify-between gap-8 group cursor-pointer overflow-hidden relative bg-white"
            >
              <div className="flex-1 flex flex-col justify-between h-full relative z-10 text-left">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 border border-primary/15">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight mb-2">Course Tracking</h3>
                  <p className="text-on-surface-variant text-sm font-light leading-relaxed max-w-md">
                    Visualize your progress across multiple semesters with integrated timeline schedules, GPA monitors, and grade trends.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-primary text-xs font-semibold group-hover:translate-x-1 transition-transform">
                  <span>Open Course Maps</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
              
              <div className="hidden lg:flex w-44 h-44 shrink-0 relative items-center justify-center">
                <img 
                  className="w-full h-full object-contain filter drop-shadow-2xl group-hover:rotate-6 group-hover:scale-105 transition-all duration-700" 
                  alt="Stylized Graduation Cap and Book Hologram"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXu0yYPoUHRsp3wAjFpmjMjbtkMVvFWdMG9TNVJKQpGlY43T3Dy2Rl-LnGI4wl5mAPwLxOvZ1yBqXc5Ded-Cwhh3hWQt6M42kY-VgeN0puwXcH7FMSv0791oCdOiON_is67WTHvENCQInakKge6Zy0YTAyMvnzKD7g_SORMkic5l4YJEgIpy7EDm2xz9MJCqNwzuxQgqVlmKbRd4HeDKDWvIrFhjDo1oQRFhPHJ1r-AbAKl_dC-IN0wEFySrhkcdpzkdLCs8ZIWYdok"
                  referrerPolicy="no-referrer"
                />
              </div>
              
              <div className="absolute -right-6 -top-6 w-36 h-36 bg-secondary/5 blur-3xl rounded-full pointer-events-none"></div>
            </div>
          </div>
        </section>

        {/* Pricing/Zen Philosophy Section */}
        <section className="mb-32 text-center" id="pricing">
          <div className="max-w-3xl mx-auto glass-card rounded-[32px] p-8 md:p-12 border-outline-variant bg-white">
            <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-xs tracking-wider uppercase font-semibold mb-6">
              ZEN MEMBERSHIP
            </div>
            <h2 className="text-2xl md:text-3.5xl font-bold text-on-surface mb-3 tracking-tight">
              One Membership, Infinite Zen
            </h2>
            <p className="text-on-surface-variant text-sm font-light mb-8 max-w-lg mx-auto">
              Academic pressure is high, but your workspace shouldn't be. Experience the premier layout for high-achievers.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-xl mx-auto mb-8 font-light text-sm">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <span>Unlimited Notes & Tagging</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <span>Real-Time Cloud Backups</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <span>Full Verifiable Certificate Vault</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <span>24/7 AI Assistant Tutoring</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex items-baseline gap-1.5 mb-2">
                <span className="text-4xl font-extrabold text-primary">$0</span>
                <span className="text-xs text-on-surface-variant font-mono uppercase tracking-wider">Free for students</span>
              </div>
              <span className="text-[10px] text-on-surface-variant tracking-wider uppercase font-semibold">Limited preview promotion</span>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="glass-card rounded-[40px] p-12 md:p-24 text-center relative overflow-hidden shimmer-border bg-white border-outline-variant" id="about">
          {/* Neon focus element */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
          
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-extrabold text-on-surface mb-6 tracking-tight leading-tight">
              Ready to reach your potential?
            </h2>
            <p className="text-base md:text-lg text-on-surface-variant max-w-xl mx-auto mb-10 font-light leading-relaxed">
              Join 50,000+ students who have transformed their study habits, organized their files, and entered digital zen with Student Vault.
            </p>
            <div className="flex justify-center">
              <button 
                onClick={onStart} 
                className="px-12 py-5 rounded-full text-base md:text-lg bg-primary text-on-primary font-bold glow-button active:scale-95 cursor-pointer flex items-center gap-2 group"
              >
                Start Your Journey Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white py-16 px-6 md:px-12 border-t border-outline-variant">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-left">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2 cursor-pointer" onClick={onLogin}>
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                <GraduationCap className="text-primary w-5.5 h-5.5" />
              </div>
              <span className="text-lg font-bold text-primary">Student Vault</span>
            </div>
            <p className="text-on-surface-variant text-sm font-light leading-relaxed">
              The unified digital workspace and operating system for high-achieving students worldwide. Crafting environments that foster focus and clarity.
            </p>
          </div>
          
          <div>
            <h4 className="text-on-surface font-semibold text-sm mb-6 uppercase tracking-wider">Product</h4>
            <ul className="flex flex-col gap-4 text-sm text-on-surface-variant font-light">
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Note Management</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Certificate Vault</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">AI Assistant</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Integrations</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-on-surface font-semibold text-sm mb-6 uppercase tracking-wider">Resources</h4>
            <ul className="flex flex-col gap-4 text-sm text-on-surface-variant font-light">
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Pricing Plans</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Student Blog</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">University Program</a></li>
              <li><a onClick={onStart} className="hover:text-primary transition-colors cursor-pointer">Help Center</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-on-surface font-semibold text-sm mb-6 uppercase tracking-wider">Connect</h4>
            <p className="text-on-surface-variant text-sm font-light mb-6">Stay updated with academic updates.</p>
            <div className="flex gap-4">
              <a onClick={onStart} className="w-10 h-10 rounded-full bg-slate-100 border border-outline flex items-center justify-center hover:bg-primary/15 hover:text-primary hover:border-primary/30 transition-all cursor-pointer">
                <Globe className="w-4.5 h-4.5" />
              </a>
              <a onClick={onStart} className="w-10 h-10 rounded-full bg-slate-100 border border-outline flex items-center justify-center hover:bg-primary/15 hover:text-primary hover:border-primary/30 transition-all cursor-pointer">
                <Mail className="w-4.5 h-4.5" />
              </a>
              <a onClick={onStart} className="w-10 h-10 rounded-full bg-slate-100 border border-outline flex items-center justify-center hover:bg-primary/15 hover:text-primary hover:border-primary/30 transition-all cursor-pointer">
                <Users className="w-4.5 h-4.5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="max-w-[1440px] mx-auto mt-16 pt-8 border-t border-outline-variant flex flex-col md:flex-row justify-between text-xs text-on-surface-variant/60 font-light">
          <p>© 2026 Student Vault. All rights reserved.</p>
          <div className="flex gap-8 mt-4 md:mt-0">
            <a onClick={onStart} className="hover:text-primary cursor-pointer">Privacy Policy</a>
            <a onClick={onStart} className="hover:text-primary cursor-pointer">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* Floating Action Button (FAB) */}
      <button 
        onClick={onStart}
        className="fixed bottom-8 right-8 w-15 h-15 rounded-full bg-secondary-container text-secondary flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 shadow-lg cursor-pointer hover:shadow-secondary/25 group"
      >
        <Plus className="w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
      </button>
    </div>
  );
}
