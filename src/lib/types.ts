// Types for Dar Quran Application

export type GenderSystem = 'hommes' | 'femmes';
export type UserRole = 'admin' | 'prof' | 'parent' | 'student';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type AuthProvider = 'system' | 'google';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type QuranStatus = 'in_progress' | 'completed' | 'reviewed';
export type NotificationType = 'info' | 'warning' | 'success' | 'danger';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  genderSystem: GenderSystem;
  authProvider: AuthProvider;
  image?: string;
  createdAt: string;
  updatedAt: string;
  signupRequest?: SignupRequest;
}

export interface Student {
  id: string;
  name: string;
  age: number;
  genderSystem: GenderSystem;
  parentId: string;
  classId?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  parent?: User;
  class?: Class;
  quranTracking?: QuranTracking[];
  attendance?: Attendance[];
  notes?: StudentNote[];
}

export interface Class {
  id: string;
  name: string;
  level: string;
  genderSystem: GenderSystem;
  profId: string;
  createdAt: string;
  updatedAt: string;
  professor?: User;
  students?: Student[];
}

export interface QuranTracking {
  id: string;
  studentId: string;
  sourate: string;
  sourateNum: number;
  ayatFrom: number;
  ayatTo: number;
  totalAyat: number;
  status: QuranStatus;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  student?: Student;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
  createdAt: string;
  student?: Student;
}

export interface StudentNote {
  id: string;
  studentId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: User;
  receiver?: User;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface SignupRequest {
  id: string;
  userId: string;
  type: 'prof' | 'parent';
  status: 'pending' | 'approved' | 'rejected';
  message?: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalProfs: number;
  totalParents: number;
  attendanceRate: number;
  quranProgress: number;
  pendingRequests: number;
  recentActivity: Array<{
    id: string;
    type: string;
    description: string;
    date: string;
  }>;
}

// App state types
export type AppView = 
  | 'landing'
  | 'login'
  | 'signup'
  | 'pending'
  | 'admin-dashboard'
  | 'prof-dashboard'
  | 'parent-dashboard';

export type AdminTab = 'overview' | 'users' | 'classes' | 'students' | 'requests' | 'messages';
export type ProfTab = 'overview' | 'students' | 'quran' | 'attendance' | 'messages';
export type ParentTab = 'overview' | 'progress' | 'attendance' | 'messages';
