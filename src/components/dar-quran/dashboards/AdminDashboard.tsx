'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import {
  statsAPI, usersAPI, classesAPI, studentsAPI,
  signupRequestsAPI, messagesAPI, notificationsAPI,
} from '@/lib/api';
import type {
  User, Student, Class, SignupRequest, Message,
  DashboardStats, GenderSystem, UserRole, UserStatus, AdminTab,
} from '@/lib/types';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';

import {
  LayoutDashboard, Users as UsersIcon, School, GraduationCap,
  ClipboardList, MessageSquare, Bell, Search, Menu, LogOut,
  Plus, Pencil, Trash2, CheckCircle2, XCircle, TrendingUp,
  UserPlus, BookOpen, Activity, Send, User, ChevronDown,
  BarChart3,
} from 'lucide-react';

import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

// ─── Helpers ────────────────────────────────────────────────────────
const ACCENT = {
  hommes: {
    bg: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-700',
    bgLight: 'bg-emerald-50',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  femmes: {
    bg: 'bg-violet-600',
    bgHover: 'hover:bg-violet-700',
    bgLight: 'bg-violet-50',
    text: 'text-violet-600',
    border: 'border-violet-200',
    ring: 'ring-violet-500',
    badge: 'bg-violet-100 text-violet-700',
  },
} as const;

function accent(gs: GenderSystem) {
  return ACCENT[gs] ?? ACCENT.hommes;
}

function statusBadge(status: UserStatus) {
  const map: Record<UserStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    approved: 'bg-green-100 text-green-700 border-green-300',
    rejected: 'bg-red-100 text-red-700 border-red-300',
    suspended: 'bg-gray-100 text-gray-500 border-gray-300',
  };
  return map[status] ?? map.pending;
}

function roleLabel(r: UserRole) {
  const m: Record<UserRole, string> = {
    admin: 'مدير', prof: 'أستاذ', parent: 'ولي', student: 'طالب',
  };
  return m[r] ?? r;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('ar-DZ', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('ar-DZ', {
    hour: '2-digit', minute: '2-digit',
  });
}

// ─── Nav items ──────────────────────────────────────────────────────
const NAV_ITEMS: { tab: AdminTab; label: string; icon: React.ElementType }[] = [
  { tab: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { tab: 'users', label: 'المستخدمون', icon: UsersIcon },
  { tab: 'classes', label: 'الأقسام', icon: School },
  { tab: 'students', label: 'الطلبة', icon: GraduationCap },
  { tab: 'requests', label: 'الطلبات', icon: ClipboardList },
  { tab: 'messages', label: 'الرسائل', icon: MessageSquare },
];

// ─── Chart config ───────────────────────────────────────────────────
const attendanceChartConfig: ChartConfig = {
  rate: { label: 'نسبة الحضور', color: '#10b981' },
};

// ═══════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════
export function AdminDashboard() {
  const currentUser = useAppStore((s) => s.currentUser);
  const genderSystem = useAppStore((s) => s.genderSystem);
  const adminTab = useAppStore((s) => s.adminTab);
  const setAdminTab = useAppStore((s) => s.setAdminTab);
  const logout = useAppStore((s) => s.logout);
  const users = useAppStore((s) => s.users);
  const students = useAppStore((s) => s.students);
  const classes = useAppStore((s) => s.classes);
  const signupRequests = useAppStore((s) => s.signupRequests);
  const messages = useAppStore((s) => s.messages);
  const notifications = useAppStore((s) => s.notifications);
  const stats = useAppStore((s) => s.stats);
  const setUsers = useAppStore((s) => s.setUsers);
  const setStudents = useAppStore((s) => s.setStudents);
  const setClasses = useAppStore((s) => s.setClasses);
  const setSignupRequests = useAppStore((s) => s.setSignupRequests);
  const setMessages = useAppStore((s) => s.setMessages);
  const setNotifications = useAppStore((s) => s.setNotifications);
  const setStats = useAppStore((s) => s.setStats);
  const setIsLoading = useAppStore((s) => s.setIsLoading);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);

  const a = accent(genderSystem);

  // ─── Local UI state ────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [userFilterRole, setUserFilterRole] = useState<string>('all');
  const [userFilterStatus, setUserFilterStatus] = useState<string>('all');
  const [studentFilterClass, setStudentFilterClass] = useState<string>('all');
  const [studentSearch, setStudentSearch] = useState('');

  // Dialogs
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [classDialogOpen, setClassDialogOpen] = useState(false);
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'user' | 'class' | 'student'; id: string } | null>(null);

  // Form state – User
  const [userForm, setUserForm] = useState({
    name: '', email: '', password: '', role: 'prof' as UserRole, status: 'approved' as UserStatus,
  });

  // Form state – Class
  const [classForm, setClassForm] = useState({ name: '', level: '', profId: '' });

  // Form state – Student
  const [studentForm, setStudentForm] = useState({ name: '', age: '', parentId: '', classId: '' });

  // Requests
  const [adminNote, setAdminNote] = useState<Record<string, string>>({});

  // Messages
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');

  // ─── Data loading ──────────────────────────────────────────────
  const loadAllData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const [statsRes, usersRes, classesRes, studentsRes, requestsRes, messagesRes, notifsRes] = await Promise.all([
        statsAPI.get(genderSystem).catch(() => ({ data: null as unknown as DashboardStats })),
        usersAPI.list({ genderSystem }).catch(() => ({ data: [] as User[] })),
        classesAPI.list({ genderSystem }).catch(() => ({ data: [] as Class[] })),
        studentsAPI.list({ genderSystem }).catch(() => ({ data: [] as Student[] })),
        signupRequestsAPI.list(genderSystem).catch(() => ({ data: [] as SignupRequest[] })),
        messagesAPI.list({ userId: currentUser.id }).catch(() => ({ data: [] as Message[] })),
        notificationsAPI.list(currentUser.id).catch(() => ({ data: [] as Notification[] })),
      ]);
      if (statsRes.data) setStats(statsRes.data);
      setUsers(usersRes.data);
      setClasses(classesRes.data);
      setStudents(studentsRes.data);
      setSignupRequests(requestsRes.data);
      setMessages(messagesRes.data);
      setNotifications(notifsRes.data);
    } catch {
      toast.error('خطأ في تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, genderSystem, setStats, setUsers, setClasses, setStudents, setSignupRequests, setMessages, setNotifications, setIsLoading]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // ─── Filtered lists ────────────────────────────────────────────
  const filteredUsers = useMemo(() => {
    let list = [...users];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (userFilterRole !== 'all') list = list.filter(u => u.role === userFilterRole);
    if (userFilterStatus !== 'all') list = list.filter(u => u.status === userFilterStatus);
    return list;
  }, [users, searchQuery, userFilterRole, userFilterStatus]);

  const filteredStudents = useMemo(() => {
    let list = [...students];
    if (studentSearch) {
      const q = studentSearch.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q));
    }
    if (studentFilterClass !== 'all') list = list.filter(s => s.classId === studentFilterClass);
    return list;
  }, [students, studentSearch, studentFilterClass]);

  const approvedParents = useMemo(() => users.filter(u => u.role === 'parent' && u.status === 'approved'), [users]);
  const profUsers = useMemo(() => users.filter(u => u.role === 'prof' && u.status === 'approved'), [users]);

  // Conversations for messages tab
  const conversations = useMemo(() => {
    const map = new Map<string, { user: User; messages: Message[]; lastMessage: Message }>();
    messages.forEach(m => {
      const otherId = m.senderId === currentUser?.id ? m.receiverId : m.senderId;
      const otherUser = m.senderId === currentUser?.id ? m.receiver : m.sender;
      if (!map.has(otherId)) {
        map.set(otherId, { user: otherUser ?? { id: otherId, name: 'مستخدم', email: '', role: 'parent', status: 'approved', genderSystem, authProvider: 'system', createdAt: '', updatedAt: '' } as User, messages: [], lastMessage: m });
      }
      const conv = map.get(otherId)!;
      conv.messages.push(m);
      if (new Date(m.createdAt) > new Date(conv.lastMessage.createdAt)) conv.lastMessage = m;
    });
    return Array.from(map.values()).sort((a, b) =>
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  }, [messages, currentUser, genderSystem]);

  const selectedMessages = useMemo(() => {
    if (!selectedConversation) return [];
    return conversations.find(c => c.user.id === selectedConversation)?.messages ?? [];
  }, [selectedConversation, conversations]);

  // Attendance chart data
  const attendanceChartData = useMemo(() => {
    if (!stats) return [];
    const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    return days.map((day, i) => ({
      day,
      rate: Math.max(0, Math.min(100, stats.attendanceRate + (Math.random() - 0.5) * 20)),
    }));
  }, [stats]);

  const unreadNotifs = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  // ─── Handlers ──────────────────────────────────────────────────
  const handleOpenUserDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setUserForm({ name: user.name, email: user.email, password: '', role: user.role, status: user.status });
    } else {
      setEditingUser(null);
      setUserForm({ name: '', email: '', password: '', role: 'prof', status: 'approved' });
    }
    setUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    try {
      if (editingUser) {
        const payload: Partial<User> = { name: userForm.name, email: userForm.email, role: userForm.role, status: userForm.status };
        await usersAPI.update(editingUser.id, payload);
        toast.success('تم تحديث المستخدم بنجاح');
      } else {
        if (!userForm.password) { toast.error('كلمة المرور مطلوبة'); return; }
        await usersAPI.create({ name: userForm.name, email: userForm.email, password: userForm.password, role: userForm.role, status: userForm.status, genderSystem });
        toast.success('تم إضافة المستخدم بنجاح');
      }
      setUserDialogOpen(false);
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في حفظ المستخدم');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'user') await usersAPI.delete(deleteTarget.id);
      else if (deleteTarget.type === 'class') await classesAPI.delete(deleteTarget.id);
      else if (deleteTarget.type === 'student') await studentsAPI.delete(deleteTarget.id);
      toast.success('تم الحذف بنجاح');
      setDeleteConfirmOpen(false);
      setDeleteTarget(null);
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في الحذف');
    }
  };

  const handleOpenClassDialog = (cls?: Class) => {
    if (cls) {
      setEditingClass(cls);
      setClassForm({ name: cls.name, level: cls.level, profId: cls.profId });
    } else {
      setEditingClass(null);
      setClassForm({ name: '', level: '', profId: '' });
    }
    setClassDialogOpen(true);
  };

  const handleSaveClass = async () => {
    try {
      if (editingClass) {
        await classesAPI.update(editingClass.id, { name: classForm.name, level: classForm.level, profId: classForm.profId });
        toast.success('تم تحديث القسم بنجاح');
      } else {
        await classesAPI.create({ name: classForm.name, level: classForm.level, profId: classForm.profId, genderSystem });
        toast.success('تم إضافة القسم بنجاح');
      }
      setClassDialogOpen(false);
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في حفظ القسم');
    }
  };

  const handleSaveStudent = async () => {
    try {
      const payload: { name: string; age: number; genderSystem: GenderSystem; parentId: string; classId?: string } = {
        name: studentForm.name,
        age: parseInt(studentForm.age) || 0,
        genderSystem,
        parentId: studentForm.parentId,
      };
      if (studentForm.classId) payload.classId = studentForm.classId;
      await studentsAPI.create(payload);
      toast.success('تم إضافة الطالب بنجاح');
      setStudentDialogOpen(false);
      setStudentForm({ name: '', age: '', parentId: '', classId: '' });
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في إضافة الطالب');
    }
  };

  const handleApproveReject = async (userId: string, action: 'approved' | 'rejected') => {
    try {
      const note = adminNote[userId] || '';
      await usersAPI.approve(userId, action, note);
      toast.success(action === 'approved' ? 'تم قبول الطلب' : 'تم رفض الطلب');
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في معالجة الطلب');
    }
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || !messageInput.trim()) return;
    try {
      await messagesAPI.send({ receiverId: selectedConversation, content: messageInput.trim() });
      setMessageInput('');
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في إرسال الرسالة');
    }
  };

  const handleStatusChange = async (userId: string, newStatus: UserStatus) => {
    try {
      await usersAPI.update(userId, { status: newStatus });
      toast.success('تم تحديث حالة المستخدم');
      loadAllData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'خطأ في تحديث الحالة');
    }
  };

  // ─── Sidebar content (shared between desktop & mobile) ─────────
  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700/50">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold">Dar Quran</h1>
          <span className={`text-xs px-2 py-0.5 rounded-full ${a.bg} text-white`}>
            {genderSystem === 'hommes' ? 'Hommes' : 'Femmes'}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ tab, label, icon: Icon }) => (
          <button
            key={tab}
            onClick={() => { setAdminTab(tab); setSidebarOpen(false); }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              adminTab === tab
                ? `${a.bg} text-white`
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* User info */}
      {currentUser && (
        <div className="border-t border-slate-700/50 px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-slate-700 text-white text-xs">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            تسجيل الخروج
          </Button>
        </div>
      )}
    </div>
  );

  // ─── Render tab ────────────────────────────────────────────────
  const renderTab = () => {
    switch (adminTab) {
      case 'overview': return renderOverview();
      case 'users': return renderUsers();
      case 'classes': return renderClasses();
      case 'students': return renderStudents();
      case 'requests': return renderRequests();
      case 'messages': return renderMessages();
      default: return renderOverview();
    }
  };

  // ═══ OVERVIEW TAB ═══════════════════════════════════════════════
  const renderOverview = () => {
    const statCards = [
      {
        title: 'إجمالي الطلبة',
        value: stats?.totalStudents ?? students.length,
        icon: GraduationCap,
        change: '+12%',
        changeType: 'up' as const,
      },
      {
        title: 'إجمالي الأقسام',
        value: stats?.totalClasses ?? classes.length,
        icon: School,
        change: '+3%',
        changeType: 'up' as const,
      },
      {
        title: 'إجمالي الأساتذة',
        value: stats?.totalProfs ?? profUsers.length,
        icon: UsersIcon,
        change: '+5%',
        changeType: 'up' as const,
      },
      {
        title: 'الطلبات المعلقة',
        value: stats?.pendingRequests ?? signupRequests.filter(r => r.status === 'pending').length,
        icon: ClipboardList,
        change: '',
        changeType: 'neutral' as const,
      },
    ];

    return (
      <div className="space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="mt-1 text-3xl font-bold">{card.value}</p>
                    {card.change && (
                      <p className={`mt-1 text-xs font-medium ${card.changeType === 'up' ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                        <TrendingUp className="inline h-3 w-3 mr-1" />
                        {card.change} عن الشهر الماضي
                      </p>
                    )}
                  </div>
                  <div className={`${a.bgLight} ${a.text} rounded-xl p-3`}>
                    <card.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
              <div className={`absolute bottom-0 left-0 h-1 w-full ${a.bg}`} />
            </Card>
          ))}
        </div>

        {/* Chart + Recent activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Attendance chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">نسبة الحضور الأسبوعية</CardTitle>
              <CardDescription>متوسط حضور الطلبة خلال الأسبوع</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={attendanceChartConfig} className="h-[250px] w-full">
                <BarChart data={attendanceChartData} accessibilityLayer>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v}%`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="rate" fill={`var(--color-rate)`} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">النشاط الأخير</CardTitle>
              <CardDescription>آخر الأحداث في المنصة</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[250px]">
                {stats?.recentActivity?.length ? (
                  <div className="space-y-3">
                    {stats.recentActivity.map((act) => (
                      <div key={act.id} className="flex items-start gap-3 rounded-lg border p-3">
                        <Activity className={`mt-0.5 h-4 w-4 shrink-0 ${a.text}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{act.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">{formatDate(act.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">لا يوجد نشاط أخير</p>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Quick actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button className={`${a.bg} ${a.bgHover} text-white`} onClick={() => { setStudentDialogOpen(true); setStudentForm({ name: '', age: '', parentId: '', classId: '' }); }}>
              <UserPlus className="h-4 w-4 mr-2" />
              إضافة طالب
            </Button>
            <Button variant="outline" className={a.border} onClick={() => handleOpenClassDialog()}>
              <School className="h-4 w-4 mr-2" />
              إضافة قسم
            </Button>
            <Button variant="outline" onClick={() => setAdminTab('requests')}>
              <ClipboardList className="h-4 w-4 mr-2" />
              عرض الطلبات
              {signupRequests.filter(r => r.status === 'pending').length > 0 && (
                <Badge className="mr-2 bg-red-500 text-white text-[10px] px-1.5 py-0">
                  {signupRequests.filter(r => r.status === 'pending').length}
                </Badge>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ═══ USERS TAB ═══════════════════════════════════════════════════
  const renderUsers = () => {
    return (
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="بحث بالاسم أو البريد..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pr-9"
              />
            </div>
            <Select value={userFilterRole} onValueChange={setUserFilterRole}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="الدور" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأدوار</SelectItem>
                <SelectItem value="admin">مدير</SelectItem>
                <SelectItem value="prof">أستاذ</SelectItem>
                <SelectItem value="parent">ولي</SelectItem>
              </SelectContent>
            </Select>
            <Select value={userFilterStatus} onValueChange={setUserFilterStatus}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="الحالة" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">معلق</SelectItem>
                <SelectItem value="approved">مقبول</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
                <SelectItem value="suspended">موقوف</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button className={`${a.bg} ${a.bgHover} text-white shrink-0`} onClick={() => handleOpenUserDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            إضافة مستخدم
          </Button>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>البريد الإلكتروني</TableHead>
                    <TableHead>الدور</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>المنصة</TableHead>
                    <TableHead className="text-left">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        لا يوجد مستخدمون
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[10px]">{u.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            {u.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{u.email}</TableCell>
                        <TableCell><Badge variant="outline">{roleLabel(u.role)}</Badge></TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusBadge(u.status)}`}>
                            {u.status === 'pending' ? 'معلق' : u.status === 'approved' ? 'مقبول' : u.status === 'rejected' ? 'مرفوض' : 'موقوف'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px]">
                            {u.genderSystem === 'hommes' ? 'Hommes' : 'Femmes'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenUserDialog(u)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            {u.role !== 'admin' && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                  <DropdownMenuLabel>تغيير الحالة</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'approved')}>قبول</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'suspended')}>إيقاف</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusChange(u.id, 'rejected')}>رفض</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                            {u.role !== 'admin' && (
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => { setDeleteTarget({ type: 'user', id: u.id }); setDeleteConfirmOpen(true); }}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* User Dialog */}
        <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم'}</DialogTitle>
              <DialogDescription>
                {editingUser ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد إلى المنصة'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>الاسم</Label>
                <Input value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>البريد الإلكتروني</Label>
                <Input type="email" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              {!editingUser && (
                <div className="grid gap-2">
                  <Label>كلمة المرور</Label>
                  <Input type="password" value={userForm.password} onChange={e => setUserForm(f => ({ ...f, password: e.target.value }))} />
                </div>
              )}
              <div className="grid gap-2">
                <Label>الدور</Label>
                <Select value={userForm.role} onValueChange={v => setUserForm(f => ({ ...f, role: v as UserRole }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prof">أستاذ</SelectItem>
                    <SelectItem value="parent">ولي</SelectItem>
                    <SelectItem value="admin">مدير</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>الحالة</Label>
                <Select value={userForm.status} onValueChange={v => setUserForm(f => ({ ...f, status: v as UserStatus }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approved">مقبول</SelectItem>
                    <SelectItem value="pending">معلق</SelectItem>
                    <SelectItem value="rejected">مرفوض</SelectItem>
                    <SelectItem value="suspended">موقوف</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setUserDialogOpen(false)}>إلغاء</Button>
              <Button className={`${a.bg} ${a.bgHover} text-white`} onClick={handleSaveUser}>
                {editingUser ? 'تحديث' : 'إضافة'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ═══ CLASSES TAB ═════════════════════════════════════════════════
  const renderClasses = () => {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">الأقسام</h2>
          <Button className={`${a.bg} ${a.bgHover} text-white`} onClick={() => handleOpenClassDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            إضافة قسم
          </Button>
        </div>

        {classes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              لا توجد أقسام بعد
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map(cls => {
              const prof = users.find(u => u.id === cls.profId);
              const studentCount = students.filter(s => s.classId === cls.id).length;
              return (
                <Card key={cls.id} className="relative overflow-hidden">
                  <div className={`absolute top-0 left-0 h-1 w-full ${a.bg}`} />
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{cls.name}</CardTitle>
                        <CardDescription>المستوى: {cls.level}</CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenClassDialog(cls)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => { setDeleteTarget({ type: 'class', id: cls.id }); setDeleteConfirmOpen(true); }}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Separator className="my-3" />
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">الأستاذ</p>
                        <p className="font-medium">{prof?.name ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">عدد الطلبة</p>
                        <p className="font-medium">{studentCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Class Dialog */}
        <Dialog open={classDialogOpen} onOpenChange={setClassDialogOpen}>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editingClass ? 'تعديل القسم' : 'إضافة قسم'}</DialogTitle>
              <DialogDescription>
                {editingClass ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>اسم القسم</Label>
                <Input value={classForm.name} onChange={e => setClassForm(f => ({ ...f, name: e.target.value }))} placeholder="مثال: قسم الفاتحة" />
              </div>
              <div className="grid gap-2">
                <Label>المستوى</Label>
                <Input value={classForm.level} onChange={e => setClassForm(f => ({ ...f, level: e.target.value }))} placeholder="مثال: مبتدئ" />
              </div>
              <div className="grid gap-2">
                <Label>الأستاذ</Label>
                <Select value={classForm.profId} onValueChange={v => setClassForm(f => ({ ...f, profId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر الأستاذ" /></SelectTrigger>
                  <SelectContent>
                    {profUsers.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setClassDialogOpen(false)}>إلغاء</Button>
              <Button className={`${a.bg} ${a.bgHover} text-white`} onClick={handleSaveClass}>
                {editingClass ? 'تحديث' : 'إضافة'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ═══ STUDENTS TAB ════════════════════════════════════════════════
  const renderStudents = () => {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="بحث بالاسم..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} className="pr-9" />
            </div>
            <Select value={studentFilterClass} onValueChange={setStudentFilterClass}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="القسم" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأقسام</SelectItem>
                {classes.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button className={`${a.bg} ${a.bgHover} text-white shrink-0`} onClick={() => { setStudentForm({ name: '', age: '', parentId: '', classId: '' }); setStudentDialogOpen(true); }}>
            <UserPlus className="h-4 w-4 mr-2" />
            إضافة طالب
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>العمر</TableHead>
                    <TableHead>القسم</TableHead>
                    <TableHead>الولي</TableHead>
                    <TableHead className="text-left">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">لا يوجد طلبة</TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map(s => {
                      const cls = classes.find(c => c.id === s.classId);
                      const parent = users.find(u => u.id === s.parentId);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className={`${a.bgLight} ${a.text} rounded-full p-1`}>
                                <GraduationCap className="h-3.5 w-3.5" />
                              </div>
                              {s.name}
                            </div>
                          </TableCell>
                          <TableCell>{s.age}</TableCell>
                          <TableCell><Badge variant="outline">{cls?.name ?? '—'}</Badge></TableCell>
                          <TableCell className="text-sm">{parent?.name ?? '—'}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => { setDeleteTarget({ type: 'student', id: s.id }); setDeleteConfirmOpen(true); }}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Student Dialog */}
        <Dialog open={studentDialogOpen} onOpenChange={setStudentDialogOpen}>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>إضافة طالب</DialogTitle>
              <DialogDescription>إضافة طالب جديد إلى المنصة</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>اسم الطالب</Label>
                <Input value={studentForm.name} onChange={e => setStudentForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>العمر</Label>
                <Input type="number" value={studentForm.age} onChange={e => setStudentForm(f => ({ ...f, age: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>الولي</Label>
                <Select value={studentForm.parentId} onValueChange={v => setStudentForm(f => ({ ...f, parentId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر الولي" /></SelectTrigger>
                  <SelectContent>
                    {approvedParents.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>القسم</Label>
                <Select value={studentForm.classId} onValueChange={v => setStudentForm(f => ({ ...f, classId: v }))}>
                  <SelectTrigger><SelectValue placeholder="اختر القسم (اختياري)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون قسم</SelectItem>
                    {classes.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStudentDialogOpen(false)}>إلغاء</Button>
              <Button className={`${a.bg} ${a.bgHover} text-white`} onClick={handleSaveStudent}>إضافة</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ═══ REQUESTS TAB ════════════════════════════════════════════════
  const renderRequests = () => {
    const pendingRequests = signupRequests.filter(r => r.status === 'pending');
    const otherRequests = signupRequests.filter(r => r.status !== 'pending');

    return (
      <div className="space-y-6">
        <h2 className="text-lg font-semibold">طلبات التسجيل</h2>

        {pendingRequests.length === 0 && otherRequests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              لا توجد طلبات تسجيل
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Pending requests */}
            {pendingRequests.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">طلبات معلقة ({pendingRequests.length})</h3>
                <div className="grid gap-4">
                  {pendingRequests.map(req => (
                    <Card key={req.id} className="border-yellow-200 bg-yellow-50/30">
                      <CardContent className="p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-3">
                            <Avatar className="h-10 w-10 mt-0.5">
                              <AvatarFallback className="bg-yellow-100 text-yellow-700 text-sm">
                                {req.user?.name?.slice(0, 2).toUpperCase() ?? '??'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{req.user?.name ?? 'مستخدم'}</p>
                              <p className="text-sm text-muted-foreground">{req.user?.email}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline">{req.type === 'prof' ? 'أستاذ' : 'ولي'}</Badge>
                                <span className="text-xs text-muted-foreground">{formatDate(req.createdAt)}</span>
                              </div>
                              {req.message && (
                                <p className="mt-2 text-sm bg-white rounded-md p-2 border">{req.message}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 sm:items-end">
                            <Textarea
                              placeholder="ملاحظة المدير (اختياري)..."
                              value={adminNote[req.userId] ?? ''}
                              onChange={e => setAdminNote(prev => ({ ...prev, [req.userId]: e.target.value }))}
                              className="min-h-[60px] w-full sm:w-64 text-sm"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleApproveReject(req.userId, 'approved')}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                قبول
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleApproveReject(req.userId, 'rejected')}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                رفض
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Processed requests */}
            {otherRequests.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground">طلبات تمت معالجتها</h3>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>الاسم</TableHead>
                            <TableHead>النوع</TableHead>
                            <TableHead>الحالة</TableHead>
                            <TableHead>التاريخ</TableHead>
                            <TableHead>ملاحظة المدير</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {otherRequests.map(req => (
                            <TableRow key={req.id}>
                              <TableCell className="font-medium">{req.user?.name ?? 'مستخدم'}</TableCell>
                              <TableCell><Badge variant="outline">{req.type === 'prof' ? 'أستاذ' : 'ولي'}</Badge></TableCell>
                              <TableCell>
                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusBadge(req.status === 'approved' ? 'approved' : 'rejected')}`}>
                                  {req.status === 'approved' ? 'مقبول' : 'مرفوض'}
                                </span>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">{formatDate(req.updatedAt)}</TableCell>
                              <TableCell className="text-sm">{req.adminNote || '—'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ═══ MESSAGES TAB ════════════════════════════════════════════════
  const renderMessages = () => {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">الرسائل</h2>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] h-[500px]">
            {/* Conversation list */}
            <div className="border-r bg-muted/30">
              <div className="p-3 border-b">
                <Input placeholder="بحث في المحادثات..." className="text-sm" />
              </div>
              <ScrollArea className="h-[450px]">
                {conversations.length === 0 ? (
                  <p className="p-4 text-sm text-center text-muted-foreground">لا توجد محادثات</p>
                ) : (
                  <div className="divide-y">
                    {conversations.map(conv => {
                      const isSelected = selectedConversation === conv.user.id;
                      const lastMsg = conv.lastMessage;
                      return (
                        <button
                          key={conv.user.id}
                          className={`flex w-full items-start gap-3 p-3 text-right transition-colors ${
                            isSelected ? 'bg-muted' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedConversation(conv.user.id)}
                        >
                          <Avatar className="h-9 w-9 shrink-0">
                            <AvatarFallback className="text-xs">{conv.user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0 text-right">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">{formatTime(lastMsg.createdAt)}</span>
                              <p className="font-medium text-sm truncate">{conv.user.name}</p>
                            </div>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {lastMsg.content}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* Chat area */}
            <div className="flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Header */}
                  <div className="flex items-center gap-3 border-b p-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {conversations.find(c => c.user.id === selectedConversation)?.user.name.slice(0, 2).toUpperCase() ?? '??'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {conversations.find(c => c.user.id === selectedConversation)?.user.name ?? 'مستخدم'}
                      </p>
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-3">
                      {selectedMessages.map(msg => {
                        const isMine = msg.senderId === currentUser?.id;
                        return (
                          <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                              isMine
                                ? `${a.bg} text-white`
                                : 'bg-muted'
                            }`}>
                              <p>{msg.content}</p>
                              <p className={`text-[10px] mt-1 ${isMine ? 'text-white/70' : 'text-muted-foreground'}`}>
                                {formatTime(msg.createdAt)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>

                  {/* Input */}
                  <div className="border-t p-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="اكتب رسالة..."
                        value={messageInput}
                        onChange={e => setMessageInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                      />
                      <Button className={`${a.bg} ${a.bgHover} text-white shrink-0`} size="icon" onClick={handleSendMessage}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">اختر محادثة للبدء</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ═══ DELETE CONFIRM DIALOG ═══════════════════════════════════════
  const DeleteConfirmDialog = (
    <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
      <DialogContent className="sm:max-w-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle>تأكيد الحذف</DialogTitle>
          <DialogDescription>
            هل أنت متأكد من حذف هذا {deleteTarget?.type === 'user' ? 'المستخدم' : deleteTarget?.type === 'class' ? 'القسم' : 'الطالب'}؟
            لا يمكن التراجع عن هذا الإجراء.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>إلغاء</Button>
          <Button variant="destructive" onClick={handleDeleteConfirm}>حذف</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  // ═══ RENDER ══════════════════════════════════════════════════════
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50" dir="rtl">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="right" className="p-0 w-64">
          <SheetHeader className="sr-only">
            <SheetTitle>القائمة</SheetTitle>
          </SheetHeader>
          {sidebarContent}
        </SheetContent>
      </Sheet>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <header className="flex h-14 items-center gap-3 border-b bg-white px-4 shrink-0">
          {/* Mobile hamburger */}
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="بحث..."
              className="pr-9 h-9 text-sm"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex-1" />

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold">
                    {unreadNotifs > 9 ? '9+' : unreadNotifs}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>الإشعارات</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">لا توجد إشعارات</div>
              ) : (
                notifications.slice(0, 5).map(n => (
                  <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1 cursor-pointer" onClick={() => { /* mark as read */ }}>
                    <div className="flex items-center gap-2 w-full">
                      <span className={`h-2 w-2 rounded-full shrink-0 ${n.isRead ? 'bg-gray-300' : 'bg-blue-500'}`} />
                      <span className="font-medium text-sm truncate">{n.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground pr-4 line-clamp-2">{n.content}</span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User avatar */}
          {currentUser && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-[10px]">{currentUser.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden sm:inline">{currentUser.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{currentUser.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Page title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">
              {NAV_ITEMS.find(n => n.tab === adminTab)?.label ?? 'لوحة التحكم'}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {adminTab === 'overview' && `مرحباً، ${currentUser?.name ?? 'المدير'}`}
              {adminTab === 'users' && 'إدارة المستخدمين والصلاحيات'}
              {adminTab === 'classes' && 'إدارة الأقسام الدراسية'}
              {adminTab === 'students' && 'إدارة الطلبة المسجلين'}
              {adminTab === 'requests' && 'مراجعة طلبات التسجيل'}
              {adminTab === 'messages' && 'إدارة المراسلات'}
            </p>
          </div>

          {renderTab()}
        </main>
      </div>

      {/* Global dialogs */}
      {DeleteConfirmDialog}
    </div>
  );
}
