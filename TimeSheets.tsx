
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { TimeSheet, User, Project, UserRole } from '../types';
import { useAuth } from '../hooks/useAuth';
import { PlusIcon, TimeIcon, DownloadIcon } from './icons';
import { exportToCsv } from '../utils/export';

const TimeSheetForm: React.FC<{ timesheet?: TimeSheet; onSave: (ts: Partial<TimeSheet>) => void; onCancel: () => void; users: User[]; projects: Project[] }> = 
({ timesheet, onSave, onCancel, users, projects }) => {
    const [userId, setUserId] = useState(timesheet?.userId || '');
    const [projectId, setProjectId] = useState(timesheet?.projectId || '');
    const [date, setDate] = useState(timesheet?.date ? timesheet.date.split('T')[0] : new Date().toISOString().split('T')[0]);
    const [manualHours, setManualHours] = useState(timesheet?.manualHours || 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            id: timesheet?.id || dbService.generateId('ts'),
            userId, projectId, date, manualHours,
            approved: timesheet?.approved || false,
            isLocked: timesheet?.isLocked || false,
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Manual Time Entry</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Form fields */}
                    <select value={userId} onChange={e => setUserId(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">Select Employee</option>
                        {users.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
                    </select>
                    <select value={projectId} onChange={e => setProjectId(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">Select Project</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    <input type="number" step="0.1" value={manualHours} onChange={e => setManualHours(parseFloat(e.target.value))} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save Entry</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const TimeSheets: React.FC = () => {
    const { user, activeClockIn, clockIn, clockOut } = useAuth();
    const [timesheets, setTimesheets] = useState<TimeSheet[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadData = () => {
        setTimesheets(dbService.getData('timesheets'));
        setUsers(dbService.getData('users'));
        setProjects(dbService.getData('projects'));
    };

    useEffect(() => {
        loadData();
    }, [activeClockIn]);

    const handleSaveManual = (ts: Partial<TimeSheet>) => {
       const newTimeSheet: TimeSheet = {
            id: dbService.generateId('ts'),
            userId: ts.userId!,
            projectId: ts.projectId!,
            clockIn: new Date(ts.date!).toISOString(),
            date: ts.date!,
            manualHours: ts.manualHours,
            approved: ts.approved!,
            isLocked: ts.isLocked!,
        };
        dbService.saveData('timesheets', [...timesheets, newTimeSheet]);
        loadData();
        setIsModalOpen(false);
    };

    const handleApprove = (timesheetId: string) => {
        const updated = timesheets.map(ts => 
            ts.id === timesheetId ? { ...ts, approved: true, isLocked: true } : ts
        );
        dbService.saveData('timesheets', updated);
        setTimesheets(updated);
    };
    
    const calculateHours = (ts: TimeSheet): number => {
        if(ts.manualHours) return ts.manualHours;
        if(!ts.clockOut) return 0;
        const start = new Date(ts.clockIn).getTime();
        const end = new Date(ts.clockOut).getTime();
        return (end - start) / (1000 * 60 * 60);
    };

    const handleDownload = () => {
        const dataToExport = timesheets.map(ts => ({
            employee: users.find(u => u.id === ts.userId)?.username || 'N/A',
            project: projects.find(p => p.id === ts.projectId)?.name || 'N/A',
            date: new Date(ts.date).toLocaleDateString(),
            duration_hours: calculateHours(ts).toFixed(2),
            status: ts.approved ? 'Approved' : 'Pending',
        }));
        exportToCsv('timesheets.csv', dataToExport);
    };

    const totalHours = timesheets.reduce((acc, ts) => acc + calculateHours(ts), 0);
    const workDays = new Set(timesheets.map(ts => ts.date)).size;
    const standardHours = workDays * 8;
    const overtimeHours = Math.max(0, totalHours - standardHours);
    const canManage = user?.role === UserRole.Admin || user?.role === UserRole.Manager;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Time Sheets</h1>
                <div className="flex gap-4">
                    {user?.role === UserRole.Admin && (
                        <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                           <DownloadIcon /> Export CSV
                        </button>
                    )}
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">
                        <PlusIcon /> Manual Entry
                    </button>
                    {activeClockIn ? (
                        <button onClick={clockOut} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                            <TimeIcon /> Clock Out
                        </button>
                    ) : (
                        <button onClick={clockIn} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                            <TimeIcon /> Clock In
                        </button>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Hours Logged</h3>
                    <p className="text-3xl font-bold mt-2 text-indigo-500">{totalHours.toFixed(2)}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Standard Hours</h3>
                    <p className="text-3xl font-bold mt-2 text-gray-700 dark:text-gray-300">{standardHours.toFixed(2)}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Overtime Hours</h3>
                    <p className="text-3xl font-bold mt-2 text-orange-500">{overtimeHours.toFixed(2)}</p>
                </div>
            </div>

            {isModalOpen && <TimeSheetForm onSave={handleSaveManual} onCancel={() => setIsModalOpen(false)} users={users} projects={projects} />}

            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Employee</th>
                                <th scope="col" className="px-6 py-3">Project</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Duration</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                {canManage && <th scope="col" className="px-6 py-3">Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {timesheets.map(ts => (
                                <tr key={ts.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4">{users.find(u => u.id === ts.userId)?.username || 'N/A'}</td>
                                    <td className="px-6 py-4">{projects.find(p => p.id === ts.projectId)?.name || 'N/A'}</td>
                                    <td className="px-6 py-4">{new Date(ts.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{ts.clockOut || ts.manualHours ? `${calculateHours(ts).toFixed(2)}h` : 'In Progress'}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${ts.approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {ts.approved ? 'Approved' : 'Pending'}
                                        </span>
                                    </td>
                                    {canManage && <td className="px-6 py-4">
                                        {!ts.approved && (
                                            <button onClick={() => handleApprove(ts.id)} className="font-medium text-green-600 dark:text-green-500 hover:underline">Approve</button>
                                        )}
                                    </td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TimeSheets;
