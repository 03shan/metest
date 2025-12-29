
import React, { useState, useMemo, useCallback } from 'react';
import { useAuth, AuthProvider } from './hooks/useAuth';
import LoginScreen from './components/LoginScreen';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Projects from './components/Projects';
import TimeSheets from './components/TimeSheets';
import Finance from './components/Finance';
import Checklists from './components/Checklists';
import Schedule from './components/Schedule';
import Dispatch from './components/Dispatch';
import Admin from './components/Admin';
import { User, UserRole } from './types';

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();
    const [activeView, setActiveView] = useState('dashboard');

    const renderActiveView = useCallback(() => {
        switch (activeView) {
            case 'dashboard':
                return <Dashboard setActiveView={setActiveView} />;
            case 'projects':
                return <Projects />;
            case 'timesheets':
                return <TimeSheets />;
            case 'finance':
                return <Finance />;
            case 'checklists':
                return <Checklists />;
            case 'schedule':
                return <Schedule />;
            case 'dispatch':
                return <Dispatch />;
            case 'admin':
                if (user?.role === UserRole.Admin) {
                    return <Admin />;
                }
                return <Dashboard setActiveView={setActiveView} />; // Fallback for non-admins
            default:
                return <Dashboard setActiveView={setActiveView} />;
        }
    }, [activeView, user]);

    if (loading) {
        return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading...</div>;
    }

    if (!user) {
        return <LoginScreen />;
    }

    return (
        <Layout activeView={activeView} setActiveView={setActiveView}>
            {renderActiveView()}
        </Layout>
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
