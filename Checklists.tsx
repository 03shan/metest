
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Checklist, ChecklistItem, ChecklistTemplate, Project, UserRole } from '../types';
import { PlusIcon } from './icons';
import { useAuth } from '../hooks/useAuth';


const ChecklistForm: React.FC<{ onSave: (checklist: Partial<Checklist>) => void; onCancel: () => void; projects: Project[]; templates: ChecklistTemplate[] }> = ({ onSave, onCancel, projects, templates }) => {
    const [name, setName] = useState('');
    const [itemsText, setItemsText] = useState('');
    const [projectId, setProjectId] = useState('');
    const [templateId, setTemplateId] = useState('');

    const handleTemplateChange = (id: string) => {
        setTemplateId(id);
        const template = templates.find(t => t.id === id);
        if (template) {
            setName(template.name);
            setItemsText(template.items.map(i => i.text).join('\n'));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const checklistItems: ChecklistItem[] = itemsText.split('\n').filter(text => text.trim() !== '').map(text => ({
            id: dbService.generateId('item'),
            text,
            completed: false,
        }));
        
        onSave({ name, items: checklistItems, projectId: projectId || undefined });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">New Checklist</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <select onChange={e => handleTemplateChange(e.target.value)} value={templateId} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">Start from scratch</option>
                        {templates.map(t => <option key={t.id} value={t.id}>Use Template: {t.name}</option>)}
                    </select>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Checklist Name" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                    <select onChange={e => setProjectId(e.target.value)} value={projectId} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <option value="">General Checklist (No Project)</option>
                        {projects.map(p => <option key={p.id} value={p.id}>Link to: {p.name}</option>)}
                    </select>
                    <textarea value={itemsText} onChange={e => setItemsText(e.target.value)} rows={5} placeholder="Items (one per line)" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"></textarea>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save Checklist</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const Checklists: React.FC = () => {
    const { user } = useAuth();
    const [checklists, setChecklists] = useState<Checklist[]>([]);
    const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setChecklists(dbService.getData('checklists'));
        setTemplates(dbService.getData('checklistTemplates'));
        setProjects(dbService.getData('projects'));
    };

    const handleSave = (checklistData: Partial<Checklist>) => {
        const newChecklist: Checklist = {
            id: dbService.generateId('cl'),
            name: checklistData.name!,
            items: checklistData.items!,
            date: new Date().toISOString().split('T')[0],
            projectId: checklistData.projectId,
        };
        const updatedChecklists = [...checklists, newChecklist];
        dbService.saveData('checklists', updatedChecklists);
        loadData();
        setIsModalOpen(false);
    };

    const toggleItemCompletion = (checklistId: string, itemId: string) => {
        const updatedChecklists = checklists.map(cl => {
            if (cl.id === checklistId) {
                return {
                    ...cl,
                    items: cl.items.map(item => 
                        item.id === itemId ? { ...item, completed: !item.completed } : item
                    ),
                };
            }
            return cl;
        });
        dbService.saveData('checklists', updatedChecklists);
        setChecklists(updatedChecklists);
    };
    
    return (
        <div>
             <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Checklists</h1>
                <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    <PlusIcon /> New Checklist
                </button>
            </div>

            {isModalOpen && <ChecklistForm onSave={handleSave} onCancel={() => setIsModalOpen(false)} projects={projects} templates={templates}/>}
            
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Project Checklists</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {checklists.filter(c => c.projectId).map(cl => {
                    const completedItems = cl.items.filter(i => i.completed).length;
                    const totalItems = cl.items.length;
                    const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

                    return (
                        <div key={cl.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                            <h3 className="text-xl font-semibold mb-2">{cl.name}</h3>
                            <p className="text-sm text-indigo-500 mb-4">{projects.find(p=>p.id === cl.projectId)?.name}</p>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mb-4">
                                <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                            <p className="text-sm text-right text-gray-500 dark:text-gray-400 mb-4">{completedItems} / {totalItems} completed</p>
                            <div className="space-y-3 max-h-40 overflow-y-auto">
                                {cl.items.map(item => (
                                    <div key={item.id} className="flex items-center">
                                        <input type="checkbox" checked={item.completed} onChange={() => toggleItemCompletion(cl.id, item.id)} className="w-4 h-4 text-indigo-600 rounded"/>
                                        <label className={`ml-2 text-sm ${item.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-gray-300'}`}>{item.text}</label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-200">General Checklists</h2>
            {/* similar grid for general checklists */}

            {(user?.role === UserRole.Admin) && (
                <>
                <h2 className="text-2xl font-semibold mb-4 mt-8 text-gray-800 dark:text-gray-200">Checklist Templates</h2>
                {/* List of templates, with add/edit functionality */}
                </>
            )}
        </div>
    );
};

export default Checklists;
