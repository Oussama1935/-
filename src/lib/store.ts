import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  GenderSystem, AppView, AdminTab, ProfTab, ParentTab,
  User, Student, Class, QuranTracking, Attendance, 
  Message, Notification, SignupRequest, DashboardStats
} from './types';

interface AppState {
  // Platform & Navigation
  genderSystem: GenderSystem;
  currentView: AppView;
  adminTab: AdminTab;
  profTab: ProfTab;
  parentTab: ParentTab;
  
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  
  // Data
  users: User[];
  students: Student[];
  classes: Class[];
  quranTracking: QuranTracking[];
  attendance: Attendance[];
  messages: Message[];
  notifications: Notification[];
  signupRequests: SignupRequest[];
  stats: DashboardStats | null;
  
  // UI State
  isLoading: boolean;
  sidebarOpen: boolean;
  
  // Actions
  setGenderSystem: (system: GenderSystem) => void;
  setCurrentView: (view: AppView) => void;
  setAdminTab: (tab: AdminTab) => void;
  setProfTab: (tab: ProfTab) => void;
  setParentTab: (tab: ParentTab) => void;
  login: (user: User) => void;
  logout: () => void;
  setCurrentUser: (user: User) => void;
  setUsers: (users: User[]) => void;
  setStudents: (students: Student[]) => void;
  setClasses: (classes: Class[]) => void;
  setQuranTracking: (tracking: QuranTracking[]) => void;
  setAttendance: (attendance: Attendance[]) => void;
  setMessages: (messages: Message[]) => void;
  setNotifications: (notifications: Notification[]) => void;
  setSignupRequests: (requests: SignupRequest[]) => void;
  setStats: (stats: DashboardStats) => void;
  setIsLoading: (loading: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  reset: () => void;
}

const initialState = {
  genderSystem: 'hommes' as GenderSystem,
  currentView: 'landing' as AppView,
  adminTab: 'overview' as AdminTab,
  profTab: 'overview' as ProfTab,
  parentTab: 'overview' as ParentTab,
  currentUser: null as User | null,
  isAuthenticated: false,
  users: [] as User[],
  students: [] as Student[],
  classes: [] as Class[],
  quranTracking: [] as QuranTracking[],
  attendance: [] as Attendance[],
  messages: [] as Message[],
  notifications: [] as Notification[],
  signupRequests: [] as SignupRequest[],
  stats: null as DashboardStats | null,
  isLoading: false,
  sidebarOpen: true,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      
      setGenderSystem: (system) => set({ genderSystem: system }),
      setCurrentView: (view) => set({ currentView: view }),
      setAdminTab: (tab) => set({ adminTab: tab }),
      setProfTab: (tab) => set({ profTab: tab }),
      setParentTab: (tab) => set({ parentTab: tab }),
      
      login: (user) => set({ 
        currentUser: user, 
        isAuthenticated: true,
        currentView: user.role === 'admin' ? 'admin-dashboard' 
          : user.role === 'prof' ? 'prof-dashboard' 
          : 'parent-dashboard'
      }),
      
      logout: () => set({ 
        ...initialState,
        genderSystem: initialState.genderSystem,
        currentView: 'landing' as AppView,
      }),
      
      setCurrentUser: (user) => set({ currentUser: user }),
      setUsers: (users) => set({ users }),
      setStudents: (students) => set({ students }),
      setClasses: (classes) => set({ classes }),
      setQuranTracking: (tracking) => set({ quranTracking: tracking }),
      setAttendance: (attendance) => set({ attendance }),
      setMessages: (messages) => set({ messages }),
      setNotifications: (notifications) => set({ notifications }),
      setSignupRequests: (requests) => set({ signupRequests: requests }),
      setStats: (stats) => set({ stats }),
      setIsLoading: (loading) => set({ isLoading: loading }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'dar-quran-store',
      partialize: (state) => ({
        genderSystem: state.genderSystem,
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        currentView: state.currentView,
      }),
    }
  )
);
