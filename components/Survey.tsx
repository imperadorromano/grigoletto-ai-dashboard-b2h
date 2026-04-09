
import React, { useState } from 'react';
import { SURVEY_QUESTIONS, CONTEXT_QUESTIONS } from '../constants';
import { Question } from '../types';

interface SurveyProps {
  onComplete: (responses: { context: Record<string, any>, audit: Record<string, any> }) => void;
}

const Survey: React.FC<SurveyProps> = ({ onComplete }) => {
  // Combine questions: Context first, then Audit
  const ALL_QUESTIONS = [...CONTEXT_QUESTIONS, ...SURVEY_QUESTIONS];
  
  const [step, setStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [direction, setDirection] = useState(1);

  const currentQuestion = ALL_QUESTIONS[step];
  
  // Phase Detection
  const isContextPhase = currentQuestion.category === 'context';
  
  const handleNext = () => {
    setDirection(1);
    if (step < ALL_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Split responses into context and audit buckets
      const contextData: Record<string, any> = {};
      const auditData: Record<string, any> = {};
      
      Object.keys(responses).forEach(key => {
        if (CONTEXT_QUESTIONS.find(q => q.id === key)) {
          contextData[key] = responses[key];
        } else {
          auditData[key] = responses[key];
        }
      });

      onComplete({ context: contextData, audit: auditData });
    }
  };

  const handleMagicFill = () => {
    const randomResponses: Record<string, any> = {};
    ALL_QUESTIONS.forEach(q => {
      if (q.type === 'scale') randomResponses[q.id] = Math.floor(Math.random() * 10) + 1;
      if (q.type === 'percentage') randomResponses[q.id] = Math.floor(Math.random() * 100);
      if (q.type === 'multi-select' && q.options) {
        // Pick random 1-3 options
        const shuffled = [...q.options].sort(() => 0.5 - Math.random());
        randomResponses[q.id] = shuffled.slice(0, Math.floor(Math.random() * 3) + 1);
      }
      if ((q.type === 'choice' || q.type === 'tiered') && q.options) {
        randomResponses[q.id] = q.options[Math.floor(Math.random() * q.options.length)];
      }
      if (q.type === 'text' || q.type === 'text-area') {
        if (q.id === 'c_bottleneck') randomResponses[q.id] = "Lack of automated lead qualification is slowing down sales velocity.";
        else if (q.id === 'c_quick_win') randomResponses[q.id] = "Automate customer support responses for common queries to save 10 hours/week.";
        else randomResponses[q.id] = "Generated response for testing.";
      }
      if (q.type === 'metrics' && q.subFields) {
          const metrics: Record<string, string> = {};
          q.subFields.forEach(f => {
              if (f.id === 'monthlyRevenue') metrics[f.id] = '$' + (Math.floor(Math.random() * 50) + 10) + ',000';
              else if (f.id === 'totalCosts') metrics[f.id] = '$' + (Math.floor(Math.random() * 30) + 5) + ',000';
              else if (f.id === 'profit') metrics[f.id] = '$' + (Math.floor(Math.random() * 10) + 2) + ',000';
              else if (f.id === 'leads') metrics[f.id] = (Math.floor(Math.random() * 500) + 50).toString();
              else if (f.id === 'conversionRate') metrics[f.id] = (Math.floor(Math.random() * 5) + 1) + '%';
              else if (f.id === 'cac') metrics[f.id] = '$' + (Math.floor(Math.random() * 200) + 50);
              else if (f.id === 'ltv') metrics[f.id] = '$' + (Math.floor(Math.random() * 2000) + 500);
          });
          randomResponses[q.id] = metrics;
      }
    });
    setResponses(randomResponses);
    // Auto advance to end
    setStep(ALL_QUESTIONS.length - 1);
  };

  const handleInput = (val: any) => {
    setResponses({ ...responses, [currentQuestion.id]: val });
  };

  const renderInput = (q: Question) => {
    const val = responses[q.id];

    switch (q.type) {
      case 'scale':
        const scaleVal = val || 5;
        return (
          <div className="space-y-8 py-4">
            <div className="flex justify-between items-end px-2">
                <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Low</span>
                <div className="text-center">
                    <span className="block text-5xl font-extrabold text-indigo-600 mb-1">{scaleVal}</span>
                    <span className="text-xs font-medium text-indigo-400">Selected Score</span>
                </div>
                <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">High</span>
            </div>
            <div className="relative h-4 bg-gray-200 rounded-full w-full">
                <div 
                    className="absolute top-0 left-0 h-4 bg-indigo-600 rounded-full transition-all duration-150 ease-out"
                    style={{ width: `${(scaleVal / 10) * 100}%` }}
                ></div>
                <input
                    type="range"
                    min="1"
                    max="10"
                    value={scaleVal}
                    onChange={(e) => handleInput(parseInt(e.target.value))}
                    className="absolute top-0 left-0 w-full h-4 opacity-0 cursor-pointer z-10"
                />
                <div className="absolute top-6 left-0 w-full flex justify-between px-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                        <div key={n} className="flex flex-col items-center gap-1 cursor-pointer" onClick={() => handleInput(n)}>
                            <div className={`w-1 h-1 rounded-full ${scaleVal >= n ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
                            <span className={`text-[10px] ${scaleVal === n ? 'text-indigo-600 font-bold' : 'text-gray-400'}`}>{n}</span>
                        </div>
                    ))}
                </div>
            </div>
          </div>
        );

      case 'percentage':
        const pctVal = val || 0;
        return (
            <div className="space-y-8 py-4">
            <div className="text-center">
                <span className="text-6xl font-black text-indigo-600 tracking-tight">{pctVal}%</span>
                <p className="text-gray-400 font-medium text-sm mt-2">Coverage</p>
            </div>
             <div className="relative h-6 bg-gray-100 rounded-full w-full shadow-inner overflow-hidden border border-gray-200/50">
                <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-150 ease-out"
                    style={{ width: `${pctVal}%` }}
                ></div>
                <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={pctVal}
                    onChange={(e) => handleInput(parseInt(e.target.value))}
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
            </div>
            <div className="flex justify-between text-xs text-gray-400 font-medium px-1">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
            </div>
          </div>
        );

      case 'multi-select':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options?.map((opt) => {
              const selected = (val || []).includes(opt);
              return (
                <button
                    key={opt}
                    onClick={() => {
                        const current = val || [];
                        if (selected) handleInput(current.filter((i: string) => i !== opt));
                        else handleInput([...current, opt]);
                    }}
                    className={`
                        relative group flex items-center p-4 rounded-xl border-2 text-left transition-all duration-200
                        ${selected 
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-md' 
                            : 'border-gray-100 bg-white hover:border-indigo-200 hover:shadow-sm'
                        }
                    `}
                >
                    <div className={`
                        flex-shrink-0 w-5 h-5 rounded border mr-3 flex items-center justify-center transition-colors
                        ${selected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white group-hover:border-indigo-400'}
                    `}>
                        {selected && (
                             <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                             </svg>
                        )}
                    </div>
                    <span className={`text-sm font-semibold ${selected ? 'text-indigo-900' : 'text-gray-600'}`}>{opt}</span>
                </button>
              );
            })}
          </div>
        );

      case 'tiered':
      case 'choice':
        return (
          <div className="space-y-3">
             {q.options?.map((opt) => {
                 const selected = val === opt;
                 return (
                    <button 
                        key={opt} 
                        onClick={() => handleInput(opt)}
                        className={`
                            w-full flex items-center p-4 rounded-xl border-2 transition-all duration-200 text-left
                            ${selected 
                                ? 'border-indigo-600 bg-indigo-50/50 shadow-md transform scale-[1.01]' 
                                : 'border-gray-100 bg-white hover:border-indigo-200 hover:shadow-sm'
                            }
                        `}
                    >
                        <div className={`
                            w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center
                            ${selected ? 'border-indigo-600' : 'border-gray-300'}
                        `}>
                            {selected && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />}
                        </div>
                        <span className={`text-base font-medium ${selected ? 'text-indigo-900' : 'text-gray-700'}`}>{opt}</span>
                    </button>
                 );
             })}
          </div>
        );
      
      case 'text':
      case 'text-area':
          return (
              <div className="w-full">
                  {q.type === 'text-area' ? (
                      <textarea
                          value={val || ''}
                          onChange={(e) => handleInput(e.target.value)}
                          placeholder="Type your answer here..."
                          className="w-full h-40 p-5 rounded-xl border-2 border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none resize-none text-base transition-all"
                      />
                  ) : (
                      <input 
                          type="text"
                          value={val || ''}
                          onChange={(e) => handleInput(e.target.value)}
                          placeholder="Type your answer here..."
                          className="w-full p-5 rounded-xl border-2 border-gray-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 outline-none text-base transition-all"
                      />
                  )}
              </div>
          );

       case 'metrics':
           const metricValues = val || {};
           return (
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {q.subFields?.map(field => (
                       <div key={field.id} className="space-y-1">
                           <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">{field.label}</label>
                           <input
                               type="text"
                               placeholder={field.placeholder}
                               value={metricValues[field.id] || ''}
                               onChange={(e) => handleInput({ ...metricValues, [field.id]: e.target.value })}
                               className="w-full p-3 rounded-lg border-2 border-gray-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-mono text-sm"
                           />
                       </div>
                   ))}
               </div>
           );

      default:
        return null;
    }
  };

  const isNextDisabled = (() => {
      const val = responses[currentQuestion.id];
      if (currentQuestion.type === 'multi-select') return false; // Optional usually
      if (currentQuestion.type === 'metrics') {
          // Check if at least one metric is filled for UX, or require all? Let's be lenient.
          return !val || Object.keys(val).length === 0;
      }
      return !val || (typeof val === 'string' && val.trim() === '');
  })();

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50 font-['Plus_Jakarta_Sans'] flex items-center justify-center p-4 sm:p-6">
      
      {/* Magic Fill Button (Dev) */}
      <button 
        onClick={handleMagicFill}
        className="fixed top-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg hover:bg-gray-800 transition-all z-50 flex items-center gap-2"
      >
        <span>✨</span> Magic Fill (Test)
      </button>

      {/* Decorative Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-indigo-200/40 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-purple-200/30 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '10s' }} />

      <div className="relative z-10 w-full max-w-2xl">
        
        {/* Step Indicator */}
        <div className="mb-6 flex justify-between items-end px-2">
            <div>
               <h1 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">
                 {isContextPhase ? 'Step 1: Business Context' : 'Step 2: Maturity Audit'}
               </h1>
               <span className="text-2xl font-extrabold text-gray-900">Question {step + 1} <span className="text-gray-300">/ {ALL_QUESTIONS.length}</span></span>
            </div>
            <div className="flex gap-1">
                {ALL_QUESTIONS.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`h-1.5 w-6 rounded-full transition-all duration-300 ${idx <= step ? 'bg-indigo-600' : 'bg-gray-200'}`}
                    />
                ))}
            </div>
        </div>

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 p-8 md:p-12 transition-all duration-500 min-h-[500px] flex flex-col justify-between">
            <div key={currentQuestion.id} className="fade-in">
                <div className="mb-8">
                    {currentQuestion.dimension && (
                        <span className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold tracking-wide uppercase mb-4">
                            {currentQuestion.dimension.replace('_', ' ')}
                        </span>
                    )}
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
                        {currentQuestion.text}
                    </h2>
                    {currentQuestion.description && (
                        <p className="mt-2 text-gray-500 text-lg leading-relaxed">{currentQuestion.description}</p>
                    )}
                </div>

                <div className="py-2">
                    {renderInput(currentQuestion)}
                </div>
            </div>

            <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-100">
                <button
                    onClick={() => {
                        if (step > 0) {
                            setDirection(-1);
                            setStep(step - 1);
                        }
                    }}
                    disabled={step === 0}
                    className={`
                        text-sm font-bold px-6 py-3 rounded-xl transition-colors flex items-center gap-2
                        ${step === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}
                    `}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Previous
                </button>

                <button
                    onClick={handleNext}
                    disabled={isNextDisabled}
                    className={`
                        relative overflow-hidden px-10 py-4 rounded-xl font-bold text-base transition-all duration-300 shadow-lg flex items-center gap-2
                        ${isNextDisabled
                         ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' 
                         : 'bg-gray-900 text-white hover:bg-indigo-600 hover:shadow-indigo-500/30 hover:translate-y-[-2px]'
                        }
                    `}
                >
                    {step === ALL_QUESTIONS.length - 1 ? 'Finish Audit' : 'Next Question'}
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Survey;
