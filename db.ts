
import { User, UserRole, Project, TimeSheet, FinancialRecord, Checklist, Dispatch, AppNotification, ProjectStatus, TransactionType, ProjectCategory, ProjectPriority, Meeting, ChecklistTemplate } from '../types';

// Simple "encryption" for demonstration. In a real app, use a proper library.
const key = 123;
const encrypt = (text: string): string => {
  return btoa(text.split('').map(char => String.fromCharCode(char.charCodeAt(0) ^ key)).join(''));
};

const decrypt = (encryptedText: string): string => {
    try {
        const decoded = atob(encryptedText);
        return decoded.split('').map(char => String.fromCharCode(char.charCodeAt(0) ^ key)).join('');
    } catch (e) {
        console.error("Failed to decrypt data:", e);
        return ''; // Return empty or handle error appropriately
    }
};

const DB_KEY = 'offline-business-tracker-db';

const getDb = (): any => {
    const rawData = localStorage.getItem(DB_KEY);
    if (!rawData) return null;
    try {
        return JSON.parse(decrypt(rawData));
    } catch (e) {
        console.error("Failed to parse DB:", e);
        return null;
    }
};

const saveDb = (db: any) => {
    localStorage.setItem(DB_KEY, encrypt(JSON.stringify(db)));
};


const simpleHash = (pin: string): string => {
    // This is NOT secure. For demo purposes only.
    // In a real app, use bcrypt or a similar library.
    return `hashed_${pin.split("").reverse().join("")}_${pin.length}`;
};


export const dbService = {
    initialize: () => {
        if (!getDb()) {
            console.log('Initializing database with seed data...');
            const adminId = 'user-1';
            const managerId = 'user-2';
            const staffId = 'user-3';
            
            const initialDb = {
                users: [
                    { id: adminId, username: 'admin', pinHash: simpleHash('1234'), role: UserRole.Admin },
                    { id: managerId, username: 'manager', pinHash: simpleHash('1111'), role: UserRole.Manager },
                    { id: staffId, username: 'staff', pinHash: simpleHash('0000'), role: UserRole.Staff },
                ],
                projects: [
                  { 
                      id: 'proj-1', name: 'Website Redesign', description: 'Complete redesign of the company website.', 
                      status: ProjectStatus.InProgress, 
                      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), 
                      tasks: [{id: 'task-1', title: 'Design mockups', completed: true}, {id: 'task-2', title: 'Develop frontend', completed: false}], 
                      createdAt: new Date().toISOString(),
                      category: ProjectCategory.Client,
                      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                      priority: ProjectPriority.High,
                      assignedUserIds: [managerId, staffId]
                  },
                  { 
                      id: 'proj-2', name: 'Mobile App Launch', description: 'Launch new mobile app for iOS and Android.', 
                      status: ProjectStatus.New, 
                      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), 
                      tasks: [], 
                      createdAt: new Date().toISOString(),
                      category: ProjectCategory.Internal,
                      startDate: new Date().toISOString(),
                      priority: ProjectPriority.Medium,
                      assignedUserIds: [adminId, managerId]
                  },
                ],
                timesheets: [
                    {id: 'ts-1', userId: staffId, projectId: 'proj-1', clockIn: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), date: new Date().toISOString().split('T')[0], approved: false, isLocked: false},
                    {id: 'ts-2', userId: staffId, projectId: 'proj-1', clockIn: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(), manualHours: 9.5, date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0], approved: true, isLocked: true},
                ],
                financialRecords: [
                    {id: 'fin-1', projectId: 'proj-1', type: TransactionType.Income, amount: 5000, category: 'Client Payment', date: new Date().toISOString().split('T')[0], description: 'Initial payment for website redesign'},
                    {id: 'fin-2', type: TransactionType.Expense, amount: 150, category: 'Software', date: new Date().toISOString().split('T')[0], description: 'Figma subscription'},
                ],
                checklists: [
                    {id: 'cl-1', name: 'Pre-launch Checklist', items: [{id: 'cli-1', text: 'Finalize UI', completed: true}, {id: 'cli-2', text: 'Test on devices', completed: false}], date: new Date().toISOString().split('T')[0], projectId: 'proj-2'}
                ],
                checklistTemplates: [
                    {id: 'ct-1', name: 'Standard Website Deployment', items: [{text: 'Backup database'}, {text: 'Run migrations'}, {text: 'Deploy code'}, {text: 'Test live site'}]}
                ],
                meetings: [
                    {id: 'meet-1', title: 'Project Kick-off', date: new Date().toISOString().split('T')[0], startTime: '10:00', endTime: '11:00', participantIds: [managerId, staffId], projectId: 'proj-1', notes: 'Discuss initial requirements.'}
                ],
                dispatches: [
                    {id: 'disp-1', projectId: 'proj-1', details: 'Initial design assets delivered to client.', dispatchedAt: new Date().toISOString(), status: 'Delivered'}
                ],
                notifications: [],
            };
            saveDb(initialDb);
        }
    },

    login: (username: string, pin: string): User | null => {
        const db = getDb();
        if (!db || !db.users) return null;
        const user = db.users.find((u: User) => u.username === username);
        if (user && user.pinHash === simpleHash(pin)) {
            return user;
        }
        return null;
    },

    getData: <T,>(key: string): T[] => {
        const db = getDb();
        return db?.[key] || [];
    },

    saveData: <T,>(key: string, data: T[]): void => {
        const db = getDb() || {};
        db[key] = data;
        saveDb(db);
    },

    generateId: (prefix: string): string => {
        return `${prefix}-${new Date().getTime()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};

// Initialize DB on load
dbService.initialize();
