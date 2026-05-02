// API helper functions for Dar Quran

import type { 
  GenderSystem, UserRole, UserStatus, 
  User, Student, Class, QuranTracking, 
  Attendance, Message, Notification, 
  SignupRequest, DashboardStats 
} from './types';

const API_BASE = '/api';

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    fetchAPI<{ data: User; message: string }>('/auth', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
    
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: 'prof' | 'parent';
    genderSystem: GenderSystem;
  }) =>
    fetchAPI<{ data: User; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Users API
export const usersAPI = {
  list: (params?: { genderSystem?: GenderSystem; role?: UserRole; status?: UserStatus }) => {
    const searchParams = new URLSearchParams();
    if (params?.genderSystem) searchParams.set('genderSystem', params.genderSystem);
    if (params?.role) searchParams.set('role', params.role);
    if (params?.status) searchParams.set('status', params.status);
    return fetchAPI<{ data: User[] }>(`/users?${searchParams.toString()}`);
  },
  
  get: (id: string) =>
    fetchAPI<{ data: User }>(`/users/${id}`),
    
  create: (data: Partial<User> & { password: string }) =>
    fetchAPI<{ data: User }>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: Partial<User>) =>
    fetchAPI<{ data: User }>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    fetchAPI<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    }),
    
  approve: (id: string, action: 'approved' | 'rejected', adminNote?: string) =>
    fetchAPI<{ data: User; message: string }>(`/users/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ action, adminNote }),
    }),
};

// Classes API
export const classesAPI = {
  list: (params?: { genderSystem?: GenderSystem }) => {
    const searchParams = new URLSearchParams();
    if (params?.genderSystem) searchParams.set('genderSystem', params.genderSystem);
    return fetchAPI<{ data: Class[] }>(`/classes?${searchParams.toString()}`);
  },
  
  get: (id: string) =>
    fetchAPI<{ data: Class }>(`/classes/${id}`),
    
  create: (data: { name: string; level: string; genderSystem: GenderSystem; profId: string }) =>
    fetchAPI<{ data: Class }>('/classes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: Partial<Class>) =>
    fetchAPI<{ data: Class }>(`/classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    fetchAPI<{ message: string }>(`/classes/${id}`, {
      method: 'DELETE',
    }),
};

// Students API
export const studentsAPI = {
  list: (params?: { genderSystem?: GenderSystem; classId?: string; parentId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.genderSystem) searchParams.set('genderSystem', params.genderSystem);
    if (params?.classId) searchParams.set('classId', params.classId);
    if (params?.parentId) searchParams.set('parentId', params.parentId);
    return fetchAPI<{ data: Student[] }>(`/students?${searchParams.toString()}`);
  },
  
  get: (id: string) =>
    fetchAPI<{ data: Student }>(`/students/${id}`),
    
  create: (data: { name: string; age: number; genderSystem: GenderSystem; parentId: string; classId?: string }) =>
    fetchAPI<{ data: Student }>('/students', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: Partial<Student>) =>
    fetchAPI<{ data: Student }>(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    fetchAPI<{ message: string }>(`/students/${id}`, {
      method: 'DELETE',
    }),
};

// Quran Tracking API
export const quranAPI = {
  list: (params?: { studentId?: string; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.studentId) searchParams.set('studentId', params.studentId);
    if (params?.status) searchParams.set('status', params.status);
    return fetchAPI<{ data: QuranTracking[] }>(`/quran?${searchParams.toString()}`);
  },
  
  create: (data: {
    studentId: string;
    sourate: string;
    sourateNum: number;
    ayatFrom: number;
    ayatTo: number;
    totalAyat: number;
    status?: string;
    notes?: string;
  }) =>
    fetchAPI<{ data: QuranTracking }>('/quran', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: Partial<QuranTracking>) =>
    fetchAPI<{ data: QuranTracking }>(`/quran/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    fetchAPI<{ message: string }>(`/quran/${id}`, {
      method: 'DELETE',
    }),
};

// Attendance API
export const attendanceAPI = {
  list: (params?: { studentId?: string; date?: string; classId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.studentId) searchParams.set('studentId', params.studentId);
    if (params?.date) searchParams.set('date', params.date);
    if (params?.classId) searchParams.set('classId', params.classId);
    return fetchAPI<{ data: Attendance[] }>(`/attendance?${searchParams.toString()}`);
  },
  
  create: (data: { studentId: string; date: string; status: string; notes?: string }) =>
    fetchAPI<{ data: Attendance }>('/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Messages API
export const messagesAPI = {
  list: (params?: { userId?: string; senderId?: string; receiverId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.userId) searchParams.set('userId', params.userId);
    if (params?.senderId) searchParams.set('senderId', params.senderId);
    if (params?.receiverId) searchParams.set('receiverId', params.receiverId);
    return fetchAPI<{ data: Message[] }>(`/messages?${searchParams.toString()}`);
  },
  
  send: (data: { receiverId: string; content: string }) =>
    fetchAPI<{ data: Message }>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  markRead: (id: string) =>
    fetchAPI<{ message: string }>(`/messages/${id}/read`, {
      method: 'POST',
    }),
};

// Notifications API
export const notificationsAPI = {
  list: (userId: string) =>
    fetchAPI<{ data: Notification[] }>(`/notifications?userId=${userId}`),
    
  create: (data: { userId: string; title: string; content: string; type: string }) =>
    fetchAPI<{ data: Notification }>('/notifications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  markRead: (id: string) =>
    fetchAPI<{ message: string }>(`/notifications/${id}/read`, {
      method: 'POST',
    }),
};

// Stats API
export const statsAPI = {
  get: (genderSystem: GenderSystem) =>
    fetchAPI<{ data: DashboardStats }>(`/stats?genderSystem=${genderSystem}`),
};

// Signup Requests API
export const signupRequestsAPI = {
  list: (genderSystem: GenderSystem) =>
    fetchAPI<{ data: SignupRequest[] }>(`/signup-requests?genderSystem=${genderSystem}`),
};

// Seed API
export const seedAPI = {
  seed: () =>
    fetchAPI<{ message: string }>('/seed', {
      method: 'POST',
    }),
};

// Quran Surahs data for reference
export const QURAN_SURAHS = [
  { num: 1, name: 'الفاتحة', nameAr: 'الفاتحة', nameEn: 'Al-Fatiha', ayat: 7 },
  { num: 2, name: 'البقرة', nameAr: 'البقرة', nameEn: 'Al-Baqara', ayat: 286 },
  { num: 3, name: 'آل عمران', nameAr: 'آل عمران', nameEn: 'Ali Imran', ayat: 200 },
  { num: 4, name: 'النساء', nameAr: 'النساء', nameEn: 'An-Nisa', ayat: 176 },
  { num: 5, name: 'المائدة', nameAr: 'المائدة', nameEn: 'Al-Maida', ayat: 120 },
  { num: 6, name: 'الأنعام', nameAr: 'الأنعام', nameEn: 'Al-Anam', ayat: 165 },
  { num: 7, name: 'الأعراف', nameAr: 'الأعراف', nameEn: 'Al-Araf', ayat: 206 },
  { num: 8, name: 'الأنفال', nameAr: 'الأنفال', nameEn: 'Al-Anfal', ayat: 75 },
  { num: 9, name: 'التوبة', nameAr: 'التوبة', nameEn: 'At-Tawba', ayat: 129 },
  { num: 10, name: 'يونس', nameAr: 'يونس', nameEn: 'Yunus', ayat: 109 },
  { num: 11, name: 'هود', nameAr: 'هود', nameEn: 'Hud', ayat: 123 },
  { num: 12, name: 'يوسف', nameAr: 'يوسف', nameEn: 'Yusuf', ayat: 111 },
  { num: 13, name: 'الرعد', nameAr: 'الرعد', nameEn: 'Ar-Rad', ayat: 43 },
  { num: 14, name: 'ابراهيم', nameAr: 'ابراهيم', nameEn: 'Ibrahim', ayat: 52 },
  { num: 15, name: 'الحجر', nameAr: 'الحجر', nameEn: 'Al-Hijr', ayat: 99 },
  { num: 16, name: 'النحل', nameAr: 'النحل', nameEn: 'An-Nahl', ayat: 128 },
  { num: 17, name: 'الإسراء', nameAr: 'الإسراء', nameEn: 'Al-Isra', ayat: 111 },
  { num: 18, name: 'الكهف', nameAr: 'الكهف', nameEn: 'Al-Kahf', ayat: 110 },
  { num: 19, name: 'مريم', nameAr: 'مريم', nameEn: 'Maryam', ayat: 98 },
  { num: 20, name: 'طه', nameAr: 'طه', nameEn: 'Ta-Ha', ayat: 135 },
  { num: 21, name: 'الأنبياء', nameAr: 'الأنبياء', nameEn: 'Al-Anbiya', ayat: 112 },
  { num: 22, name: 'الحج', nameAr: 'الحج', nameEn: 'Al-Hajj', ayat: 78 },
  { num: 23, name: 'المؤمنون', nameAr: 'المؤمنون', nameEn: 'Al-Muminun', ayat: 118 },
  { num: 24, name: 'النور', nameAr: 'النور', nameEn: 'An-Nur', ayat: 64 },
  { num: 25, name: 'الفرقان', nameAr: 'الفرقان', nameEn: 'Al-Furqan', ayat: 77 },
  { num: 26, name: 'الشعراء', nameAr: 'الشعراء', nameEn: 'Ash-Shuara', ayat: 227 },
  { num: 27, name: 'النمل', nameAr: 'النمل', nameEn: 'An-Naml', ayat: 93 },
  { num: 28, name: 'القصص', nameAr: 'القصص', nameEn: 'Al-Qasas', ayat: 88 },
  { num: 29, name: 'العنكبوت', nameAr: 'العنكبوت', nameEn: 'Al-Ankabut', ayat: 69 },
  { num: 30, name: 'الروم', nameAr: 'الروم', nameEn: 'Ar-Rum', ayat: 60 },
  { num: 36, name: 'يس', nameAr: 'يس', nameEn: 'Ya-Sin', ayat: 83 },
  { num: 55, name: 'الرحمن', nameAr: 'الرحمن', nameEn: 'Ar-Rahman', ayat: 78 },
  { num: 56, name: 'الواقعة', nameAr: 'الواقعة', nameEn: 'Al-Waqia', ayat: 96 },
  { num: 67, name: 'الملك', nameAr: 'الملك', nameEn: 'Al-Mulk', ayat: 30 },
  { num: 78, name: 'النبأ', nameAr: 'النبأ', nameEn: 'An-Naba', ayat: 40 },
  { num: 87, name: 'الأعلى', nameAr: 'الأعلى', nameEn: 'Al-Ala', ayat: 19 },
  { num: 93, name: 'الضحى', nameAr: 'الضحى', nameEn: 'Ad-Duha', ayat: 11 },
  { num: 94, name: 'الشرح', nameAr: 'الشرح', nameEn: 'Ash-Sharh', ayat: 8 },
  { num: 95, name: 'التين', nameAr: 'التين', nameEn: 'At-Tin', ayat: 8 },
  { num: 96, name: 'العلق', nameAr: 'العلق', nameEn: 'Al-Alaq', ayat: 19 },
  { num: 97, name: 'القدر', nameAr: 'القدر', nameEn: 'Al-Qadr', ayat: 5 },
  { num: 98, name: 'البينة', nameAr: 'البينة', nameEn: 'Al-Bayyina', ayat: 8 },
  { num: 99, name: 'الزلزلة', nameAr: 'الزلزلة', nameEn: 'Az-Zalzala', ayat: 8 },
  { num: 100, name: 'العاديات', nameAr: 'العاديات', nameEn: 'Al-Adiyat', ayat: 11 },
  { num: 101, name: 'القارعة', nameAr: 'القارعة', nameEn: 'Al-Qaria', ayat: 11 },
  { num: 102, name: 'التكاثر', nameAr: 'التكاثر', nameEn: 'At-Takathur', ayat: 8 },
  { num: 103, name: 'العصر', nameAr: 'العصر', nameEn: 'Al-Asr', ayat: 3 },
  { num: 104, name: 'الهمزة', nameAr: 'الهمزة', nameEn: 'Al-Humaza', ayat: 9 },
  { num: 105, name: 'الفيل', nameAr: 'الفيل', nameEn: 'Al-Fil', ayat: 5 },
  { num: 106, name: 'قريش', nameAr: 'قريش', nameEn: 'Quraysh', ayat: 4 },
  { num: 107, name: 'الماعون', nameAr: 'الماعون', nameEn: 'Al-Maun', ayat: 7 },
  { num: 108, name: 'الكوثر', nameAr: 'الكوثر', nameEn: 'Al-Kawthar', ayat: 3 },
  { num: 109, name: 'الكافرون', nameAr: 'الكافرون', nameEn: 'Al-Kafirun', ayat: 6 },
  { num: 110, name: 'النصر', nameAr: 'النصر', nameEn: 'An-Nasr', ayat: 3 },
  { num: 111, name: 'المسد', nameAr: 'المسد', nameEn: 'Al-Masad', ayat: 5 },
  { num: 112, name: 'الإخلاص', nameAr: 'الإخلاص', nameEn: 'Al-Ikhlas', ayat: 4 },
  { num: 113, name: 'الفلق', nameAr: 'الفلق', nameEn: 'Al-Falaq', ayat: 5 },
  { num: 114, name: 'الناس', nameAr: 'الناس', nameEn: 'An-Nas', ayat: 6 },
];
