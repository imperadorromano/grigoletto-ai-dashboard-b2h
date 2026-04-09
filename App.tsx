import React, { useState, useEffect } from 'react';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Survey from './components/Survey';
import Dashboard from './components/Dashboard';
import DimensionDetail from './components/DimensionDetail';
import AdminDashboard from './components/AdminDashboard';
import AdminUserList from './components/AdminUserList';
import AdminUserDetail from './components/AdminUserDetail';
import AdminUserEditor from './components/AdminUserEditor';
import UserImpersonationView from './components/UserImpersonationView';
import { UserProfile, DashboardData, DimensionId } from './types';
import { mockDb } from './services/mockDb';
import { DIMENSIONS } from './constants';

type ViewState = 'loading' | 'landing' | 'auth' | 'survey' | 'dashboard' | 'detail' | 'admin' | 'admin-users' | 'admin-detail' | 'admin-edit' | 'admin-impersonate' | 'admin-create';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('loading');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedDimensionId, setSelectedDimensionId] = useState<DimensionId | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
          const existingUser = await mockDb.getUser();
          console.log('Init - existing user:', existingUser);
          if (existingUser) {
            setUser(existingUser);
            // Check if admin
            if (existingUser.is_admin === true) {
              console.log('Init - user is admin, routing to admin dashboard');
              setView('admin');
              return; // Exit early
            } else {
              console.log('Init - user is regular, loading dashboard');
              await loadDashboard();
            }
          } else {
            console.log('Init - no user, routing to landing');
            setView('landing');
          }
      } catch (e) {
          console.log('Init error:', e);
          setView('landing');
      }
    };
    init();
  }, []);

  const loadDashboard = async () => {
    try {
        const data = await mockDb.getDashboardData();
        setDashboardData(data);
        // If no responses found (cleared db but kept user), go to survey
        if (data.history.length === 0) {
            setView('survey');
        } else {
            setView('dashboard');
        }
    } catch (error: any) {
        console.error("Failed to load dashboard:", error);
        // If auth lost, force to landing
        if (error.message === "Not authenticated" || error.message.includes("session")) {
            setUser(null);
            setView('landing');
        } else {
            // Rethrow or handle other errors?
            // For now, if dashboard load fails, we probably should stay on landing or show error.
            throw error;
        }
    }
  };

  const handleLogin = async (profile: UserProfile, password?: string) => {
    // Propagate error to caller
    const u = await mockDb.signIn(profile.email, password);
    console.log('Logged in user:', u);
    console.log('Is admin?', u.is_admin);
    setUser(u);
    // Route admin to admin dashboard
    if (u.is_admin === true) {
      console.log('Routing to admin dashboard');
      setView('admin');
      return; // Exit early - don't load dashboard
    } else {
      console.log('Routing to regular dashboard');
      await loadDashboard();
    }
  };

  const handleSignup = async (profile: UserProfile, password?: string) => {
    // Propagate error to caller
    await mockDb.signUp(profile, password);
    setUser(profile);
    setView('survey');
  };

  const handleSurveyComplete = async (data: { context: Record<string, any>; audit: Record<string, any> }) => {
    try {
        await mockDb.submitSurvey(data);
        await loadDashboard();
    } catch (error: any) {
        console.error("Survey submission failed", error);
        // If session lost during survey, alert user.
        if (error.message === "Not authenticated") {
            alert("Your session has expired. Please log in again to save your results.");
            setView('landing');
        } else {
             alert("Failed to save results. Please try again.");
        }
    }
  };

  const handleSelectDimension = (id: DimensionId) => {
    setSelectedDimensionId(id);
    setView('detail');
  };

  const handleLogout = () => {
    mockDb.logout();
    setUser(null);
    setDashboardData(null);
    setSelectedUserId(null);
    setView('landing');
  };

  // Admin handlers
  const handleViewUsers = () => {
    setView('admin-users');
  };

  const handleBackToAdmin = () => {
    setView('admin');
  };

  const handleViewUser = (userId: string) => {
    setSelectedUserId(userId);
    setView('admin-detail');
  };

  const handleEditUserFromDetail = () => {
    setView('admin-edit');
  };

  const handleBackToDetail = () => {
    setView('admin-detail');
  };

  const handleImpersonateUser = (userId: string) => {
    setSelectedUserId(userId);
    setView('admin-impersonate');
  };

  const handleCreateUser = () => {
    setView('admin-create');
  };

  const handleBackToUserList = () => {
    setSelectedUserId(null);
    setView('admin-users');
  };

  const handleExitImpersonation = () => {
    setSelectedUserId(null);
    setView('admin-users');
  };

  if (view === 'loading') return <div className="h-screen flex items-center justify-center text-indigo-600 font-sans">Loading Teddy AI...</div>;

  // Modified: Landing now handles auth directly
  if (view === 'landing') {
    return <Landing onSignup={handleSignup} onLogin={handleLogin} />;
  }

  // Auth view is kept as a fallback or for specific routing if needed, but Landing is primary now
  if (view === 'auth') {
    return <Auth onLogin={handleLogin} onSignup={handleSignup} />;
  }

  if (view === 'survey') {
    // Safety check - admins should never see survey
    if (user?.is_admin === true) {
      console.log('Admin tried to access survey, redirecting to admin dashboard');
      setView('admin');
      return <div className="h-screen flex items-center justify-center text-indigo-600 font-sans">Redirecting to admin dashboard...</div>;
    }
    return <Survey onComplete={handleSurveyComplete} />;
  }

  if (view === 'detail' && selectedDimensionId && dashboardData) {
    return (
        <DimensionDetail 
            dimension={DIMENSIONS[selectedDimensionId]} 
            score={dashboardData.dimensionScores[selectedDimensionId]}
            onBack={() => setView('dashboard')}
        />
    );
  }

  if (view === 'dashboard' && user && dashboardData) {
    return (
      <Dashboard
        data={dashboardData}
        user={user}
        onSelectDimension={handleSelectDimension}
        onLogout={handleLogout}
      />
    );
  }

  // Admin views
  if (view === 'admin') {
    return (
      <AdminDashboard
        onViewUsers={handleViewUsers}
        onLogout={handleLogout}
      />
    );
  }

  if (view === 'admin-users') {
    return (
      <AdminUserList
        onEditUser={handleViewUser}
        onImpersonateUser={handleImpersonateUser}
        onCreateUser={handleCreateUser}
        onBack={handleBackToAdmin}
        onLogout={handleLogout}
      />
    );
  }

  if (view === 'admin-detail' && selectedUserId) {
    return (
      <AdminUserDetail
        userId={selectedUserId}
        onBack={handleBackToUserList}
        onEdit={handleEditUserFromDetail}
      />
    );
  }

  if (view === 'admin-edit' && selectedUserId) {
    return (
      <AdminUserEditor
        userId={selectedUserId}
        onBack={handleBackToDetail}
      />
    );
  }

  if (view === 'admin-impersonate' && selectedUserId) {
    return (
      <UserImpersonationView
        userId={selectedUserId}
        onExitImpersonation={handleExitImpersonation}
      />
    );
  }

  if (view === 'admin-create') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 font-sans">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 shadow-lg">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-3xl font-bold">Create New User</h1>
            <button
              onClick={handleBackToUserList}
              className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition"
            >
              Back to Users
            </button>
          </div>
        </div>
        <div className="max-w-2xl mx-auto p-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <p className="text-gray-600">User creation form coming soon. For now, users can sign up normally.</p>
          </div>
        </div>
      </div>
    );
  }

  return <div>Error: Unknown State</div>;
};

export default App;