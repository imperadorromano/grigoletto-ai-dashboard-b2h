import React, { useState, useEffect } from 'react';
import { FullUserData, AdminComment, DimensionId } from '../types';
import { getUserDetail, addUserComment, getUserComments, deleteUserComment } from '../services/adminDb';
import { DIMENSIONS } from '../constants';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

interface AdminUserDetailProps {
  userId: string;
  onBack: () => void;
  onEdit: () => void;
}

const AdminUserDetail: React.FC<AdminUserDetailProps> = ({ userId, onBack, onEdit }) => {
  const [userData, setUserData] = useState<FullUserData | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'metrics' | 'actions'>('overview');
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [user, userComments] = await Promise.all([
        getUserDetail(userId),
        getUserComments(userId)
      ]);
      setUserData(user);
      setComments(userComments);
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      await addUserComment(userId, newComment);
      setNewComment('');
      await loadData();
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return;

    try {
      await deleteUserComment(commentId);
      await loadData();
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Failed to delete comment');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-2xl text-slate-600 font-sans">Loading user details...</div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-xl text-red-600 font-sans">Failed to load user data</div>
      </div>
    );
  }

  const radarData = Object.entries(userData.dimensionScores).map(([key, value]) => ({
    dimension: DIMENSIONS[key as DimensionId].title,
    score: value,
  }));

  const historyData = userData.history.map(h => ({
    date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: h.score,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{userData.profile.full_name}</h1>
                <span className="px-3 py-1 bg-orange-500 text-white text-sm font-semibold rounded-full">
                  ADMIN VIEW
                </span>
              </div>
              <p className="text-slate-300">{userData.profile.email} • {userData.profile.company_name}</p>
              {userData.context && (
                <p className="text-slate-400 text-sm mt-1">
                  {userData.context.industry} • {userData.context.companySize}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onEdit}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-600 transition"
              >
                Edit Data
              </button>
              <button
                onClick={onBack}
                className="bg-white text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
              >
                Back to Users
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-slate-400 text-sm">Overall Score</div>
              <div className="text-3xl font-bold text-white mt-1">{userData.overallScore}</div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-slate-400 text-sm">Survey Completed</div>
              <div className="text-2xl font-bold text-green-400 mt-1">
                {userData.auditResponses.length > 0 ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-slate-400 text-sm">Action Items</div>
              <div className="text-3xl font-bold text-white mt-1">{userData.actionItems.length}</div>
            </div>
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="text-slate-400 text-sm">Comments</div>
              <div className="text-3xl font-bold text-white mt-1">{comments.length}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-3 gap-6">
          {/* Main Content - 2/3 width */}
          <div className="col-span-2 space-y-6">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-8 py-4 font-semibold ${
                    activeTab === 'overview'
                      ? 'border-b-2 border-slate-700 text-slate-700'
                      : 'text-gray-600 hover:text-slate-700'
                  }`}
                >
                  Dashboard Overview
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-8 py-4 font-semibold ${
                    activeTab === 'timeline'
                      ? 'border-b-2 border-slate-700 text-slate-700'
                      : 'text-gray-600 hover:text-slate-700'
                  }`}
                >
                  Activity Timeline
                </button>
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`px-8 py-4 font-semibold ${
                    activeTab === 'metrics'
                      ? 'border-b-2 border-slate-700 text-slate-700'
                      : 'text-gray-600 hover:text-slate-700'
                  }`}
                >
                  Business Metrics
                </button>
                <button
                  onClick={() => setActiveTab('actions')}
                  className={`px-8 py-4 font-semibold ${
                    activeTab === 'actions'
                      ? 'border-b-2 border-slate-700 text-slate-700'
                      : 'text-gray-600 hover:text-slate-700'
                  }`}
                >
                  Action Items
                </button>
              </div>

              <div className="p-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Radar Chart */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Dimension Scores</h3>
                      <ResponsiveContainer width="100%" height={400}>
                        <RadarChart data={radarData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="dimension" />
                          <PolarRadiusAxis domain={[0, 100]} />
                          <Radar dataKey="score" stroke="#475569" fill="#475569" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Dimension Cards */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Detailed Scores</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(userData.dimensionScores).map(([dimId, score]) => {
                          const dim = DIMENSIONS[dimId as DimensionId];
                          return (
                            <div key={dimId} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex justify-between items-center mb-2">
                                <h4 className="font-semibold text-gray-800">{dim.title}</h4>
                                <span className="text-2xl font-bold text-slate-700">{score}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-slate-700 h-2 rounded-full"
                                  style={{ width: `${score}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline Tab */}
                {activeTab === 'timeline' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Score History</h3>
                      {historyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart data={historyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Line type="monotone" dataKey="score" stroke="#475569" strokeWidth={3} />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-12 text-gray-400">No history available</div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Activity Log</h3>
                      <div className="space-y-3">
                        {userData.history.map((h, idx) => (
                          <div key={idx} className="flex items-center gap-4 border-l-4 border-slate-700 pl-4 py-2">
                            <div className="text-sm text-gray-600">
                              {new Date(h.date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </div>
                            <div className="text-sm font-semibold text-gray-800">
                              Completed audit - Score: {h.score}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Metrics Tab */}
                {activeTab === 'metrics' && userData.context && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Business Context</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="text-sm text-gray-600 mb-1">Industry</div>
                          <div className="text-lg font-semibold text-gray-800">
                            {userData.context.industry}
                          </div>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="text-sm text-gray-600 mb-1">Company Size</div>
                          <div className="text-lg font-semibold text-gray-800">
                            {userData.context.companySize}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Financial Metrics</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(userData.context.metrics).map(([key, value]) => (
                          <div key={key} className="border border-gray-200 rounded-lg p-4">
                            <div className="text-sm text-gray-600 mb-1 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </div>
                            <div className="text-xl font-bold text-gray-800">{value || '-'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Challenges & Goals</h3>
                      <div className="space-y-4">
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="text-sm font-semibold text-gray-700 mb-2">Biggest Problem</div>
                          <div className="text-gray-800">{userData.context.biggestProblem}</div>
                        </div>
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="text-sm font-semibold text-gray-700 mb-2">Quick Win Goal</div>
                          <div className="text-gray-800">{userData.context.quickWin}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions Tab */}
                {activeTab === 'actions' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Action Items</h3>
                      {userData.actionItems.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">No action items</div>
                      ) : (
                        <div className="space-y-3">
                          {userData.actionItems.map((action) => (
                            <div key={action.id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="font-semibold text-gray-800 mb-1">{action.title}</div>
                                  <div className="text-sm text-gray-600">
                                    {DIMENSIONS[action.dimension].title}
                                  </div>
                                </div>
                                <span
                                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                    action.status === 'completed'
                                      ? 'bg-green-100 text-green-800'
                                      : action.status === 'in-progress'
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                >
                                  {action.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - 1/3 width */}
          <div className="space-y-6">
            {/* Admin Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Admin Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={onEdit}
                  className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
                >
                  Edit User Data
                </button>
                <button
                  className="w-full bg-slate-700 text-white px-4 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
                >
                  Email User
                </button>
                <button
                  className="w-full bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  Generate Report
                </button>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Admin Feedback</h3>

              {/* Add Comment */}
              <div className="mb-6">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add feedback for this user (visible to them)..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent resize-none"
                />
                <button
                  onClick={handleAddComment}
                  disabled={submitting || !newComment.trim()}
                  className="mt-3 w-full bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-800 transition disabled:bg-gray-400"
                >
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>

              {/* Comments List */}
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {comments.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    No comments yet. Add feedback to help this user improve.
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-sm font-semibold text-gray-700">{comment.admin_name}</div>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-red-600 hover:text-red-800 text-xs"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="text-gray-800 text-sm mb-2">{comment.comment}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(comment.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetail;
