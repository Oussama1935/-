'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import {
  studentsAPI,
  quranAPI,
  attendanceAPI,
  messagesAPI,
  notificationsAPI,
} from '@/lib/api';
import type {
  Student,
  QuranTracking,
  Attendance,
  Message,
  Notification as AppNotification,
  ParentTab,
} from '@/lib/types';
import { toast } from 'sonner';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

// Recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Lucide Icons
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  MessageSquare,
  Bell,
  LogOut,
  Menu,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Send,
  User,
  TrendingUp,
  Award,
  Star,
  Eye,
} from 'lucide-react';

// ─── Accent Colors ─────────────────────────────────────────────
const ACCENT = {
  hommes: {
    primary: 'emerald',
    bg: 'bg-emerald-600',
    bgLight: 'bg-emerald-50',
    bgHover: 'hover:bg-emerald-700',
    text: 'text-emerald-600',
    textDark: 'text-emerald-800',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800',
    chartMain: '#059669',
    chartLight: '#34d399',
  },
  femmes: {
    primary: 'violet',
    bg: 'bg-violet-600',
    bgLight: 'bg-violet-50',
    bgHover: 'hover:bg-violet-700',
    text: 'text-violet-600',
    textDark: 'text-violet-800',
    border: 'border-violet-200',
    ring: 'ring-violet-500',
    badge: 'bg-violet-100 text-violet-800',
    chartMain: '#7c3aed',
    chartLight: '#a78bfa',
  },
} as const;

// ─── Navigation Items ──────────────────────────────────────────
const NAV_ITEMS: { id: ParentTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="size-5" /> },
  { id: 'progress', label: 'متابعة الحفظ', icon: <BookOpen className="size-5" /> },
  { id: 'attendance', label: 'الحضور', icon: <CalendarDays className="size-5" /> },
  { id: 'messages', label: 'الرسائل', icon: <MessageSquare className="size-5" /> },
];

// ─── Helper: Status Badge ──────────────────────────────────────
function QuranStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'completed':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle2 className="size-3 ml-1" /> مكتمل
        </Badge>
      );
    case 'reviewed':
      return (
        <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
          <Award className="size-3 ml-1" /> مراجع
        </Badge>
      );
    case 'in_progress':
    default:
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <Clock className="size-3 ml-1" /> قيد الحفظ
        </Badge>
      );
  }
}

function AttendanceStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'present':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle2 className="size-3 ml-1" /> حاضر
        </Badge>
      );
    case 'absent':
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
          <XCircle className="size-3 ml-1" /> غائب
        </Badge>
      );
    case 'late':
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <Clock className="size-3 ml-1" /> متأخر
        </Badge>
      );
    case 'excused':
      return (
        <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
          <AlertCircle className="size-3 ml-1" /> معذور
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

// ─── Helper: Format Date ───────────────────────────────────────
function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatDateShort(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// ─── Main Component ────────────────────────────────────────────
export function ParentDashboard() {
  const currentUser = useAppStore((s) => s.currentUser);
  const genderSystem = useAppStore((s) => s.genderSystem);
  const parentTab = useAppStore((s) => s.parentTab);
  const setParentTab = useAppStore((s) => s.setParentTab);
  const logout = useAppStore((s) => s.logout);
  const setStudents = useAppStore((s) => s.setStudents);

  const accent = ACCENT[genderSystem];

  // ─── Local State ───────────────────────────────────────────
  const [myStudents, setMyStudents] = useState<Student[]>([]);
  const [quranData, setQuranData] = useState<Record<string, QuranTracking[]>>({});
  const [attendanceData, setAttendanceData] = useState<Record<string, Attendance[]>>({});
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [notificationsList, setNotificationsList] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedConversationId, setSelectedConversationId] = useState<string>('');
  const [messageText, setMessageText] = useState('');
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ─── Data Loading ─────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      // Load parent's children
      const studentsRes = await studentsAPI.list({ parentId: currentUser.id });
      const kids = studentsRes.data || [];
      setMyStudents(kids);
      setStudents(kids);

      if (kids.length > 0) {
        setSelectedStudentId(kids[0].id);
      }

      // Load quran tracking and attendance for each child
      const quranMap: Record<string, QuranTracking[]> = {};
      const attendanceMap: Record<string, Attendance[]> = {};

      await Promise.all(
        kids.map(async (kid) => {
          try {
            const [quranRes, attendRes] = await Promise.all([
              quranAPI.list({ studentId: kid.id }),
              attendanceAPI.list({ studentId: kid.id }),
            ]);
            quranMap[kid.id] = quranRes.data || [];
            attendanceMap[kid.id] = attendRes.data || [];
          } catch {
            quranMap[kid.id] = [];
            attendanceMap[kid.id] = [];
          }
        })
      );

      setQuranData(quranMap);
      setAttendanceData(attendanceMap);

      // Load messages
      try {
        const msgRes = await messagesAPI.list({ userId: currentUser.id });
        const msgs = msgRes.data || [];
        setMessagesList(msgs);
        if (msgs.length > 0) {
          const firstConvUserId =
            msgs[0].senderId === currentUser.id ? msgs[0].receiverId : msgs[0].senderId;
          setSelectedConversationId(firstConvUserId);
        }
      } catch {
        setMessagesList([]);
      }

      // Load notifications
      try {
        const notifRes = await notificationsAPI.list(currentUser.id);
        setNotificationsList(notifRes.data || []);
      } catch {
        setNotificationsList([]);
      }
    } catch (err) {
      console.error('Error loading parent data:', err);
      toast.error('حدث خطأ في تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, setStudents]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ─── Computed Values ──────────────────────────────────────
  const currentStudent = myStudents.find((s) => s.id === selectedStudentId);
  const currentQuran = quranData[selectedStudentId] || [];
  const currentAttendance = attendanceData[selectedStudentId] || [];
  const unreadNotifs = notificationsList.filter((n) => !n.isRead).length;

  // Quran stats
  const completedSurahs = currentQuran.filter((q) => q.status === 'completed' || q.status === 'reviewed').length;
  const totalAyatMemorized = currentQuran
    .filter((q) => q.status === 'completed' || q.status === 'reviewed')
    .reduce((sum, q) => sum + (q.ayatTo - q.ayatFrom + 1), 0);
  const inProgressSurah = currentQuran.find((q) => q.status === 'in_progress');

  // Attendance stats
  const attendanceStats = {
    present: currentAttendance.filter((a) => a.status === 'present').length,
    absent: currentAttendance.filter((a) => a.status === 'absent').length,
    late: currentAttendance.filter((a) => a.status === 'late').length,
    excused: currentAttendance.filter((a) => a.status === 'excused').length,
  };
  const totalAttendanceDays = currentAttendance.length;
  const attendanceRate =
    totalAttendanceDays > 0
      ? Math.round(((attendanceStats.present + attendanceStats.late) / totalAttendanceDays) * 100)
      : 0;

  // Quran progress percentage (against 114 surahs)
  const quranProgressPct = Math.round((completedSurahs / 114) * 100);

  // Conversations map
  const conversations = (() => {
    const convMap = new Map<string, { userId: string; userName: string; lastMessage: Message; unread: number }>();
    messagesList.forEach((msg) => {
      const otherId = msg.senderId === currentUser?.id ? msg.receiverId : msg.senderId;
      const otherName = msg.senderId === currentUser?.id ? (msg.receiver?.name || 'مستخدم') : (msg.sender?.name || 'مستخدم');
      const existing = convMap.get(otherId);
      if (!existing || new Date(msg.createdAt) > new Date(existing.lastMessage.createdAt)) {
        convMap.set(otherId, {
          userId: otherId,
          userName: otherName,
          lastMessage: msg,
          unread: existing?.unread || (msg.receiverId === currentUser?.id && !msg.isRead ? 1 : 0),
        });
      } else if (msg.receiverId === currentUser?.id && !msg.isRead) {
        existing.unread += 1;
      }
    });
    return Array.from(convMap.values()).sort(
      (a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  })();

  const currentConversationMessages = messagesList
    .filter(
      (m) =>
        (m.senderId === currentUser?.id && m.receiverId === selectedConversationId) ||
        (m.receiverId === currentUser?.id && m.senderId === selectedConversationId)
    )
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // ─── Send Message ────────────────────────────────────────
  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConversationId) return;
    try {
      const res = await messagesAPI.send({
        receiverId: selectedConversationId,
        content: messageText.trim(),
      });
      setMessagesList((prev) => [...prev, res.data]);
      setMessageText('');
    } catch {
      toast.error('فشل إرسال الرسالة');
    }
  };

  // ─── Mark Notification Read ──────────────────────────────
  const markNotifRead = async (id: string) => {
    try {
      await notificationsAPI.markRead(id);
      setNotificationsList((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // silently fail
    }
  };

  // ─── Attendance Calendar Data ────────────────────────────
  const attendanceCalendarData = (() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDow = firstDay.getDay(); // 0=Sun

    const days: { day: number; status: string | null; date: string }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const record = currentAttendance.find((a) => a.date.startsWith(dateStr));
      days.push({ day: d, status: record?.status || null, date: dateStr });
    }
    return { days, startDow, daysInMonth };
  })();

  // ─── Chart Data: Quran Progress Over Time ────────────────
  const quranTimelineData = (() => {
    const sorted = [...currentQuran].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    let cumulative = 0;
    return sorted.map((q) => {
      if (q.status === 'completed' || q.status === 'reviewed') {
        cumulative += q.ayatTo - q.ayatFrom + 1;
      }
      return {
        date: formatDateShort(q.date),
        ayat: cumulative,
        surah: q.sourate,
      };
    });
  })();

  const quranChartConfig: ChartConfig = {
    ayat: { label: 'الآيات المحفوظة', color: accent.chartMain },
  };

  // ─── Chart Data: Attendance Pie ───────────────────────────
  const attendancePieData = [
    { name: 'حاضر', value: attendanceStats.present, color: '#22c55e' },
    { name: 'غائب', value: attendanceStats.absent, color: '#ef4444' },
    { name: 'متأخر', value: attendanceStats.late, color: '#eab308' },
    { name: 'معذور', value: attendanceStats.excused, color: '#9ca3af' },
  ].filter((d) => d.value > 0);

  const attendanceChartConfig: ChartConfig = {
    present: { label: 'حاضر', color: '#22c55e' },
    absent: { label: 'غائب', color: '#ef4444' },
    late: { label: 'متأخر', color: '#eab308' },
    excused: { label: 'معذور', color: '#9ca3af' },
  };

  // ─── Attendance Bar Chart Data (last 14 days) ────────────
  const attendanceBarData = (() => {
    const sorted = [...currentAttendance]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 14)
      .reverse();
    return sorted.map((a) => ({
      date: formatDateShort(a.date),
      status: a.status === 'present' ? 1 : a.status === 'late' ? 0.5 : 0,
    }));
  })();

  const attendanceBarConfig: ChartConfig = {
    status: { label: 'الحضور', color: accent.chartMain },
  };

  // ─── Sidebar Content ─────────────────────────────────────
  const renderSidebar = () => (
    <div className="flex flex-col h-full" dir="rtl">
      {/* Logo / Brand */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${accent.bg} flex items-center justify-center text-white font-bold text-lg`}>
            ق
          </div>
          <div>
            <h2 className="font-bold text-lg">دار القرآن</h2>
            <p className="text-xs text-muted-foreground">لوحة ولي الأمر</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setParentTab(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              parentTab === item.id
                ? `${accent.bg} text-white shadow-md`
                : `text-muted-foreground hover:${accent.bgLight} hover:${accent.textDark}`
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <Separator />

      {/* User Info & Logout */}
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3 px-2">
          <Avatar className="size-9">
            <AvatarFallback className={`${accent.bgLight} ${accent.text}`}>
              {currentUser?.name?.charAt(0) || 'و'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser?.name}</p>
            <p className="text-xs text-muted-foreground truncate">ولي أمر</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={logout}
        >
          <LogOut className="size-4" />
          تسجيل الخروج
        </Button>
      </div>
    </div>
  );

  // ─── Overview Tab ─────────────────────────────────────────
  const renderOverview = () => (
    <div className="space-y-6" dir="rtl">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">
          مرحباً ولي أمر <span className={accent.text}>{currentUser?.name}</span> 👋
        </h1>
        <p className="text-muted-foreground mt-1">مرحباً بك في لوحة المتابعة</p>
      </div>

      {/* Children Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myStudents.map((student) => {
          const sQuran = quranData[student.id] || [];
          const sAttend = attendanceData[student.id] || [];
          const sCompleted = sQuran.filter((q) => q.status === 'completed' || q.status === 'reviewed').length;
          const sPresent = sAttend.filter((a) => a.status === 'present').length;
          const sTotal = sAttend.length;
          const sRate = sTotal > 0 ? Math.round((sPresent / sTotal) * 100) : 0;
          const sProgressPct = Math.round((sCompleted / 114) * 100);

          return (
            <Card key={student.id} className="overflow-hidden">
              <div className={`h-2 ${accent.bg}`} />
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-12">
                      <AvatarFallback className={`${accent.bgLight} ${accent.text} text-lg font-bold`}>
                        {student.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-lg">{student.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        العمر: {student.age} سنة
                      </p>
                    </div>
                  </div>
                  <Badge className={accent.badge}>
                    {student.class?.name || 'غير محدد'}
                  </Badge>
                </div>

                {student.class?.professor && (
                  <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                    <User className="size-4" />
                    <span>الأستاذ: {student.class.professor.name}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-3 rounded-xl ${accent.bgLight}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <CalendarDays className={`size-4 ${accent.text}`} />
                      <span className="text-xs text-muted-foreground">نسبة الحضور</span>
                    </div>
                    <p className={`text-xl font-bold ${accent.text}`}>{sRate}%</p>
                  </div>
                  <div className={`p-3 rounded-xl ${accent.bgLight}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <BookOpen className={`size-4 ${accent.text}`} />
                      <span className="text-xs text-muted-foreground">تقدم الحفظ</span>
                    </div>
                    <p className={`text-xl font-bold ${accent.text}`}>{sProgressPct}%</p>
                  </div>
                </div>

                <div className="mt-4">
                  <Button
                    variant="outline"
                    className={`w-full ${accent.border} ${accent.text} hover:${accent.bgLight}`}
                    onClick={() => {
                      setSelectedStudentId(student.id);
                      setParentTab('progress');
                    }}
                  >
                    <Eye className="size-4 ml-2" />
                    عرض تفاصيل الحفظ
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {myStudents.length === 0 && !isLoading && (
        <Card>
          <CardContent className="py-12 text-center">
            <User className="size-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium text-lg mb-1">لا يوجد أبناء مسجلين</h3>
            <p className="text-muted-foreground text-sm">
              لم يتم ربط أي طلاب بحسابك بعد. يرجى التواصل مع الإدارة.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recent Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="size-5" />
            آخر الإشعارات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notificationsList.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">لا توجد إشعارات</p>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {notificationsList.slice(0, 5).map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-3 p-3 rounded-lg transition-colors cursor-pointer ${
                    notif.isRead ? 'bg-background' : `${accent.bgLight}`
                  }`}
                  onClick={() => {
                    if (!notif.isRead) markNotifRead(notif.id);
                  }}
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      notif.isRead ? 'bg-muted' : accent.bg
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${notif.isRead ? 'text-muted-foreground' : 'font-medium'}`}>
                      {notif.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{notif.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(notif.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // ─── Quran Progress Tab ──────────────────────────────────
  const renderQuranProgress = () => (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className={`size-6 ${accent.text}`} />
            متابعة الحفظ
          </h2>
          <p className="text-muted-foreground mt-1">متابعة تقدم حفظ القرآن الكريم</p>
        </div>
        {myStudents.length > 1 && (
          <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="اختر الطالب" />
            </SelectTrigger>
            <SelectContent>
              {myStudents.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {currentStudent && (
        <>
          {/* Progress Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className={`w-12 h-12 rounded-full ${accent.bgLight} flex items-center justify-center mx-auto mb-2`}>
                  <BookOpen className={`size-6 ${accent.text}`} />
                </div>
                <p className="text-2xl font-bold">{completedSurahs}</p>
                <p className="text-xs text-muted-foreground">سور مكتملة</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <div className={`w-12 h-12 rounded-full ${accent.bgLight} flex items-center justify-center mx-auto mb-2`}>
                  <Star className={`size-6 ${accent.text}`} />
                </div>
                <p className="text-2xl font-bold">{totalAyatMemorized}</p>
                <p className="text-xs text-muted-foreground">آية محفوظة</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <div className={`w-12 h-12 rounded-full ${accent.bgLight} flex items-center justify-center mx-auto mb-2`}>
                  <TrendingUp className={`size-6 ${accent.text}`} />
                </div>
                <p className="text-2xl font-bold">{quranProgressPct}%</p>
                <p className="text-xs text-muted-foreground">نسبة الإنجاز</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <div className={`w-12 h-12 rounded-full ${accent.bgLight} flex items-center justify-center mx-auto mb-2`}>
                  <Clock className={`size-6 ${accent.text}`} />
                </div>
                <p className="text-sm font-bold truncate">
                  {inProgressSurah ? inProgressSurah.sourate : 'لا يوجد'}
                </p>
                <p className="text-xs text-muted-foreground">قيد الحفظ حالياً</p>
              </CardContent>
            </Card>
          </div>

          {/* Progress Bar */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">تقدم الحفظ الكلي</CardTitle>
              <CardDescription>نسبة السور المكتملة من القرآن الكريم</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{completedSurahs} / 114 سورة</span>
                  <span className={accent.text}>{quranProgressPct}%</span>
                </div>
                <Progress value={quranProgressPct} className={`h-3`} />
              </div>
            </CardContent>
          </Card>

          {/* Progress Chart */}
          {quranTimelineData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">تطور الحفظ عبر الزمن</CardTitle>
                <CardDescription>عدد الآيات المحفوظة تراكبياً</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={quranChartConfig} className="h-64 w-full">
                  <LineChart data={quranTimelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="ayat"
                      stroke={accent.chartMain}
                      strokeWidth={2}
                      dot={{ fill: accent.chartMain, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          )}

          {/* Quran Tracking List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">سجل متابعة الحفظ</CardTitle>
              <CardDescription>جميع إدخالات متابعة الحفظ للطالب</CardDescription>
            </CardHeader>
            <CardContent>
              {currentQuran.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="size-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">لا توجد بيانات حفظ بعد</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {[...currentQuran]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-3 rounded-xl border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                              entry.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : entry.status === 'reviewed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {entry.sourateNum}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{entry.sourate}</p>
                            <p className="text-xs text-muted-foreground">
                              الآيات {entry.ayatFrom} - {entry.ayatTo} من {entry.totalAyat}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <QuranStatusBadge status={entry.status} />
                          <span className="text-xs text-muted-foreground">
                            {formatDate(entry.date)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!currentStudent && !isLoading && (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="size-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium text-lg mb-1">اختر طالباً</h3>
            <p className="text-muted-foreground text-sm">يرجى اختيار طالب لعرض بيانات الحفظ</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // ─── Attendance Tab ──────────────────────────────────────
  const renderAttendance = () => {
    const dayNames = ['أحد', 'اثن', 'ثلث', 'أربع', 'خمي', 'جمع', 'سبت'];
    const { days, startDow } = attendanceCalendarData;

    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <CalendarDays className={`size-6 ${accent.text}`} />
              سجل الحضور
            </h2>
            <p className="text-muted-foreground mt-1">متابعة حضور وانضباط الطالب</p>
          </div>
          {myStudents.length > 1 && (
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="اختر الطالب" />
              </SelectTrigger>
              <SelectContent>
                {myStudents.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {currentStudent && (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-2xl font-bold text-green-600">{attendanceStats.present}</p>
                  <p className="text-xs text-muted-foreground">حاضر</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-2xl font-bold text-red-600">{attendanceStats.absent}</p>
                  <p className="text-xs text-muted-foreground">غائب</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-2xl font-bold text-yellow-600">{attendanceStats.late}</p>
                  <p className="text-xs text-muted-foreground">متأخر</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-2xl font-bold text-gray-500">{attendanceStats.excused}</p>
                  <p className="text-xs text-muted-foreground">معذور</p>
                </CardContent>
              </Card>
              <Card className="col-span-2 md:col-span-1">
                <CardContent className="pt-6 text-center">
                  <p className={`text-2xl font-bold ${accent.text}`}>{attendanceRate}%</p>
                  <p className="text-xs text-muted-foreground">نسبة الحضور</p>
                </CardContent>
              </Card>
            </div>

            {/* Calendar Grid */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">تقويم الحضور الشهري</CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Day Names Header */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map((d) => (
                    <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">
                      {d}
                    </div>
                  ))}
                </div>
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty cells for offset */}
                  {Array.from({ length: startDow }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square" />
                  ))}
                  {/* Day cells */}
                  {days.map(({ day, status }) => (
                    <div
                      key={day}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        status === 'present'
                          ? 'bg-green-100 text-green-800'
                          : status === 'absent'
                          ? 'bg-red-100 text-red-800'
                          : status === 'late'
                          ? 'bg-yellow-100 text-yellow-800'
                          : status === 'excused'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-muted/30 text-muted-foreground'
                      }`}
                      title={
                        status
                          ? status === 'present'
                            ? 'حاضر'
                            : status === 'absent'
                            ? 'غائب'
                            : status === 'late'
                            ? 'متأخر'
                            : 'معذور'
                          : 'لا يوجد بيانات'
                      }
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-green-100 border border-green-200" />
                    <span>حاضر</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-red-100 border border-red-200" />
                    <span>غائب</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-200" />
                    <span>متأخر</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-gray-100 border border-gray-200" />
                    <span>معذور</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-4 h-4 rounded bg-muted/30 border" />
                    <span>لا بيانات</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Attendance Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pie Chart */}
              {attendancePieData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">توزيع الحضور</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={attendanceChartConfig} className="h-48 w-full">
                      <PieChart>
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Pie
                          data={attendancePieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={70}
                          paddingAngle={4}
                          dataKey="value"
                          nameKey="name"
                        >
                          {attendancePieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              )}

              {/* Bar Chart */}
              {attendanceBarData.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">الحضور الأخير</CardTitle>
                    <CardDescription>آخر 14 يوم</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={attendanceBarConfig} className="h-48 w-full">
                      <BarChart data={attendanceBarData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={10} />
                        <YAxis fontSize={10} domain={[0, 1]} ticks={[0, 0.5, 1]} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="status" fill={accent.chartMain} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recent Attendance Records */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">سجل الحضور الأخير</CardTitle>
              </CardHeader>
              <CardContent>
                {currentAttendance.length === 0 ? (
                  <div className="text-center py-8">
                    <CalendarDays className="size-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">لا توجد بيانات حضور بعد</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {[...currentAttendance]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 14)
                      .map((record) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                        >
                          <span className="text-sm font-medium">{formatDate(record.date)}</span>
                          <AttendanceStatusBadge status={record.status} />
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    );
  };

  // ─── Messages Tab ────────────────────────────────────────
  const renderMessages = () => (
    <div className="space-y-4 h-full" dir="rtl">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <MessageSquare className={`size-6 ${accent.text}`} />
          الرسائل
        </h2>
        <p className="text-muted-foreground mt-1">التواصل مع الأساتذة والإدارة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-280px)] min-h-[400px]">
        {/* Conversations List */}
        <Card className="md:col-span-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">المحادثات</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              {conversations.length === 0 ? (
                <div className="p-4 text-center">
                  <MessageSquare className="size-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">لا توجد محادثات</p>
                </div>
              ) : (
                <div className="space-y-1 px-2">
                  {conversations.map((conv) => (
                    <button
                      key={conv.userId}
                      onClick={() => setSelectedConversationId(conv.userId)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-right ${
                        selectedConversationId === conv.userId
                          ? `${accent.bgLight} ${accent.textDark}`
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <Avatar className="size-10 shrink-0">
                        <AvatarFallback className={`${accent.bgLight} ${accent.text}`}>
                          {conv.userName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium truncate">{conv.userName}</p>
                          {conv.unread > 0 && (
                            <Badge className={`${accent.bg} text-white text-xs px-1.5 py-0`}>
                              {conv.unread}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {conv.lastMessage.content}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Message View */}
        <Card className="md:col-span-2 flex flex-col">
          {selectedConversationId ? (
            <>
              {/* Conversation Header */}
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="size-9">
                    <AvatarFallback className={`${accent.bgLight} ${accent.text}`}>
                      {conversations.find((c) => c.userId === selectedConversationId)?.userName.charAt(0) || 'م'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-sm">
                      {conversations.find((c) => c.userId === selectedConversationId)?.userName || 'مستخدم'}
                    </CardTitle>
                    <CardDescription className="text-xs">محادثة</CardDescription>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-3">
                    {currentConversationMessages.map((msg) => {
                      const isMine = msg.senderId === currentUser?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMine ? 'justify-start' : 'justify-end'}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                              isMine
                                ? `${accent.bg} text-white rounded-bl-md`
                                : 'bg-muted rounded-br-md'
                            }`}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isMine ? 'text-white/70' : 'text-muted-foreground'
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleTimeString('ar-SA', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {currentConversationMessages.length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground text-sm">لا توجد رسائل بعد</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="p-3 border-t">
                <div className="flex gap-2">
                  <Textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="اكتب رسالة..."
                    className="min-h-10 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    className={`${accent.bg} ${accent.bgHover} text-white shrink-0`}
                    size="icon"
                  >
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="size-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">اختر محادثة لعرض الرسائل</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );

  // ─── Tab Content ─────────────────────────────────────────
  const renderTabContent = () => {
    switch (parentTab) {
      case 'overview':
        return renderOverview();
      case 'progress':
        return renderQuranProgress();
      case 'attendance':
        return renderAttendance();
      case 'messages':
        return renderMessages();
      default:
        return renderOverview();
    }
  };

  // ─── Loading State ───────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className={`w-16 h-16 rounded-2xl ${accent.bg} flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 animate-pulse`}>
            ق
          </div>
          <p className="text-muted-foreground">جارٍ تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  // ─── Main Layout ─────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:flex lg:w-64 lg:flex-col border-l bg-card z-30">
        {renderSidebar()}
      </aside>

      {/* Mobile Sidebar Sheet */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="right" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>القائمة</SheetTitle>
          </SheetHeader>
          {renderSidebar()}
        </SheetContent>
      </Sheet>

      {/* Main Area */}
      <div className="lg:mr-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-card/80 backdrop-blur-md border-b">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="size-5" />
              </Button>

              {/* Current Tab Title */}
              <div className="hidden sm:block">
                <h1 className="font-semibold text-lg">
                  {NAV_ITEMS.find((n) => n.id === parentTab)?.label || 'نظرة عامة'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Notifications Bell */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNotifPopover(!showNotifPopover)}
                  className="relative"
                >
                  <Bell className="size-5" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadNotifs > 9 ? '9+' : unreadNotifs}
                    </span>
                  )}
                </Button>

                {/* Notifications Dropdown */}
                {showNotifPopover && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-card border rounded-xl shadow-lg z-50">
                    <div className="p-3 border-b">
                      <h3 className="font-semibold text-sm">الإشعارات</h3>
                    </div>
                    <ScrollArea className="max-h-64">
                      {notificationsList.length === 0 ? (
                        <div className="p-4 text-center text-sm text-muted-foreground">
                          لا توجد إشعارات
                        </div>
                      ) : (
                        <div className="p-2 space-y-1">
                          {notificationsList.slice(0, 10).map((notif) => (
                            <button
                              key={notif.id}
                              className={`w-full text-right p-2.5 rounded-lg transition-colors ${
                                notif.isRead ? 'hover:bg-muted/50' : `${accent.bgLight}`
                              }`}
                              onClick={() => {
                                if (!notif.isRead) markNotifRead(notif.id);
                              }}
                            >
                              <p className={`text-xs ${notif.isRead ? 'text-muted-foreground' : 'font-medium'}`}>
                                {notif.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">{notif.content}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatDate(notif.createdAt)}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              <Avatar className="size-8">
                <AvatarFallback className={`${accent.bgLight} ${accent.text} text-xs`}>
                  {currentUser?.name?.charAt(0) || 'و'}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Tab Content */}
        <main className="p-4 md:p-6 lg:p-8">{renderTabContent()}</main>
      </div>

      {/* Click outside to close notifications */}
      {showNotifPopover && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowNotifPopover(false)}
        />
      )}
    </div>
  );
}
