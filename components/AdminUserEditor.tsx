import React, { useState, useEffect } from 'react';
import { FullUserData, DimensionId, ActionItem, BusinessMetrics } from '../types';
import {
  getUserDetail,
  updateUserProfile,
  updateUserContext,
  updateAuditResponse,
  updateActionItem,
  addActionItem,
  deleteActionItem,
} from '../services/adminDb';
import { DIMENSIONS, SURVEY_QUESTIONS } from '../constants';

interface AdminUserEditorProps {
  userId: string;
  onBack: () => void;
}

const AdminUserEditor: React.FC<AdminUserEditorProps> = ({ userId, onBack }) => {
  const [userData, setUserData] = useState<FullUserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'context' | 'audit' | 'actions'>('profile');

  // Form states
  const [profile, setProfile] = useState({ full_name: '', email: '', company_name: '' });
  const [context, setContext] = useState({
    industry: '',
    companySize: '',
    biggestProblem: '',
    quickWin: '',
    metrics: {
      monthlyRevenue: '',
      totalCosts: '',
      profit: '',
      leads: '',
      conversionRate: '',
      cac: '',
      ltv: '',
    } as BusinessMetrics,
  });

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const data = await getUserDetail(userId);
      setUserData(data);
      setProfile({
        full_name: data.profile.full_name,
        email: data.profile.email,
        company_name: data.profile.company_name,
      });
      if (data.context) {
        setContext({
          industry: data.context.industry,
          companySize: data.context.companySize,
          biggestProblem: data.context.biggestProblem,
          quickWin: data.context.quickWin,
          metrics: data.context.metrics,
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await updateUserProfile(userId, profile);
      alert('Profile updated successfully');
      loadUserData();
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContext = async () => {
    try {
      setSaving(true);
      await updateUserContext(userId, {
        ...context,
        primaryGoal: context.quickWin,
      });
      alert('Context updated successfully');
      loadUserData();
    } catch (error) {
      console.error('Error saving context:', error);
      alert('Failed to save context');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateResponse = async (questionId: string, dimension: DimensionId, score: number) => {
    try {
      const response = userData?.auditResponses.find((r) => r.questionId === questionId);
      await updateAuditResponse(userId, questionId, dimension, response?.response || score, score);
      alert('Response updated successfully');
      loadUserData();
    } catch (error) {
      console.error('Error updating response:', error);
      alert('Failed to update response');
    }
  };

  const handleUpdateActionItem = async (actionItem: ActionItem) => {
    try {
      await updateActionItem(userId, actionItem);
      alert('Action item updated successfully');
      loadUserData();
    } catch (error) {
      console.error('Error updating action item:', error);
      alert('Failed to update action item');
    }
  };

  const handleAddActionItem = async (dimension: DimensionId) => {
    const title = prompt('Enter action item title:');
    if (!title) return;

    try {
      await addActionItem(userId, {
        dimension,
        title,
        status: 'pending',
      });
      alert('Action item added successfully');
      loadUserData();
    } catch (error) {
      console.error('Error adding action item:', error);
      alert('Failed to add action item');
    }
  };

  const handleDeleteActionItem = async (actionItemId: string) => {
    if (!confirm('Delete this action item?')) return;

    try {
      await deleteActionItem(actionItemId, userId);
      alert('Action item deleted successfully');
      loadUserData();
    } catch (error) {
      console.error('Error deleting action item:', error);
      alert('Failed to delete action item');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-2xl text-indigo-600 font-sans">Loading user data...</div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-xl text-red-600 font-sans">Failed to load user data</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Edit User: {userData.profile.full_name}</h1>
            <p className="text-indigo-100 mt-1">{userData.profile.email}</p>
          </div>
          <button
            onClick={onBack}
            className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition"
          >
            Back to Users
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-8 py-4 font-semibold ${
                activeTab === 'profile'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab('context')}
              className={`px-8 py-4 font-semibold ${
                activeTab === 'context'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Business Context
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-8 py-4 font-semibold ${
                activeTab === 'audit'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Audit Responses
            </button>
            <button
              onClick={() => setActiveTab('actions')}
              className={`px-8 py-4 font-semibold ${
                activeTab === 'actions'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Action Items
            </button>
          </div>

          <div className="p-8">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={profile.full_name}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
                  <input
                    type="text"
                    value={profile.company_name}
                    onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            )}

            {/* Context Tab */}
            {activeTab === 'context' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Industry</label>
                  <input
                    type="text"
                    value={context.industry}
                    onChange={(e) => setContext({ ...context, industry: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Size</label>
                  <input
                    type="text"
                    value={context.companySize}
                    onChange={(e) => setContext({ ...context, companySize: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Biggest Problem</label>
                  <textarea
                    value={context.biggestProblem}
                    onChange={(e) => setContext({ ...context, biggestProblem: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Quick Win</label>
                  <textarea
                    value={context.quickWin}
                    onChange={(e) => setContext({ ...context, quickWin: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Business Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(context.metrics).map(([key, value]) => (
                      <div key={key}>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </label>
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            setContext({
                              ...context,
                              metrics: { ...context.metrics, [key]: e.target.value },
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleSaveContext}
                  disabled={saving}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400"
                >
                  {saving ? 'Saving...' : 'Save Context'}
                </button>
              </div>
            )}

            {/* Audit Tab */}
            {activeTab === 'audit' && (
              <div className="space-y-6">
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
                  <div className="text-2xl font-bold text-indigo-600">
                    Overall Score: {userData.overallScore}
                  </div>
                </div>

                {Object.entries(DIMENSIONS).map(([dimId, dim]) => {
                  const dimensionResponses = userData.auditResponses.filter(
                    (r) => r.dimension === dimId
                  );
                  const dimScore = userData.dimensionScores[dimId as DimensionId];

                  return (
                    <div key={dimId} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">{dim.title}</h3>
                        <span className="text-2xl font-bold text-indigo-600">{dimScore}</span>
                      </div>

                      {dimensionResponses.map((response) => {
                        const question = SURVEY_QUESTIONS.find((q) => q.id === response.questionId);
                        return (
                          <div key={response.questionId} className="mb-4 border-t pt-4">
                            <div className="text-sm text-gray-700 mb-2">
                              {question?.text || response.questionId}
                            </div>
                            <div className="flex items-center gap-4">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={response.score}
                                onChange={(e) =>
                                  handleUpdateResponse(
                                    response.questionId,
                                    response.dimension,
                                    parseInt(e.target.value) || 0
                                  )
                                }
                                className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                              />
                              <div className="flex-1">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-indigo-600 h-2 rounded-full"
                                    style={{ width: `${response.score}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Actions Tab */}
            {activeTab === 'actions' && (
              <div className="space-y-6">
                {Object.entries(DIMENSIONS).map(([dimId, dim]) => {
                  const dimensionActions = userData.actionItems.filter(
                    (a) => a.dimension === dimId
                  );

                  return (
                    <div key={dimId} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">{dim.title}</h3>
                        <button
                          onClick={() => handleAddActionItem(dimId as DimensionId)}
                          className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-600"
                        >
                          + Add
                        </button>
                      </div>

                      {dimensionActions.length === 0 ? (
                        <div className="text-gray-400 text-sm">No action items</div>
                      ) : (
                        <div className="space-y-3">
                          {dimensionActions.map((action) => (
                            <div
                              key={action.id}
                              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                            >
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">{action.title}</div>
                                <select
                                  value={action.status}
                                  onChange={(e) =>
                                    handleUpdateActionItem({
                                      ...action,
                                      status: e.target.value as 'pending' | 'in-progress' | 'completed',
                                    })
                                  }
                                  className="mt-2 text-sm px-2 py-1 border border-gray-300 rounded"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="in-progress">In Progress</option>
                                  <option value="completed">Completed</option>
                                </select>
                              </div>
                              <button
                                onClick={() => handleDeleteActionItem(action.id)}
                                className="ml-4 text-red-600 hover:text-red-800 text-sm font-semibold"
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserEditor;
