import React, { useState, useEffect } from 'react';
import { UserProfile, DashboardData, DimensionId } from '../types';
import { getUserDetail } from '../services/adminDb';
import Dashboard from './Dashboard';
import DimensionDetail from './DimensionDetail';
import { DIMENSIONS } from '../constants';

interface UserImpersonationViewProps {
  userId: string;
  onExitImpersonation: () => void;
}

const UserImpersonationView: React.FC<UserImpersonationViewProps> = ({
  userId,
  onExitImpersonation,
}) => {
  const [userData, setUserData] = useState<{
    profile: UserProfile;
    dashboardData: DashboardData;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDimensionId, setSelectedDimensionId] = useState<DimensionId | null>(null);

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const data = await getUserDetail(userId);

      // Transform FullUserData into Dashboard format
      const dashboardData: DashboardData = {
        overallScore: data.overallScore,
        dimensionScores: data.dimensionScores,
        history: data.history,
        context: data.context,
        benchmarks: {
          strategy: 65,
          tool_stack: 70,
          team_literacy: 60,
          process_automation: 68,
          data_infrastructure: 72,
          ai_investment: 58,
          governance: 63,
          integration: 67,
        },
      };

      setUserData({
        profile: data.profile,
        dashboardData,
      });
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-2xl text-indigo-600 font-sans">Loading user view...</div>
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

  // Show dimension detail if selected
  if (selectedDimensionId) {
    return (
      <div>
        {/* Admin Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-2xl">👁️</span>
              <div>
                <div className="font-bold">Admin Impersonation Mode</div>
                <div className="text-sm text-orange-100">
                  Viewing as: {userData.profile.full_name} ({userData.profile.email})
                </div>
              </div>
            </div>
            <button
              onClick={onExitImpersonation}
              className="bg-white text-orange-600 px-6 py-2 rounded-lg font-semibold hover:bg-orange-50 transition"
            >
              Exit Admin View
            </button>
          </div>
        </div>

        <DimensionDetail
          dimension={DIMENSIONS[selectedDimensionId]}
          score={userData.dashboardData.dimensionScores[selectedDimensionId]}
          onBack={() => setSelectedDimensionId(null)}
        />
      </div>
    );
  }

  // Show main dashboard
  return (
    <div>
      {/* Admin Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👁️</span>
            <div>
              <div className="font-bold">Admin Impersonation Mode</div>
              <div className="text-sm text-orange-100">
                Viewing as: {userData.profile.full_name} ({userData.profile.email})
              </div>
            </div>
          </div>
          <button
            onClick={onExitImpersonation}
            className="bg-white text-orange-600 px-6 py-2 rounded-lg font-semibold hover:bg-orange-50 transition"
          >
            Exit Admin View
          </button>
        </div>
      </div>

      <Dashboard
        data={userData.dashboardData}
        user={userData.profile}
        onSelectDimension={setSelectedDimensionId}
        onLogout={onExitImpersonation}
      />
    </div>
  );
};

export default UserImpersonationView;
