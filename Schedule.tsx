
import React, { useState, useEffect, useMemo } from 'react';
import { dbService } from '../services/db';
import { Meeting, Project, User } from '../types';
import { PlusIcon } from './icons';

const MeetingForm: React.FC<{ meeting?: Meeting; onSave: (meeting: Meeting) => void; onCancel: () => void; users: User[]; projects: Project[]; date: Date }> = ({ meeting, onSave, onCancel, users, projects, date }) => {
    const [title, setTitle] = useState(meeting?.title || '');
    const [startTime, setStartTime] = useState(meeting?.startTime || '09:00');
    const [endTime, setEndTime] = useState(meeting?.endTime || '10:00');
    const [participantIds, setParticipantIds] = useState<string[]>(meeting?.participantIds || []);
    const [projectId, setProjectId] = useState(meeting?.projectId || '');
    const [notes, setNotes] = useState(meeting?.notes || '');

    const handleUserToggle = (userId: string) => {
        setParticipantIds(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            id: meeting?.id || dbService.generateId('meet'),
            title,
            date: date.toISOString().split('T')[0],
            startTime, endTime, participantIds, projectId, notes,
        });
    };
    
    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{meeting ? 'Edit' : 'New'} Meeting on {date.toLocaleDateString()}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Meeting Title" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    <div className="flex gap-4">
                        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    </div>
                    <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">No Linked Project</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Participants</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50 dark:bg-gray-700 p-3 rounded max-h-32 overflow-y-auto">
                            {users.map(user => (
                                <div key={user.id} className="flex items-center">
                                    <input type="checkbox" id={`part-${user.id}`} checked={participantIds.includes(user.id)} onChange={() => handleUserToggle(user.id)} className="w-4 h-4 text-indigo-600 rounded"/>
                                    <label htmlFor={`part-${user.id}`} className="ml-2 text-sm">{user.username}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes" className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"></textarea>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save Meeting</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Schedule: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    useEffect(() => {
        setMeetings(dbService.getData('meetings'));
        setProjects(dbService.getData('projects'));
        setUsers(dbService.getData('users'));
    }, []);
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthName = currentDate.toLocaleString('default', { month: 'long' });

    const calendarGrid = useMemo(() => {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
        const blanks = Array.from({ length: firstDay }, (_, i) => null);
        return [...blanks, ...days];
    }, [year, month]);

    const handleSaveMeeting = (meeting: Meeting) => {
        const updatedMeetings = [...meetings.filter(m => m.id !== meeting.id), meeting];
        dbService.saveData('meetings', updatedMeetings);
        setMeetings(updatedMeetings);
        setIsModalOpen(false);
        setSelectedDate(null);
    };

    const openModal = (day: number) => {
        setSelectedDate(new Date(year, month, day));
        setIsModalOpen(true);
    };

    return (
        <div>
            {isModalOpen && selectedDate && <MeetingForm date={selectedDate} onSave={handleSaveMeeting} onCancel={() => setIsModalOpen(false)} users={users} projects={projects} />}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{monthName} {year}</h1>
                <div className="flex gap-2">
                    <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Prev</button>
                    <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Today</button>
                    <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Next</button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 dark:text-gray-400 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarGrid.map((day, index) => {
                    if (!day) return <div key={`blank-${index}`}></div>;
                    const dateStr = new Date(year, month, day).toISOString().split('T')[0];
                    const dayMeetings = meetings.filter(m => m.date === dateStr);
                    const dayDeadlines = projects.filter(p => p.dueDate.startsWith(dateStr));
                    return (
                        <div key={day} className="bg-white dark:bg-gray-800 p-2 rounded-md h-32 overflow-y-auto" onClick={() => openModal(day)}>
                            <div className="font-bold">{day}</div>
                            {dayMeetings.map(m => <div key={m.id} className="text-xs bg-blue-100 dark:bg-blue-900 p-1 rounded my-1">{m.title}</div>)}
                            {dayDeadlines.map(p => <div key={p.id} className="text-xs bg-red-100 dark:bg-red-900 p-1 rounded my-1">Deadline: {p.name}</div>)}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Schedule;
