import React, { useState } from 'react';
import { UserProfile } from '../types';

interface AuthProps {
  onLogin: (user: UserProfile, password?: string) => Promise<void>;
  onSignup: (user: UserProfile, password?: string) => Promise<void>;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onSignup }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      email: formData.email,
      full_name: formData.full_name || 'User',
      company_name: formData.company_name || 'My Company'
    };
    if (isLogin) {
        onLogin(profile, formData.password).catch(alert);
    } else {
        onSignup(profile, formData.password).catch(alert);
    }
  };

  const GoogleIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );

  const AppleIcon = () => (
    <svg className="h-5 w-5 text-black" fill="currentColor" viewBox="0 0 24 24">
       <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.03 3.65-0.7 1.12.3 2.13 1.07 2.76 2.15-2.3 1.34-1.96 5.56.39 6.55-.42 1.31-1.03 2.81-1.88 4.23zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );

  return (
    <div className="min-h-screen flex bg-white font-['Plus_Jakarta_Sans']">
      {/* Left Section - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 bg-white z-10">
        <div className="w-full max-w-md space-y-8">
          <div className="text-left">
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">
              {isLogin ? 'Welcome Back' : 'Get Started with Teddy'}
            </h2>
            <p className="mt-3 text-gray-500 text-sm leading-relaxed">
              {isLogin 
                ? 'Log in to access your AI maturity dashboard.' 
                : 'Create an account to start your comprehensive AI audit.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <button type="button" className="flex-1 flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 border border-transparent rounded-full py-3 transition-all duration-200">
                <GoogleIcon />
                <span className="text-sm font-medium text-gray-700">Google</span>
              </button>
              <button type="button" className="flex-1 flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 border border-transparent rounded-full py-3 transition-all duration-200">
                <AppleIcon />
                <span className="text-sm font-medium text-gray-700">Apple</span>
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-400 font-medium">or continue with email</span>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <input
                    type="email"
                    required
                    className="appearance-none block w-full px-6 py-4 border border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-sm"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                
                {!isLogin && (
                  <>
                    <div>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-6 py-4 border border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-sm"
                        placeholder="Full Name"
                        value={formData.full_name}
                        onChange={e => setFormData({...formData, full_name: e.target.value})}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-6 py-4 border border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-sm"
                        placeholder="Company Name"
                        value={formData.company_name}
                        onChange={e => setFormData({...formData, company_name: e.target.value})}
                      />
                    </div>
                  </>
                )}

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="appearance-none block w-full px-6 py-4 border border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white text-sm"
                    placeholder="Password"
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-6 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                       <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                       </svg>
                    ) : (
                       <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                       </svg>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
                 <button type="button" className="text-sm font-semibold text-gray-900 hover:text-gray-700">
                    Forgot password
                 </button>
                 <div className="text-sm flex items-center">
                    <span className="text-gray-500 mr-1">{isLogin ? "New to Teddy?" : "Already have an account?"}</span>
                    <button 
                        type="button" 
                        onClick={() => setIsLogin(!isLogin)}
                        className="font-bold text-indigo-600 hover:text-indigo-500"
                    >
                        {isLogin ? "Sign up" : "Log in"}
                    </button>
                 </div>
              </div>

              <button
                type="submit"
                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-full shadow-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:-translate-y-0.5 mt-6"
              >
                {isLogin ? 'Login' : 'Create Account'}
              </button>

              <div className="mt-6 text-center">
                <p className="text-xs text-gray-400">
                    By continuing you agree to Teddy AI <span className="text-gray-900 font-medium">Terms</span> & <span className="text-gray-900 font-medium">Privacy</span>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Right Section - Image */}
      <div className="hidden lg:block lg:w-1/2 bg-gray-50 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-12 bg-gray-50">
             {/* Using a nice gradient/blob background + a phone mockup concept using CSS shapes or an image */}
             <div className="relative w-full h-full max-w-lg mx-auto flex items-center justify-center">
                 {/* Decorative background blob */}
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-indigo-200 to-purple-200 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                 
                 {/* Phone Mockup Frame */}
                 <div className="relative bg-gray-900 rounded-[2.5rem] p-3 shadow-2xl border-4 border-gray-800 w-[300px] h-[600px] transform rotate-[-5deg] hover:rotate-0 transition-transform duration-700">
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-20"></div>
                    {/* Screen Content */}
                    <div className="w-full h-full bg-white rounded-[2rem] overflow-hidden flex flex-col relative z-10">
                        {/* Mock App Header */}
                        <div className="h-16 bg-white border-b flex items-center px-4 justify-between mt-6">
                             <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">T</div>
                             <div className="font-bold text-gray-800">Teddy AI</div>
                             <div className="w-6 h-6 rounded-full bg-gray-100"></div>
                        </div>
                        {/* Mock App Body */}
                        <div className="p-4 space-y-4 flex-1 bg-gray-50 overflow-hidden">
                             <div className="bg-indigo-600 text-white p-4 rounded-xl shadow-lg shadow-indigo-200">
                                <div className="text-xs opacity-70">Audit Status</div>
                                <div className="font-bold text-lg mt-1">On Track</div>
                                <div className="w-full bg-white/20 h-1.5 rounded-full mt-3 overflow-hidden">
                                    <div className="bg-white h-full w-[70%]"></div>
                                </div>
                             </div>
                             <div className="space-y-2">
                                <div className="text-sm font-bold text-gray-700">Recent Activity</div>
                                {[1,2,3].map(i => (
                                    <div key={i} className="bg-white p-3 rounded-xl shadow-sm flex items-center justify-between border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${i===1 ? 'bg-orange-100 text-orange-600' : i===2 ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                                <div className="w-2 h-2 rounded-full bg-current"></div>
                                            </div>
                                            <div>
                                                <div className="w-20 h-2 bg-gray-200 rounded mb-1"></div>
                                                <div className="w-12 h-2 bg-gray-100 rounded"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                        {/* Mock Navigation */}
                         <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full flex gap-6 text-xs shadow-xl">
                            <span className="font-bold text-white">Home</span>
                            <span className="opacity-50">Audit</span>
                            <span className="opacity-50">Settings</span>
                        </div>
                    </div>
                 </div>
                 
                 {/* Text Overlay */}
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none z-0">
                    <h1 className="text-[120px] font-bold text-black opacity-[0.03] tracking-tighter leading-none select-none">
                        Teddy
                    </h1>
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;