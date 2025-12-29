
import React, { ReactNode, useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { DashboardIcon, ProjectsIcon, TimeIcon, FinanceIcon, ChecklistIcon, LogoutIcon, CalendarIcon, DispatchIcon, SettingsIcon, BellIcon } from './icons';
import { UserRole, AppNotification } from '../types';

interface LayoutProps {
  children: ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
}

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void; isSidebarOpen: boolean; }> = ({ activeView, setActiveView, isSidebarOpen }) => {
    const { user, logout } = useAuth();
    const navItems = [
        { id: 'dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
        { id: 'projects', icon: <ProjectsIcon />, label: 'Projects' },
        { id: 'timesheets', icon: <TimeIcon />, label: 'Time Sheets' },
        { id: 'schedule', icon: <CalendarIcon />, label: 'Schedule' },
        { id: 'dispatch', icon: <DispatchIcon />, label: 'Dispatch' },
        { id: 'finance', icon: <FinanceIcon />, label: 'Finance' },
        { id: 'checklists', icon: <ChecklistIcon />, label: 'Checklists' },
    ];
     if (user?.role === UserRole.Admin) {
        navItems.push({ id: 'admin', icon: <SettingsIcon />, label: 'Admin' });
    }

    const baseItemClass = "flex items-center px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-colors duration-200";
    const activeItemClass = "bg-gray-700 text-white";

    return (
        <aside className={`bg-gray-800 text-white transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-64' : 'w-20'} h-screen fixed top-0 left-0 flex flex-col z-20`}>
            <div className="flex items-center justify-center h-20 border-b border-gray-700">
                <span className={`font-bold text-2xl text-indigo-400 ${!isSidebarOpen && 'hidden'}`}>OBT Pro</span>
                <span className={`font-bold text-2xl text-indigo-400 ${isSidebarOpen && 'hidden'}`}>P</span>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2">
                {navItems.map(item => (
                    <button key={item.id} onClick={() => setActiveView(item.id)} className={`${baseItemClass} ${activeView === item.id ? activeItemClass : ''} w-full`}>
                        {item.icon}
                        <span className={`ml-4 ${!isSidebarOpen && 'hidden'}`}>{item.label}</span>
                    </button>
                ))}
            </nav>
            <div className="px-4 py-4 border-t border-gray-700">
                <button onClick={logout} className={`${baseItemClass} w-full`}>
                    <LogoutIcon />
                    <span className={`ml-4 ${!isSidebarOpen && 'hidden'}`}>Logout</span>
                </button>
            </div>
        </aside>
    );
};

const Timer: React.FC<{ startTime: string }> = ({ startTime }) => {
    const [duration, setDuration] = useState(Date.now() - new Date(startTime).getTime());

    useEffect(() => {
        const intervalId = setInterval(() => {
            setDuration(Date.now() - new Date(startTime).getTime());
        }, 1000);
        return () => clearInterval(intervalId);
    }, [startTime]);

    const formatDuration = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    };

    return (
        <div className="inline-flex items-center bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium px-2.5 py-0.5 rounded-full mr-2">
            <span className="w-2 h-2 mr-1.5 bg-green-500 rounded-full animate-pulse"></span>
            {formatDuration(duration)}
        </div>
    );
};

const Header: React.FC<{ user: any; toggleSidebar: () => void; }> = ({ user, toggleSidebar }) => {
    const { activeClockIn, notifications } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center">
             <button onClick={toggleSidebar} className="text-gray-600 dark:text-gray-300 focus:outline-none">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <div className="flex items-center">
                {activeClockIn && <Timer startTime={activeClockIn.clockIn} />}
                 <div className="relative">
                    <button onClick={() => setShowNotifications(!showNotifications)} className="text-gray-600 dark:text-gray-300 focus:outline-none mx-4 relative">
                        <BellIcon />
                        {unreadCount > 0 && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>}
                    </button>
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-700 rounded-lg shadow-xl overflow-hidden z-10">
                           <div className="p-4 font-bold text-gray-800 dark:text-white border-b dark:border-gray-600">Notifications</div>
                           <div className="max-h-64 overflow-y-auto">
                           {notifications.map(n => (
                               <div key={n.id} className={`p-3 text-sm ${!n.isRead ? 'bg-gray-50 dark:bg-gray-600' : ''}`}>
                                   {n.message}
                                   <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                               </div>
                           ))}
                           {notifications.length === 0 && <div className="p-4 text-sm text-gray-500">No new notifications.</div>}
                           </div>
                        </div>
                    )}
                </div>
                <div className="text-right">
                    <p className="font-semibold text-gray-800 dark:text-white">{user.username}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{user.role}</p>
                </div>
            </div>
        </header>
    );
};


const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView }) => {
    const { user } = useAuth();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="flex bg-gray-100 dark:bg-gray-900 min-h-screen">
            <Sidebar activeView={activeView} setActiveView={setActiveView} isSidebarOpen={isSidebarOpen} />
            <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <Header user={user} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
