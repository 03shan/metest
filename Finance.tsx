
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { FinancialRecord, TransactionType, Project, UserRole } from '../types';
import { PlusIcon, DownloadIcon } from './icons';
import { useAuth } from '../hooks/useAuth';
import { exportToCsv } from '../utils/export';

const FinanceForm: React.FC<{ record?: FinancialRecord; onSave: (record: FinancialRecord) => void; onCancel: () => void; projects: Project[] }> = ({ record, onSave, onCancel, projects }) => {
    const [type, setType] = useState<TransactionType>(record?.type || TransactionType.Expense);
    const [amount, setAmount] = useState(record?.amount || 0);
    const [category, setCategory] = useState(record?.category || '');
    const [description, setDescription] = useState(record?.description || '');
    const [date, setDate] = useState(record?.date ? record.date.split('T')[0] : new Date().toISOString().split('T')[0]);
    const [projectId, setProjectId] = useState(record?.projectId || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            id: record?.id || dbService.generateId('fin'),
            type, amount, category, description, date, projectId
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">New Transaction</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                        <select value={type} onChange={e => setType(e.target.value as TransactionType)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-2 text-gray-900 dark:text-white">
                            <option value={TransactionType.Income}>Income</option>
                            <option value={TransactionType.Expense}>Expense</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount</label>
                        <input type="number" step="0.01" value={amount} onChange={e => setAmount(parseFloat(e.target.value))} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-2 text-gray-900 dark:text-white"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                        <input type="text" value={category} onChange={e => setCategory(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-2 text-gray-900 dark:text-white"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Project (Optional)</label>
                         <select value={projectId} onChange={e => setProjectId(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-2 text-gray-900 dark:text-white">
                            <option value="">None</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm p-2 text-gray-900 dark:text-white"/>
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


const Finance: React.FC = () => {
    const { user } = useAuth();
    const [records, setRecords] = useState<FinancialRecord[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setRecords(dbService.getData('financialRecords'));
        setProjects(dbService.getData('projects'));
    };

    const handleSave = (record: FinancialRecord) => {
        const updatedRecords = [...records, record];
        dbService.saveData('financialRecords', updatedRecords);
        loadData();
        setIsModalOpen(false);
    };
    
    const handleDownload = () => {
        const dataToExport = records.map(r => ({
            date: new Date(r.date).toLocaleDateString(),
            category: r.category,
            description: r.description,
            type: r.type,
            amount: r.amount,
            project: projects.find(p => p.id === r.projectId)?.name || 'N/A',
        }));
        exportToCsv('financial_records.csv', dataToExport);
    };

    const totalIncome = records.filter(r => r.type === 'Income').reduce((sum, r) => sum + r.amount, 0);
    const totalExpense = records.filter(r => r.type === 'Expense').reduce((sum, r) => sum + r.amount, 0);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Finance</h1>
                <div className="flex gap-4">
                    {user?.role === UserRole.Admin && (
                         <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                           <DownloadIcon /> Export CSV
                        </button>
                    )}
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                        <PlusIcon /> New Transaction
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Income</h3>
                    <p className="text-3xl font-bold mt-2 text-green-500">${totalIncome.toLocaleString()}</p>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Expense</h3>
                    <p className="text-3xl font-bold mt-2 text-red-500">${totalExpense.toLocaleString()}</p>

                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Net Balance</h3>
                    <p className="text-3xl font-bold mt-2 text-blue-500">${(totalIncome - totalExpense).toLocaleString()}</p>
                </div>
            </div>

            {isModalOpen && <FinanceForm onSave={handleSave} onCancel={() => setIsModalOpen(false)} projects={projects} />}
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                         <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Category</th>
                                <th scope="col" className="px-6 py-3">Project</th>
                                <th scope="col" className="px-6 py-3">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map(record => (
                                <tr key={record.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4">{new Date(record.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">{record.category}</td>
                                    <td className="px-6 py-4">{projects.find(p => p.id === record.projectId)?.name || 'N/A'}</td>
                                    <td className={`px-6 py-4 font-bold ${record.type === 'Income' ? 'text-green-500' : 'text-red-500'}`}>
                                        {record.type === 'Income' ? '+' : '-'}${record.amount.toLocaleString()}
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

export default Finance;
