
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { User, ChecklistTemplate } from '../types';
import { PlusIcon } from './icons';

const Admin: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);

    useEffect(() => {
        setUsers(dbService.getData('users'));
        setTemplates(dbService.getData('checklistTemplates'));
    }, []);

    // Placeholder functions for CRUD operations
    const handleAddTemplate = () => alert('Add Template functionality to be implemented.');
    const handleEditTemplate = (id: string) => alert(`Edit Template ${id} functionality to be implemented.`);
    const handleDeleteTemplate = (id: string) => alert(`Delete Template ${id} functionality to be implemented.`);

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Admin Panel</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Management */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-200">User Management</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Username</th>
                                    <th scope="col" className="px-6 py-3">Role</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{user.username}</td>
                                        <td className="px-6 py-4">{user.role}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Checklist Templates */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Checklist Templates</h2>
                         <button onClick={handleAddTemplate} className="flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white rounded-md text-sm">
                            <PlusIcon /> New
                        </button>
                    </div>
                    <div className="space-y-3">
                        {templates.map(template => (
                            <div key={template.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">{template.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{template.items.length} items</p>
                                </div>
                                <div className="space-x-2">
                                     <button onClick={() => handleEditTemplate(template.id)} className="font-medium text-indigo-600 dark:text-indigo-500 text-sm hover:underline">Edit</button>
                                     <button onClick={() => handleDeleteTemplate(template.id)} className="font-medium text-red-600 dark:text-red-500 text-sm hover:underline">Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
