import React, { useState } from 'react';
import { UserProfile } from '../types';

interface LandingProps {
  onSignup: (user: UserProfile, password?: string) => Promise<void>;
  onLogin: (user: UserProfile, password?: string) => Promise<void>;
}

const Landing: React.FC<LandingProps> = ({ onSignup, onLogin }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Client-side validation
    if (!isLogin && formData.password.length < 6) {
        setError("Password must be at least 6 characters.");
        setIsLoading(false);
        return;
    }

    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      email: formData.email,
      full_name: formData.full_name || 'User',
      company_name: formData.company_name || 'My Company'
    };

    try {
        if (isLogin) {
            await onLogin(profile, formData.password);
        } else {
            await onSignup(profile, formData.password);
        }
    } catch (err: any) {
        // Handle specific Supabase/Auth errors
        let msg = err.message || "An unexpected error occurred.";
        if (msg.includes("rate limit")) msg = "Too many attempts. Please wait a moment.";
        setError(msg);
    } finally {
        setIsLoading(false);
    }
  };

  // Visual cues for the "Questions" embedded in the image
  const questionPreviews = [
    { label: "AI Strategy", score: "1-10", color: "bg-indigo-500", delay: "0s" },
    { label: "Tool Stack", score: "Select", color: "bg-purple-500", delay: "1s" },
    { label: "Governance", score: "Check", color: "bg-green-500", delay: "2s" },
    { label: "Automation", score: "%", color: "bg-pink-500", delay: "3s" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden relative selection:bg-indigo-100 selection:text-indigo-900 font-['Plus_Jakarta_Sans']">
      
      {/* Background Decor */}
      <div className="blob bg-indigo-300 w-[800px] h-[800px] rounded-full top-[-20%] left-[-20%] mix-blend-multiply opacity-40 animate-pulse" style={{ animationDuration: '10s' }}></div>
      <div className="blob bg-purple-300 w-[600px] h-[600px] rounded-full bottom-[-10%] right-[-20%] mix-blend-multiply animation-delay-2000 opacity-40"></div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      {/* Navbar */}
      <nav className="relative z-50 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="text-2xl font-bold text-gray-900 tracking-tight">Teddy AI</span>
        </div>
        <div className="text-sm font-semibold text-gray-500 hidden sm:block">
           Trusted by 500+ CTOs
        </div>
      </nav>

      <main className="relative z-10 pt-6 pb-12 lg:pt-12 lg:pb-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          
          {/* Left Column: The Hook & Value Prop */}
          <div className="text-left relative z-20 pt-4">
            
            {/* Step 1: The Hook (Frustration/Readiness) */}
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-6">
              Are you frustrated that your AI investments aren't yielding the ROI you expected?
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-xl leading-relaxed font-medium">
              Answer 8 simple questions to uncover the invisible bottlenecks slowing you down and get a personalized roadmap in under 2 minutes.
            </p>
            
            {/* Step 2: The Value Proposition (Measure & Improve) */}
            <div className="space-y-6 mb-10">
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Measure & Improve These 3 Things:</div>
                
                <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Benchmark Your Strategy</h3>
                        <p className="text-gray-500 leading-snug">See exactly how your AI maturity compares to industry leaders.</p>
                    </div>
                </div>

                <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0 mt-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Identify Hidden Bottlenecks</h3>
                        <p className="text-gray-500 leading-snug">Find the specific gaps in your tool stack and team literacy.</p>
                    </div>
                </div>

                <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0 mt-1">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Get a Custom Action Plan</h3>
                        <p className="text-gray-500 leading-snug">Receive immediate, actionable steps to unlock 40% more efficiency.</p>
                    </div>
                </div>
            </div>

            {/* Step 3: Proof (Research/Authority) */}
            <div className="border-t border-gray-200 pt-6">
                <p className="text-xs font-bold text-gray-500 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    BASED ON RESEARCH FROM TOP INSTITUTIONS
                </p>
                <p className="text-sm text-gray-500 italic">
                    "Companies with high AI maturity achieve 50% higher revenue growth than their peers." — <span className="not-italic font-semibold text-gray-700">Harvard Business Review</span>
                </p>
            </div>
          </div>

          {/* Right Column: Clear CTA & Form */}
          <div className="relative mt-8 lg:mt-0">
             
             {/* Step 4: Clear CTA (Remove Resistance) */}
             <div className="relative z-10 bg-white/80 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 shadow-2xl hover:shadow-[0_40px_80px_-12px_rgba(79,70,229,0.2)] transition-all duration-500 group">
                 
                 {/* Floating Badges (Visual Proof/Trust) */}
                 <div className="absolute -top-4 -right-4 bg-green-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg transform rotate-3 group-hover:rotate-6 transition-transform">
                    100% Free Audit
                 </div>
                 <div className="absolute -bottom-4 -left-4 bg-indigo-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg transform -rotate-2 group-hover:-rotate-3 transition-transform flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Takes 2 Minutes
                 </div>

                 <div className="text-center mb-6">
                     <h2 className="text-2xl font-bold text-gray-900">
                        {isLogin ? 'Access Your Dashboard' : 'Get Your AI Score Now'}
                     </h2>
                     <p className="text-sm text-gray-500 mt-2">
                        {isLogin ? 'Welcome back, explorer.' : 'Join 2,000+ leaders optimizing their stack.'}
                     </p>
                 </div>

                 <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs font-semibold text-red-600 flex items-start gap-2">
                            <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <input
                                type="email"
                                required
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-gray-400 font-medium"
                                placeholder="Work Email Address"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                        </div>
                        
                        {!isLogin && (
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-gray-400 font-medium"
                                    placeholder="Full Name"
                                    value={formData.full_name}
                                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                                />
                                <input
                                    type="text"
                                    required
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-gray-400 font-medium"
                                    placeholder="Company Name"
                                    value={formData.company_name}
                                    onChange={e => setFormData({...formData, company_name: e.target.value})}
                                />
                            </div>
                        )}

                        <div>
                            <input
                                type="password"
                                required
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-gray-400 font-medium"
                                placeholder="Password"
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                            />
                            {!isLogin && (
                                <p className="text-[10px] text-gray-400 mt-1 ml-2">Min. 6 characters</p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base transition-all shadow-lg hover:shadow-indigo-500/40 transform hover:-translate-y-1 flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                            </>
                        ) : (
                            <>
                                {isLogin ? 'Login' : 'See My Results'}
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                            </>
                        )}
                    </button>
                    
                    {/* Security/Trust Note */}
                    <div className="flex justify-center items-center gap-4 pt-2">
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-semibold uppercase">
                            <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                            Secure & Private
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-semibold uppercase">
                             <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                             No Credit Card
                        </div>
                    </div>
                 </form>

                 <div className="mt-4 text-center border-t border-gray-100 pt-4">
                    <button 
                        onClick={() => { setIsLogin(!isLogin); setError(null); }}
                        className="text-xs font-semibold text-gray-500 hover:text-indigo-600 transition-colors"
                    >
                        {isLogin ? "Need an account? Start Free Audit" : "Already have an account? Log in"}
                    </button>
                 </div>
             </div>
             
             {/* Floating Question Visuals (Retained for engagement) */}
             <div className="absolute top-10 -right-12 w-full h-full pointer-events-none hidden lg:block">
                 {questionPreviews.map((q, i) => (
                     <div 
                        key={i}
                        className={`absolute bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-gray-100 flex items-center gap-3 animate-float`}
                        style={{ 
                            top: `${i * 25}%`, 
                            right: i % 2 === 0 ? '-30px' : 'auto', 
                            left: i % 2 !== 0 ? '-40px' : 'auto',
                            animation: `float ${6 + i}s infinite ease-in-out`
                        }}
                     >
                         <div className={`w-8 h-8 rounded-lg ${q.color} flex items-center justify-center text-white font-bold text-xs shadow-md`}>{i+1}</div>
                         <div>
                             <div className="text-[10px] text-gray-400 font-bold uppercase">{q.label}</div>
                             <div className="text-xs font-bold text-gray-900">Score: {q.score}</div>
                         </div>
                     </div>
                 ))}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Landing;