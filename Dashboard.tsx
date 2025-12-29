
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dbService } from '../services/db';
import { Project, FinancialRecord, TimeSheet, ProjectStatus, TransactionType, Meeting, UserRole } from '../types';
import { useAuth } from '../hooks/useAuth';
import { TimeIcon, PlusIcon } from './icons';

const Dashboard: React.FC<{ setActiveView: (view: string) => void }> = ({ setActiveView }) => {
    const { user, activeClockIn, clockIn, clockOut } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [financials, setFinancials] = useState<FinancialRecord[]>([]);
    const [timesheets, setTimesheets] = useState<TimeSheet[]>([]);
    const [meetings, setMeetings] = useState<Meeting[]>([]);

    const loadData = () => {
        setProjects(dbService.getData('projects'));
        setFinancials(dbService.getData('financialRecords'));
        setTimesheets(dbService.getData('timesheets'));
        setMeetings(dbService.getData('meetings'));
    };

    useEffect(() => {
        loadData();
    }, [activeClockIn]); // Reload data when clock-in status changes

    const projectStatusData = Object.values(ProjectStatus).map(status => ({
        name: status,
        value: projects.filter(p => p.status === status).length
    })).filter(item => item.value > 0);
    
    const totalIncome = financials.filter(f => f.type === 'Income').reduce((sum, f) => sum + f.amount, 0);
    const totalExpense = financials.filter(f => f.type === 'Expense').reduce((sum, f) => sum + f.amount, 0);
    
    const today = new Date().toISOString().split('T')[0];
    const todaysMeetings = meetings.filter(m => m.date === today);
    const todaysDeadlines = projects.filter(p => p.dueDate.startsWith(today));
    const pendingApprovals = timesheets.filter(ts => !ts.approved).length;

    return (
        <div className="text-gray-900 dark:text-white">
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex flex-col justify-between">
                    <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        {activeClockIn ? (
                             <button onClick={clockOut} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-md hover:bg-red-700">
                                <TimeIcon /> Clock Out
                            </button>
                        ) : (
                             <button onClick={clockIn} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700">
                                <TimeIcon /> Clock In
                            </button>
                        )}
                         <button onClick={() => setActiveView('finance')} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                            <PlusIcon /> Add Expense/Income
                        </button>
                    </div>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Today's Schedule</h3>
                    <div className="space-y-2 text-sm">
                        {todaysMeetings.length === 0 && todaysDeadlines.length === 0 && <p className="text-gray-500">No events today.</p>}
                        {todaysMeetings.map(m => <div key={m.id}>- <strong>{m.startTime}</strong>: {m.title}</div>)}
                        {todaysDeadlines.map(p => <div key={p.id} className="text-red-500">- <strong>DEADLINE</strong>: {p.name}</div>)}
                    </div>
                </div>
                {(user?.role === UserRole.Admin || user?.role === UserRole.Manager) && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold mb-4">Pending Approvals</h3>
                        <p className="text-4xl font-bold">{pendingApprovals}</p>
                        <p className="text-gray-500">time sheets need review</p>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Active Projects</h3>
                    <p className="text-4xl font-bold mt-2">{projects.filter(p => p.status === 'In Progress').length}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Income</h3>
                    <p className="text-4xl font-bold mt-2 text-green-500">${totalIncome.toLocaleString()}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Expense</h3>
                    <p className="text-4xl font-bold mt-2 text-red-500">${totalExpense.toLocaleString()}</p>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Net Profit</h3>
                    <p className={`text-4xl font-bold mt-2 ${(totalIncome - totalExpense) >= 0 ? 'text-blue-500' : 'text-orange-500'}`}>${(totalIncome-totalExpense).toLocaleString()}</p>
                </div>
            </div>

             <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-4">Project Status Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={projectStatusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {projectStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042'][index % 4]} />
                            ))}
                        </Pie>
                         <Tooltip contentStyle={{ backgroundColor: '#334155', border: 'none' }}/>
                         <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default Dashboard;
