
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Project, ProjectStatus, User, ProjectCategory, ProjectPriority, UserRole } from '../types';
import { PlusIcon, DownloadIcon } from './icons';
import { useAuth } from '../hooks/useAuth';
import { exportToCsv } from '../utils/export';

const ProjectForm: React.FC<{ project?: Project | null; onSave: (project: Project) => void; onCancel: () => void; users: User[] }> = ({ project, onSave, onCancel, users }) => {
    const [name, setName] = useState(project?.name || '');
    const [description, setDescription] = useState(project?.description || '');
    const [status, setStatus] = useState<ProjectStatus>(project?.status || ProjectStatus.New);
    const [dueDate, setDueDate] = useState(project?.dueDate ? project.dueDate.split('T')[0] : '');
    const [category, setCategory] = useState<ProjectCategory>(project?.category || ProjectCategory.Client);
    const [priority, setPriority] = useState<ProjectPriority>(project?.priority || ProjectPriority.Medium);
    const [startDate, setStartDate] = useState(project?.startDate ? project.startDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    const [assignedUserIds, setAssignedUserIds] = useState<string[]>(project?.assignedUserIds || []);

    const handleUserToggle = (userId: string) => {
        setAssignedUserIds(prev => 
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const projectData: Project = {
            id: project?.id || dbService.generateId('proj'),
            name, description, status,
            dueDate: new Date(dueDate).toISOString(),
            tasks: project?.tasks || [],
            createdAt: project?.createdAt || new Date().toISOString(),
            category, priority,
            startDate: new Date(startDate).toISOString(),
            assignedUserIds,
        };
        onSave(projectData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 overflow-y-auto py-10">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-2xl">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{project ? 'Edit' : 'Create'} Project</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Project Name" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"></textarea>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                        <select value={status} onChange={e => setStatus(e.target.value as ProjectStatus)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                            {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                         <select value={category} onChange={e => setCategory(e.target.value as ProjectCategory)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                            {Object.values(ProjectCategory).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <select value={priority} onChange={e => setPriority(e.target.value as ProjectPriority)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                            {Object.values(ProjectPriority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assign Users</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50 dark:bg-gray-700 p-3 rounded">
                            {users.map(user => (
                                <div key={user.id} className="flex items-center">
                                    <input type="checkbox" id={`user-${user.id}`} checked={assignedUserIds.includes(user.id)} onChange={() => handleUserToggle(user.id)} className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"/>
                                    <label htmlFor={`user-${user.id}`} className="ml-2 text-sm text-gray-900 dark:text-gray-300">{user.username}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Projects: React.FC = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    useEffect(() => {
        loadProjects();
        setUsers(dbService.getData('users'));
    }, []);

    const loadProjects = () => setProjects(dbService.getData('projects'));

    const handleSave = (project: Project) => {
        const updatedProjects = projects.find(p => p.id === project.id)
            ? projects.map(p => p.id === project.id ? project : p)
            : [...projects, project];
        dbService.saveData('projects', updatedProjects);
        setProjects(updatedProjects);
        setIsModalOpen(false);
        setSelectedProject(null);
    };
    
    const handleDelete = (projectId: string) => {
        if(window.confirm("Are you sure?")) {
            const updatedProjects = projects.filter(p => p.id !== projectId);
            dbService.saveData('projects', updatedProjects);
            setProjects(updatedProjects);
        }
    }

    const openModal = (project: Project | null = null) => {
        setSelectedProject(project);
        setIsModalOpen(true);
    };
    
    const handleDownload = () => {
        const dataToExport = projects.map(p => ({
            name: p.name,
            status: p.status,
            priority: p.priority,
            category: p.category,
            start_date: new Date(p.startDate).toLocaleDateString(),
            due_date: new Date(p.dueDate).toLocaleDateString(),
            assigned_users: p.assignedUserIds.map(id => users.find(u => u.id === id)?.username).join(', '),
        }));
        exportToCsv('projects_summary.csv', dataToExport);
    };

    const statusColor = (status: ProjectStatus) => ({
        [ProjectStatus.New]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
        [ProjectStatus.InProgress]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        [ProjectStatus.Completed]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        [ProjectStatus.OnHold]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    })[status] || 'bg-gray-100 text-gray-800';

    const priorityColor = (priority: ProjectPriority) => ({
        [ProjectPriority.High]: 'text-red-500',
        [ProjectPriority.Medium]: 'text-yellow-500',
        [ProjectPriority.Low]: 'text-green-500',
    })[priority];


    return (
        <div className="text-gray-900 dark:text-white">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Projects & Orders</h1>
                <div className="flex gap-4">
                    {user?.role === UserRole.Admin && (
                        <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                           <DownloadIcon /> Export CSV
                        </button>
                    )}
                    <button onClick={() => openModal()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                        <PlusIcon /> New Project
                    </button>
                </div>
            </div>

            {isModalOpen && <ProjectForm project={selectedProject} onSave={handleSave} onCancel={() => setIsModalOpen(false)} users={users} />}
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Name</th>
                                <th scope="col" className="px-6 py-3">Priority</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Due Date</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map(project => (
                                <tr key={project.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{project.name}</td>
                                    <td className={`px-6 py-4 font-bold ${priorityColor(project.priority)}`}>{project.priority}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor(project.status)}`}>{project.status}</span>
                                    </td>
                                    <td className="px-6 py-4">{new Date(project.dueDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 space-x-2">
                                        <button onClick={() => openModal(project)} className="font-medium text-indigo-600 dark:text-indigo-500 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(project.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Projects;
