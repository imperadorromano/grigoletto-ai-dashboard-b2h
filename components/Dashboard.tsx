
import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Legend
} from 'recharts';
import { DashboardData, DimensionId, UserProfile } from '../types';
import { DIMENSIONS } from '../constants';
import CommentsWidget from './CommentsWidget';

interface DashboardProps {
  data: DashboardData;
  user: UserProfile;
  onSelectDimension: (id: DimensionId) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, user, onSelectDimension, onLogout }) => {
  
  // Radial Gauge Data
  const gaugeData = [
    { name: 'Score', value: data.overallScore },
    { name: 'Remaining', value: 100 - data.overallScore },
  ];
  const gaugeColors = ['#4f46e5', '#e2e8f0'];

  // History Data
  const historyData = data.history.map(h => ({
      name: new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      score: h.score
  }));

  // Radar Chart Data (Spider Web)
  const radarData = Object.keys(DIMENSIONS).map(key => ({
      subject: DIMENSIONS[key as DimensionId].title.replace(' ', '\n'), // newline for compact labels
      A: data.dimensionScores[key as DimensionId],
      fullMark: 100
  }));

  // Benchmark Comparison Data
  const benchmarkData = Object.keys(DIMENSIONS).map(key => ({
    name: DIMENSIONS[key as DimensionId].title.substring(0, 10) + '..', // truncate
    You: data.dimensionScores[key as DimensionId],
    Industry: data.benchmarks[key as DimensionId]
  }));

  const getScoreColor = (score: number) => {
      if (score >= 80) return 'text-green-600 bg-green-50';
      if (score >= 50) return 'text-yellow-600 bg-yellow-50';
      return 'text-red-600 bg-red-50';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-['Plus_Jakarta_Sans']">
      {/* Top Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">T</div>
              <span className="text-xl font-bold text-gray-900">Teddy AI</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-right hidden sm:block">
                <div className="font-bold text-gray-900">{user.company_name}</div>
                <div className="text-gray-500 text-xs">{data.context?.industry}</div>
              </div>
              <div className="h-8 w-px bg-gray-200 mx-2"></div>
              <button onClick={onLogout} className="text-sm text-gray-500 hover:text-red-600 font-medium transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome & Context Banner */}
        <div className="bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
             <div className="relative z-10">
                 <h1 className="text-3xl font-bold mb-2">Hello, {user.full_name.split(' ')[0]} 👋</h1>
                 <p className="text-indigo-200 max-w-xl">
                    Here is your AI Maturity analysis for <strong>{user.company_name}</strong>. 
                 </p>
                 <div className="mt-4 flex gap-3 text-sm">
                     <span className="px-3 py-1 bg-white/10 rounded-full border border-white/10">INDUSTRY: {data.context?.industry}</span>
                     <span className="px-3 py-1 bg-white/10 rounded-full border border-white/10">SIZE: {data.context?.companySize}</span>
                 </div>
             </div>
             <div className="relative z-10 mt-6 md:mt-0 flex gap-4">
                 <div className="bg-white/10 backdrop-blur-sm px-6 py-4 rounded-2xl border border-white/10 text-center min-w-[140px]">
                     <div className="text-xs text-indigo-300 uppercase font-bold tracking-wider mb-1">Maturity Tier</div>
                     <div className="text-2xl font-bold">{data.overallScore > 75 ? 'Innovator' : data.overallScore > 50 ? 'Adopter' : 'Explorer'}</div>
                 </div>
             </div>
        </div>

        {/* Admin Feedback */}
        <CommentsWidget />

        {/* Strategic Snapshot (Context + Metrics) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Key Metrics Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
                 <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                    <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
                    Key Business Metrics
                 </h3>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {data.context?.metrics && Object.entries(data.context.metrics).map(([key, value]) => (
                         <div key={key} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                             <div className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">
                                 {key.replace(/([A-Z])/g, ' $1').trim()}
                             </div>
                             <div className="text-lg md:text-xl font-bold text-gray-900 truncate" title={String(value)}>
                                 {String(value)}
                             </div>
                         </div>
                     ))}
                 </div>
            </div>

            {/* Bottleneck/Quick Win Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                 <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                    <span className="w-2 h-6 bg-pink-500 rounded-full"></span>
                    Strategic Focus
                 </h3>
                 <div className="space-y-6">
                     <div>
                         <div className="text-xs text-red-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                             Bottleneck
                         </div>
                         <p className="text-sm font-medium text-gray-800 bg-red-50 p-3 rounded-lg border border-red-100 leading-relaxed">
                            {data.context?.biggestProblem || 'Not specified'}
                         </p>
                     </div>
                     <div>
                         <div className="text-xs text-green-600 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                             Quick Win
                         </div>
                         <p className="text-sm font-medium text-gray-800 bg-green-50 p-3 rounded-lg border border-green-100 leading-relaxed">
                             {data.context?.quickWin || 'Not specified'}
                         </p>
                     </div>
                 </div>
            </div>
        </div>

        {/* Charts Row: Overall, Radar, Benchmark */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Overall Score */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center relative">
                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 w-full text-center">AI Maturity Score</h3>
                <div className="h-56 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={gaugeData}
                                cy={150}
                                innerRadius={70}
                                outerRadius={90}
                                startAngle={180}
                                endAngle={0}
                                dataKey="value"
                                stroke="none"
                            >
                                {gaugeData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={gaugeColors[index]} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 top-20 flex flex-col items-center justify-center">
                        <span className="text-6xl font-black text-indigo-600">{data.overallScore}</span>
                        <span className="text-sm font-medium text-gray-400 mt-1">out of 100</span>
                    </div>
                </div>
            </div>

            {/* Radar Chart */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center md:col-span-1">
                 <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4 w-full text-center">Balance Analysis</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                            <PolarGrid stroke="#f1f5f9" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="My Score" dataKey="A" stroke="#4f46e5" strokeWidth={3} fill="#4f46e5" fillOpacity={0.1} />
                        </RadarChart>
                    </ResponsiveContainer>
                 </div>
            </div>

            {/* Benchmark Bar Chart */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center md:col-span-1">
                 <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4 w-full text-center">Industry Comparison</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={benchmarkData} layout="vertical" margin={{ left: 20, right: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                            <XAxis type="number" hide domain={[0, 100]} />
                            <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 10, fill: '#64748b', fontWeight: 600}} interval={0} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                            <Legend wrapperStyle={{ fontSize: 10, paddingTop: '10px' }} />
                            <Bar dataKey="You" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={8} name="Your Score" />
                            <Bar dataKey="Industry" fill="#e2e8f0" radius={[0, 4, 4, 0]} barSize={8} name="Industry Avg" />
                        </BarChart>
                    </ResponsiveContainer>
                 </div>
            </div>
        </div>

        {/* History Chart */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                 <span className="w-2 h-6 bg-green-500 rounded-full"></span>
                 Progress Timeline
            </h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} domain={[0, 100]} />
                        <Tooltip contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                        <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={4} dot={{r: 4, fill: '#fff', stroke:'#4f46e5', strokeWidth: 2}} activeDot={{r: 6}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Dimensions Grid */}
        <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6 px-1 flex items-center gap-2">
                 <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
                 Dimension Deep Dive
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(Object.entries(DIMENSIONS) as [DimensionId, typeof DIMENSIONS['strategy']][]).map(([key, config]) => {
                    const score = data.dimensionScores[key] || 0;
                    return (
                        <div 
                            key={key} 
                            onClick={() => onSelectDimension(key)}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 rounded-xl transition-colors group-hover:bg-opacity-20" style={{ backgroundColor: `${config.color}15` }}>
                                   <div className="w-5 h-5 rounded-sm" style={{ backgroundColor: config.color }}></div>
                                </div>
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getScoreColor(score)}`}>
                                    {score}
                                </span>
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-indigo-600 transition-colors">{config.title}</h4>
                            <p className="text-xs text-gray-500 mb-4 line-clamp-2 h-8 leading-relaxed">{config.description}</p>
                            
                            <div className="w-full bg-gray-100 rounded-full h-1.5 mb-4 overflow-hidden">
                                <div className="h-1.5 rounded-full transition-all duration-1000" style={{ width: `${score}%`, backgroundColor: config.color }}></div>
                            </div>
                            
                            <div className="flex justify-end">
                                <span className="text-xs font-semibold text-gray-400 group-hover:text-indigo-600 flex items-center transition-colors">
                                    Details &rarr;
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
