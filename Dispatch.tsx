
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Dispatch, Project } from '../types';
import { PlusIcon } from './icons';

const DispatchForm: React.FC<{ dispatch?: Dispatch; onSave: (d: Dispatch) => void; onCancel: () => void; projects: Project[] }> = ({ dispatch, onSave, onCancel, projects }) => {
    const [projectId, setProjectId] = useState(dispatch?.projectId || '');
    const [details, setDetails] = useState(dispatch?.details || '');
    const [status, setStatus] = useState<'Pending' | 'Shipped' | 'Delivered'>(dispatch?.status || 'Pending');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            id: dispatch?.id || dbService.generateId('disp'),
            projectId, details, status,
            dispatchedAt: dispatch?.dispatchedAt || new Date().toISOString(),
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{dispatch ? 'Edit' : 'New'} Dispatch Log</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <select value={projectId} onChange={e => setProjectId(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">Select Project</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <textarea value={details} onChange={e => setDetails(e.target.value)} placeholder="Dispatch details or work log entry..." required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded" rows={4}></textarea>
                    <select value={status} onChange={e => setStatus(e.target.value as any)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option>Pending</option>
                        <option>Shipped</option>
                        <option>Delivered</option>
                    </select>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save Log</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const DispatchLog: React.FC = () => {
    const [dispatches, setDispatches] = useState<Dispatch[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDispatch, setSelectedDispatch] = useState<Dispatch | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setDispatches(dbService.getData('dispatches'));
        setProjects(dbService.getData('projects'));
    };

    const handleSave = (dispatch: Dispatch) => {
        const updated = dispatches.find(d => d.id === dispatch.id)
            ? dispatches.map(d => d.id === dispatch.id ? dispatch : d)
            : [...dispatches, dispatch];
        dbService.saveData('dispatches', updated);
        loadData();
        setIsModalOpen(false);
        setSelectedDispatch(null);
    };

    const openModal = (d: Dispatch | null = null) => {
        setSelectedDispatch(d);
        setIsModalOpen(true);
    };

    const statusColor = (status: string) => ({
        'Pending': 'bg-yellow-100 text-yellow-800',
        'Shipped': 'bg-blue-100 text-blue-800',
        'Delivered': 'bg-green-100 text-green-800',
    })[status];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dispatch & Work Logs</h1>
                <button onClick={() => openModal()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    <PlusIcon /> New Log
                </button>
            </div>
            {isModalOpen && <DispatchForm dispatch={selectedDispatch} onSave={handleSave} onCancel={() => setIsModalOpen(false)} projects={projects} />}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Project</th>
                                <th scope="col" className="px-6 py-3">Details</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dispatches.map(d => (
                                <tr key={d.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                                    <td className="px-6 py-4">{new Date(d.dispatchedAt).toLocaleString()}</td>
                                    <td className="px-6 py-4">{projects.find(p => p.id === d.projectId)?.name}</td>
                                    <td className="px-6 py-4">{d.details}</td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor(d.status)}`}>{d.status}</span></td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => openModal(d)} className="font-medium text-indigo-600 dark:text-indigo-500 hover:underline">Edit</button>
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

export default DispatchLog;
