import React, { useState, useEffect } from 'react';
import { AdminAnalytics } from '../types';
import { getAnalytics } from '../services/adminDb';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface AdminDashboardProps {
  onViewUsers: () => void;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onViewUsers, onLogout }) => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
      alert('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-2xl text-slate-600 font-sans">Loading admin dashboard...</div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-xl text-red-600 font-sans">Failed to load analytics</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-['Plus_Jakarta_Sans']">
      {/* Top Navigation - Black Admin Theme */}
      <nav className="bg-black/95 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-black font-bold">T</div>
              <span className="text-xl font-bold text-white">Teddy AI</span>
              <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full">ADMIN</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={onViewUsers}
                className="px-4 py-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-100 transition"
              >
                Manage Users
              </button>
              <div className="h-8 w-px bg-gray-700 mx-2"></div>
              <button onClick={onLogout} className="text-sm text-gray-300 hover:text-red-500 font-medium transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Welcome Banner - Black Admin Theme */}
        <div className="bg-gradient-to-r from-black via-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard 👨‍💼</h1>
            <p className="text-gray-300 max-w-xl">
              Complete oversight of all users, analytics, and system metrics.
            </p>
            <div className="mt-4 flex gap-3 text-sm">
              <span className="px-3 py-1 bg-white/10 rounded-full border border-white/10">SYSTEM ADMINISTRATOR</span>
              <span className="px-3 py-1 bg-white/10 rounded-full border border-white/10">FULL ACCESS</span>
            </div>
          </div>
          <div className="relative z-10 mt-6 md:mt-0">
            <button
              onClick={onViewUsers}
              className="bg-white text-black px-8 py-4 rounded-2xl font-bold hover:bg-gray-100 transition transform hover:scale-105 shadow-xl"
            >
              View All Users →
            </button>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white text-xl">👥</div>
              <div className="text-sm text-gray-600 font-medium">Total Users</div>
            </div>
            <div className="text-4xl font-bold text-gray-900">{analytics.totalUsers}</div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white text-xl">📈</div>
              <div className="text-sm text-gray-600 font-medium">New This Month</div>
            </div>
            <div className="text-4xl font-bold text-green-600">{analytics.newUsersThisMonth}</div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white text-xl">⭐</div>
              <div className="text-sm text-gray-600 font-medium">Avg Score</div>
            </div>
            <div className="text-4xl font-bold text-purple-600">{analytics.averageOverallScore}</div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">✓</div>
              <div className="text-sm text-gray-600 font-medium">Completion Rate</div>
            </div>
            <div className="text-4xl font-bold text-blue-600">{analytics.surveyCompletionRate}%</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Industry Distribution */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-black rounded-full"></span>
              Industry Distribution
            </h3>
            {analytics.industryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.industryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="industry" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#000000" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No industry data available
              </div>
            )}
          </div>

          {/* Company Size Distribution */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-black rounded-full"></span>
              Company Size Distribution
            </h3>
            {analytics.companySizeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.companySizeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="size" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#374151" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No company size data available
              </div>
            )}
          </div>

          {/* Score Distribution */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-black rounded-full"></span>
              Score Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Signups Trend */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-black rounded-full"></span>
              Recent Signups (Last 30 Days)
            </h3>
            {analytics.recentSignups.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.recentSignups}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#000000" strokeWidth={3} dot={{ fill: '#000000', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No signup data in the last 30 days
              </div>
            )}
          </div>
        </div>

        {/* Average Dimension Scores */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-black rounded-full"></span>
            Average Dimension Scores Across All Users
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(analytics.averageDimensionScores).map(([dimension, score]) => (
              <div key={dimension} className="border border-gray-200 rounded-2xl p-5 hover:shadow-md transition">
                <div className="text-sm text-gray-600 capitalize mb-2 font-medium">
                  {dimension.replace('_', ' ')}
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-3">{score}</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-black h-2 rounded-full transition-all"
                    style={{ width: `${score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
