'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { QURAN_SURAHS, classesAPI, studentsAPI, quranAPI, attendanceAPI, messagesAPI } from '@/lib/api';
import type { Class, Student, QuranTracking, Attendance, Message, QuranStatus, AttendanceStatus } from '@/lib/types';
import { toast } from 'sonner';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';

// Icons
import {
  BarChart3,
  Users,
  BookOpen,
  CalendarDays,
  MessageSquare,
  Bell,
  Menu,
  LogOut,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Send,
  User,
  Edit2,
  Trash2,
  Eye,
  TrendingUp,
  UserCheck,
  BookMarked,
  Moon,
} from 'lucide-react';

// Charts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// ===== HELPERS =====
const STATUS_LABELS: Record<QuranStatus, string> = {
  in_progress: 'قيد التعلم',
  completed: 'مكتمل',
  reviewed: 'مراجعة',
};

const STATUS_COLORS: Record<QuranStatus, string> = {
  in_progress: 'bg-amber-100 text-amber-800 border-amber-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  reviewed: 'bg-sky-100 text-sky-800 border-sky-200',
};

const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  present: 'حاضر',
  absent: 'غائب',
  late: 'متأخر',
  excused: 'معذور',
};

const ATTENDANCE_COLORS: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  absent: 'bg-red-100 text-red-800 border-red-200',
  late: 'bg-amber-100 text-amber-800 border-amber-200',
  excused: 'bg-sky-100 text-sky-800 border-sky-200',
};

const ATTENDANCE_ICONS: Record<AttendanceStatus, React.ReactNode> = {
  present: <CheckCircle2 className="size-4 text-emerald-600" />,
  absent: <XCircle className="size-4 text-red-600" />,
  late: <Clock className="size-4 text-amber-600" />,
  excused: <AlertCircle className="size-4 text-sky-600" />,
};

type TabId = 'overview' | 'students' | 'quran' | 'attendance' | 'messages';

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'نظرة عامة', icon: <BarChart3 className="size-5" /> },
  { id: 'students', label: 'الطلبة', icon: <Users className="size-5" /> },
  { id: 'quran', label: 'متابعة الحفظ', icon: <BookOpen className="size-5" /> },
  { id: 'attendance', label: 'الحضور', icon: <CalendarDays className="size-5" /> },
  { id: 'messages', label: 'الرسائل', icon: <MessageSquare className="size-5" /> },
];

// ===== MAIN COMPONENT =====
export function ProfDashboard() {
  const genderSystem = useAppStore((s) => s.genderSystem);
  const currentUser = useAppStore((s) => s.currentUser);
  const profTab = useAppStore((s) => s.profTab);
  const setProfTab = useAppStore((s) => s.setProfTab);
  const logout = useAppStore((s) => s.logout);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);

  // Accent colors
  const accent = genderSystem === 'hommes' ? 'emerald' : 'violet';
  const accentBg = genderSystem === 'hommes' ? 'bg-emerald-600' : 'bg-violet-600';
  const accentBgLight = genderSystem === 'hommes' ? 'bg-emerald-50' : 'bg-violet-50';
  const accentText = genderSystem === 'hommes' ? 'text-emerald-600' : 'text-violet-600';
  const accentBorder = genderSystem === 'hommes' ? 'border-emerald-200' : 'border-violet-200';
  const accentHover = genderSystem === 'hommes' ? 'hover:bg-emerald-50' : 'hover:bg-violet-50';
  const accentRing = genderSystem === 'hommes' ? 'ring-emerald-500' : 'ring-violet-500';
  const accentBtnBg = genderSystem === 'hommes' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-violet-600 hover:bg-violet-700';
  const accentSelectedBg = genderSystem === 'hommes' ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700';

  // Data state
  const [myClasses, setMyClasses] = useState<Class[]>([]);
  const [myStudents, setMyStudents] = useState<Student[]>([]);
  const [quranEntries, setQuranEntries] = useState<QuranTracking[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  // Quran tab state
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [quranDialogOpen, setQuranDialogOpen] = useState(false);
  const [editingQuranEntry, setEditingQuranEntry] = useState<QuranTracking | null>(null);
  const [quranForm, setQuranForm] = useState({
    sourateNum: 1,
    ayatFrom: 1,
    ayatTo: 1,
    totalAyat: 7,
    status: 'in_progress' as QuranStatus,
    notes: '',
  });

  // Attendance tab state
  const [attendanceDate, setAttendanceDate] = useState<Date>(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [attendanceForm, setAttendanceForm] = useState<Record<string, AttendanceStatus>>({});
  const [attendanceNotes, setAttendanceNotes] = useState<Record<string, string>>({});
  const [viewPastDate, setViewPastDate] = useState<Date | undefined>(undefined);

  // Student detail state
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<Student | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState<string>('all');

  // Messages state
  const [selectedConversation, setSelectedConversation] = useState<string>('');
  const [messageInput, setMessageInput] = useState('');

  // Data loading
  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [classesRes, studentsRes] = await Promise.all([
        classesAPI.list({ genderSystem }),
        studentsAPI.list({ genderSystem }),
      ]);

      const allClasses = classesRes.data || [];
      const profClasses = allClasses.filter((c: Class) => c.profId === currentUser.id);
      setMyClasses(profClasses);

      const allStudents = studentsRes.data || [];
      const profStudentIds = new Set<string>();
      profClasses.forEach((cls: Class) => {
        if (cls.students) {
          cls.students.forEach((s: Student) => profStudentIds.add(s.id));
        }
      });
      const profStudents = allStudents.filter(
        (s: Student) => profStudentIds.has(s.id) || profClasses.some((c: Class) => c.id === s.classId)
      );
      setMyStudents(profStudents);

      // Load messages
      const msgRes = await messagesAPI.list({ userId: currentUser.id });
      setMessagesList(msgRes.data || []);

      // Load attendance for prof's classes
      if (profClasses.length > 0) {
        const attRes = await attendanceAPI.list({ classId: profClasses[0].id });
        setAttendanceRecords(attRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
      toast.error('فشل في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, [currentUser, genderSystem]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Load quran entries when student selected
  useEffect(() => {
    if (selectedStudentId) {
      quranAPI.list({ studentId: selectedStudentId }).then((res) => {
        setQuranEntries(res.data || []);
      }).catch(() => {
        toast.error('فشل في تحميل بيانات الحفظ');
      });
    } else {
      setQuranEntries([]);
    }
  }, [selectedStudentId]);

  // Load attendance when class/date changes
  useEffect(() => {
    if (selectedClassId) {
      const dateStr = attendanceDate.toISOString().split('T')[0];
      attendanceAPI.list({ classId: selectedClassId, date: dateStr }).then((res) => {
        setAttendanceRecords(res.data || []);
        // Initialize form with existing records
        const form: Record<string, AttendanceStatus> = {};
        const notes: Record<string, string> = {};
        const classStudents = myStudents.filter((s) => s.classId === selectedClassId);
        classStudents.forEach((s) => {
          const existing = (res.data || []).find((a: Attendance) => a.studentId === s.id);
          form[s.id] = existing?.status || 'present';
          notes[s.id] = existing?.notes || '';
        });
        setAttendanceForm(form);
        setAttendanceNotes(notes);
      }).catch(() => {
        toast.error('فشل في تحميل بيانات الحضور');
      });
    }
  }, [selectedClassId, attendanceDate, myStudents]);

  // Derived data
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendance = attendanceRecords.filter((a) => a.date?.startsWith(todayStr));
  const todayPresentRate = todayAttendance.length > 0
    ? Math.round((todayAttendance.filter((a) => a.status === 'present').length / todayAttendance.length) * 100)
    : 0;

  // Get parent users for messaging
  const parentIds = [...new Set(myStudents.map((s) => s.parentId).filter(Boolean))];
  const conversations = messagesList.reduce((acc, msg) => {
    const otherId = msg.senderId === currentUser?.id ? msg.receiverId : msg.senderId;
    if (!acc[otherId]) acc[otherId] = [];
    acc[otherId].push(msg);
    return acc;
  }, {} as Record<string, Message[]>);

  // Filtered students
  const filteredStudents = myStudents.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesClass = studentClassFilter === 'all' || s.classId === studentClassFilter;
    return matchesSearch && matchesClass;
  });

  // Quran progress calculation
  const totalAyatMemorized = quranEntries
    .filter((e) => e.status === 'completed' || e.status === 'reviewed')
    .reduce((sum, e) => sum + (e.ayatTo - e.ayatFrom + 1), 0);

  const currentSurah = quranEntries
    .filter((e) => e.status === 'in_progress')
    .sort((a, b) => b.sourateNum - a.sourateNum)[0];

  // Quran form handler
  const handleSurahSelect = (numStr: string) => {
    const num = parseInt(numStr);
    const surah = QURAN_SURAHS.find((s) => s.num === num);
    if (surah) {
      setQuranForm((prev) => ({
        ...prev,
        sourateNum: surah.num,
        totalAyat: surah.ayat,
        ayatTo: surah.ayat,
      }));
    }
  };

  const handleSaveQuranEntry = async () => {
    if (!selectedStudentId) return;
    const surah = QURAN_SURAHS.find((s) => s.num === quranForm.sourateNum);
    if (!surah) return;

    try {
      if (editingQuranEntry) {
        await quranAPI.update(editingQuranEntry.id, {
          sourate: surah.nameAr,
          sourateNum: quranForm.sourateNum,
          ayatFrom: quranForm.ayatFrom,
          ayatTo: quranForm.ayatTo,
          totalAyat: quranForm.totalAyat,
          status: quranForm.status,
          notes: quranForm.notes,
        });
        toast.success('تم تحديث السجل بنجاح');
      } else {
        await quranAPI.create({
          studentId: selectedStudentId,
          sourate: surah.nameAr,
          sourateNum: quranForm.sourateNum,
          ayatFrom: quranForm.ayatFrom,
          ayatTo: quranForm.ayatTo,
          totalAyat: quranForm.totalAyat,
          status: quranForm.status,
          notes: quranForm.notes,
        });
        toast.success('تم إضافة سجل الحفظ بنجاح');
      }

      // Reload quran entries
      const res = await quranAPI.list({ studentId: selectedStudentId });
      setQuranEntries(res.data || []);

      setQuranDialogOpen(false);
      setEditingQuranEntry(null);
      setQuranForm({
        sourateNum: 1,
        ayatFrom: 1,
        ayatTo: 7,
        totalAyat: 7,
        status: 'in_progress',
        notes: '',
      });
    } catch {
      toast.error('فشل في حفظ سجل الحفظ');
    }
  };

  const handleDeleteQuranEntry = async (id: string) => {
    try {
      await quranAPI.delete(id);
      toast.success('تم حذف السجل بنجاح');
      if (selectedStudentId) {
        const res = await quranAPI.list({ studentId: selectedStudentId });
        setQuranEntries(res.data || []);
      }
    } catch {
      toast.error('فشل في حذف السجل');
    }
  };

  const handleEditQuranEntry = (entry: QuranTracking) => {
    setEditingQuranEntry(entry);
    setQuranForm({
      sourateNum: entry.sourateNum,
      ayatFrom: entry.ayatFrom,
      ayatTo: entry.ayatTo,
      totalAyat: entry.totalAyat,
      status: entry.status,
      notes: entry.notes || '',
    });
    setQuranDialogOpen(true);
  };

  const handleSaveAttendance = async () => {
    if (!selectedClassId) {
      toast.error('يرجى اختيار القسم');
      return;
    }
    try {
      const dateStr = attendanceDate.toISOString().split('T')[0];
      const classStudents = myStudents.filter((s) => s.classId === selectedClassId);

      await Promise.all(
        classStudents.map((student) =>
          attendanceAPI.create({
            studentId: student.id,
            date: dateStr,
            status: attendanceForm[student.id] || 'present',
            notes: attendanceNotes[student.id] || '',
          })
        )
      );

      toast.success('تم حفظ الحضور بنجاح');
      // Reload
      const attRes = await attendanceAPI.list({ classId: selectedClassId, date: dateStr });
      setAttendanceRecords(attRes.data || []);
    } catch {
      toast.error('فشل في حفظ الحضور');
    }
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || !messageInput.trim()) return;
    try {
      await messagesAPI.send({
        receiverId: selectedConversation,
        content: messageInput.trim(),
      });
      setMessageInput('');
      // Reload messages
      if (currentUser) {
        const msgRes = await messagesAPI.list({ userId: currentUser.id });
        setMessagesList(msgRes.data || []);
      }
      toast.success('تم إرسال الرسالة');
    } catch {
      toast.error('فشل في إرسال الرسالة');
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentView('landing');
  };

  // ===== SIDEBAR =====
  const renderSidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className={`size-10 rounded-xl ${accentBg} flex items-center justify-center`}>
            <BookMarked className="size-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">دار القرآن</h2>
            <p className={`text-xs ${accentText}`}>لوحة الأستاذ</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setProfTab(item.id as typeof profTab);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              profTab === item.id
                ? `${accentSelectedBg} ${accentBorder} border`
                : `text-muted-foreground ${accentHover} hover:text-foreground`
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User info */}
      <div className="p-3 border-t">
        <div className="flex items-center gap-3 px-3 py-2">
          <Avatar className="size-9">
            <AvatarFallback className={`${accentBgLight} ${accentText} text-sm font-semibold`}>
              {currentUser?.name?.charAt(0) || 'أ'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser?.name}</p>
            <p className="text-xs text-muted-foreground">أستاذ</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="size-8 text-muted-foreground hover:text-red-500">
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  // ===== RENDER TABS =====
  const renderOverview = () => {
    const statCards = [
      {
        title: 'طلبتي',
        value: myStudents.length,
        icon: <Users className="size-5" />,
        color: accentText,
        bg: accentBgLight,
      },
      {
        title: 'أقسامي',
        value: myClasses.length,
        icon: <BookOpen className="size-5" />,
        color: 'text-sky-600',
        bg: 'bg-sky-50',
      },
      {
        title: 'نسبة الحضور اليوم',
        value: `${todayPresentRate}%`,
        icon: <UserCheck className="size-5" />,
        color: 'text-amber-600',
        bg: 'bg-amber-50',
      },
    ];

    return (
      <div className="space-y-6">
        {/* Welcome */}
        <div className={`${accentBgLight} rounded-xl p-6 border ${accentBorder}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">مرحباً أستاذ {currentUser?.name}</h2>
              <p className="text-muted-foreground mt-1">مرحباً بك في لوحة التحكم الخاصة بك</p>
            </div>
            <Moon className={`size-12 ${accentText} opacity-30`} />
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statCards.map((card) => (
            <Card key={card.title} className="border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="text-3xl font-bold mt-1">{card.value}</p>
                  </div>
                  <div className={`size-12 rounded-xl ${card.bg} flex items-center justify-center ${card.color}`}>
                    {card.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              onClick={() => setProfTab('attendance')}
              className={`h-auto py-4 ${accentBtnBg} text-white`}
            >
              <CalendarDays className="size-5 ml-2" />
              تسجيل الحضور
            </Button>
            <Button
              onClick={() => setProfTab('quran')}
              variant="outline"
              className={`h-auto py-4 ${accentBorder} ${accentText} hover:${accentBgLight}`}
            >
              <BookOpen className="size-5 ml-2" />
              إضافة تقدم الحفظ
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">النشاط الأخير</CardTitle>
          </CardHeader>
          <CardContent>
            {myStudents.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">لا يوجد نشاط بعد</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {myStudents.slice(0, 5).map((student) => (
                  <div key={student.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Avatar className="size-9">
                      <AvatarFallback className={`${accentBgLight} ${accentText} text-sm`}>
                        {student.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{student.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {student.class?.name || 'غير مسجل في قسم'}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {student.age} سنوات
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  // ===== STUDENTS TAB =====
  const renderStudents = () => {
    const selectedStudent = myStudents.find((s) => s.id === selectedStudentDetail?.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <h2 className="text-xl font-bold">طلبتي</h2>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن طالب..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="pr-9 w-full sm:w-64"
              />
            </div>
            <Select value={studentClassFilter} onValueChange={setStudentClassFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="كل الأقسام" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأقسام</SelectItem>
                {myClasses.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="border shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الاسم</TableHead>
                    <TableHead className="text-right">العمر</TableHead>
                    <TableHead className="text-right">القسم</TableHead>
                    <TableHead className="text-right">ولي الأمر</TableHead>
                    <TableHead className="text-right">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        لا يوجد طلبة
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map((student) => (
                      <TableRow key={student.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="size-8">
                              <AvatarFallback className={`${accentBgLight} ${accentText} text-xs`}>
                                {student.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{student.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{student.age} سنوات</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {student.class?.name || 'غير مسجل'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {student.parent?.name || '-'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedStudentDetail(student)}
                            className={accentText}
                          >
                            <Eye className="size-4 ml-1" />
                            عرض
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Student Detail Dialog */}
        <Dialog open={!!selectedStudentDetail} onOpenChange={(open) => !open && setSelectedStudentDetail(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" dir="rtl">
            {selectedStudentDetail && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className={`${accentBg} text-white`}>
                        {selectedStudentDetail.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {selectedStudentDetail.name}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedStudentDetail.class?.name || 'غير مسجل في قسم'} • {selectedStudentDetail.age} سنوات
                  </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="quran" dir="rtl">
                  <TabsList className="w-full">
                    <TabsTrigger value="quran" className="flex-1">تقدم الحفظ</TabsTrigger>
                    <TabsTrigger value="attendance" className="flex-1">الحضور</TabsTrigger>
                    <TabsTrigger value="notes" className="flex-1">ملاحظات</TabsTrigger>
                  </TabsList>

                  <TabsContent value="quran" className="mt-4">
                    <StudentQuranDetail studentId={selectedStudentDetail.id} accent={accent} accentBgLight={accentBgLight} accentText={accentText} accentBg={accentBg} />
                  </TabsContent>

                  <TabsContent value="attendance" className="mt-4">
                    <StudentAttendanceDetail studentId={selectedStudentDetail.id} accentText={accentText} accentBgLight={accentBgLight} />
                  </TabsContent>

                  <TabsContent value="notes" className="mt-4">
                    <StudentNotesDetail student={selectedStudentDetail} />
                  </TabsContent>
                </Tabs>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  // ===== QURAN TRACKING TAB =====
  const renderQuranTracking = () => {
    const selectedStudent = myStudents.find((s) => s.id === selectedStudentId);

    // Calculate progress percentage (rough estimate against total Quran ayat ~6236)
    const quranTotalAyat = 6236;
    const progressPercent = Math.min(100, Math.round((totalAyatMemorized / quranTotalAyat) * 100));

    // Surah completion map
    const surahCompletionMap: Record<string, QuranStatus> = {};
    quranEntries.forEach((entry) => {
      const key = `${entry.sourateNum}`;
      const existing = surahCompletionMap[key];
      if (entry.status === 'reviewed' || (!existing && entry.status === 'completed') || (existing === 'in_progress' && entry.status === 'completed')) {
        surahCompletionMap[key] = entry.status;
      }
    });

    // Chart data for surah progress
    const chartData = quranEntries
      .sort((a, b) => a.sourateNum - b.sourateNum)
      .map((entry) => ({
        name: entry.sourate,
        ayat: entry.ayatTo - entry.ayatFrom + 1,
        status: entry.status,
        fill: entry.status === 'reviewed' ? (accent === 'emerald' ? '#059669' : '#7c3aed') :
               entry.status === 'completed' ? (accent === 'emerald' ? '#34d399' : '#a78bfa') :
               (accent === 'emerald' ? '#fbbf24' : '#c4b5fd'),
      }));

    // Attendance distribution for pie chart
    const statusDistribution = [
      { name: 'مراجعة', value: quranEntries.filter((e) => e.status === 'reviewed').length, color: accent === 'emerald' ? '#059669' : '#7c3aed' },
      { name: 'مكتمل', value: quranEntries.filter((e) => e.status === 'completed').length, color: accent === 'emerald' ? '#34d399' : '#a78bfa' },
      { name: 'قيد التعلم', value: quranEntries.filter((e) => e.status === 'in_progress').length, color: accent === 'emerald' ? '#fbbf24' : '#c4b5fd' },
    ].filter((d) => d.value > 0);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className={`size-6 ${accentText}`} />
            متابعة الحفظ
          </h2>
        </div>

        {/* Student Selector */}
        <Card className={`border ${accentBorder} shadow-sm`}>
          <CardContent className="p-6">
            <Label className="text-sm font-medium mb-2 block">اختر الطالب</Label>
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="اختر طالباً..." />
              </SelectTrigger>
              <SelectContent>
                {myStudents.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-6">
                        <AvatarFallback className={`${accentBgLight} ${accentText} text-xs`}>
                          {student.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      {student.name}
                      {student.class && <span className="text-muted-foreground text-xs">({student.class.name})</span>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedStudentId && selectedStudent ? (
          <>
            {/* Progress Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-lg ${accentBgLight} flex items-center justify-center ${accentText}`}>
                      <TrendingUp className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">إجمالي الآيات المحفوظة</p>
                      <p className="text-2xl font-bold">{totalAyatMemorized}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className={`size-10 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600`}>
                      <BookOpen className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">السورة الحالية</p>
                      <p className="text-lg font-bold">{currentSurah?.sourate || 'لا يوجد'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                      <BookMarked className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">نسبة الإنجاز</p>
                      <p className="text-2xl font-bold">{progressPercent}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Bar */}
            <Card className="border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">تقدم الحفظ الكلي</p>
                  <p className={`text-sm font-bold ${accentText}`}>{progressPercent}%</p>
                </div>
                <Progress value={progressPercent} className="h-3" />
                <p className="text-xs text-muted-foreground mt-2">
                  تم حفظ {totalAyatMemorized} من {quranTotalAyat} آية
                </p>
              </CardContent>
            </Card>

            {/* Visual Surah Progress */}
            <Card className="border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">خريطة السور</CardTitle>
                  <div className="flex gap-2 text-xs">
                    <span className="flex items-center gap-1">
                      <span className={`size-2.5 rounded-full ${accent === 'emerald' ? 'bg-emerald-600' : 'bg-violet-600'}`} /> مراجعة
                    </span>
                    <span className="flex items-center gap-1">
                      <span className={`size-2.5 rounded-full ${accent === 'emerald' ? 'bg-emerald-400' : 'bg-violet-400'}`} /> مكتمل
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="size-2.5 rounded-full bg-amber-400" /> قيد التعلم
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {QURAN_SURAHS.map((surah) => {
                    const status = surahCompletionMap[String(surah.num)];
                    return (
                      <div
                        key={surah.num}
                        title={`${surah.nameAr} - ${surah.ayat} آية${status ? ` (${STATUS_LABELS[status]})` : ''}`}
                        className={`size-8 rounded flex items-center justify-center text-[10px] font-medium cursor-default transition-all hover:scale-110 ${
                          status === 'reviewed'
                            ? accent === 'emerald' ? 'bg-emerald-600 text-white' : 'bg-violet-600 text-white'
                            : status === 'completed'
                            ? accent === 'emerald' ? 'bg-emerald-400 text-white' : 'bg-violet-400 text-white'
                            : status === 'in_progress'
                            ? 'bg-amber-400 text-amber-900'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {surah.num}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Charts */}
            {quranEntries.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="border shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">الآيات المحفوظة لكل سورة</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                          <XAxis type="number" />
                          <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                          <Tooltip
                            formatter={(value: number, name: string) => [`${value} آية`, 'الآيات']}
                            contentStyle={{ direction: 'rtl' }}
                          />
                          <Bar dataKey="ayat" radius={[0, 4, 4, 0]}>
                            {chartData.map((entry, index) => (
                              <Cell key={index} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">توزيع حالات الحفظ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={90}
                            paddingAngle={4}
                            dataKey="value"
                            label={({ name, value }) => `${name}: ${value}`}
                          >
                            {statusDistribution.map((entry, index) => (
                              <Cell key={index} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Quran Entries Table */}
            <Card className="border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">سجلات الحفظ</CardTitle>
                  <Dialog open={quranDialogOpen} onOpenChange={(open) => {
                    setQuranDialogOpen(open);
                    if (!open) {
                      setEditingQuranEntry(null);
                      setQuranForm({
                        sourateNum: 1,
                        ayatFrom: 1,
                        ayatTo: 7,
                        totalAyat: 7,
                        status: 'in_progress',
                        notes: '',
                      });
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className={`${accentBtnBg} text-white`}>
                        <Plus className="size-4 ml-1" />
                        إضافة سجل
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md" dir="rtl">
                      <DialogHeader>
                        <DialogTitle>{editingQuranEntry ? 'تعديل سجل الحفظ' : 'إضافة سجل حفظ جديد'}</DialogTitle>
                        <DialogDescription>
                          {editingQuranEntry ? 'قم بتعديل بيانات سجل الحفظ' : 'أدخل بيانات سجل الحفظ الجديد'}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div>
                          <Label>السورة</Label>
                          <Select
                            value={String(quranForm.sourateNum)}
                            onValueChange={handleSurahSelect}
                          >
                            <SelectTrigger className="w-full mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {QURAN_SURAHS.map((surah) => (
                                <SelectItem key={surah.num} value={String(surah.num)}>
                                  {surah.num}. {surah.nameAr} ({surah.ayat} آية)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>من آية</Label>
                            <Input
                              type="number"
                              min={1}
                              max={quranForm.totalAyat}
                              value={quranForm.ayatFrom}
                              onChange={(e) => setQuranForm((p) => ({ ...p, ayatFrom: parseInt(e.target.value) || 1 }))}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label>إلى آية</Label>
                            <Input
                              type="number"
                              min={1}
                              max={quranForm.totalAyat}
                              value={quranForm.ayatTo}
                              onChange={(e) => setQuranForm((p) => ({ ...p, ayatTo: parseInt(e.target.value) || 1 }))}
                              className="mt-1"
                            />
                          </div>
                        </div>

                        <div className="text-xs text-muted-foreground">
                          إجمالي آيات السورة: {quranForm.totalAyat}
                        </div>

                        <div>
                          <Label>الحالة</Label>
                          <Select
                            value={quranForm.status}
                            onValueChange={(v) => setQuranForm((p) => ({ ...p, status: v as QuranStatus }))}
                          >
                            <SelectTrigger className="w-full mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in_progress">قيد التعلم</SelectItem>
                              <SelectItem value="completed">مكتمل</SelectItem>
                              <SelectItem value="reviewed">مراجعة</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>ملاحظات</Label>
                          <Textarea
                            value={quranForm.notes}
                            onChange={(e) => setQuranForm((p) => ({ ...p, notes: e.target.value }))}
                            placeholder="ملاحظات إضافية..."
                            className="mt-1"
                            rows={3}
                          />
                        </div>
                      </div>

                      <DialogFooter>
                        <Button variant="outline" onClick={() => setQuranDialogOpen(false)}>
                          إلغاء
                        </Button>
                        <Button className={`${accentBtnBg} text-white`} onClick={handleSaveQuranEntry}>
                          {editingQuranEntry ? 'تحديث' : 'إضافة'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {quranEntries.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <BookOpen className="size-12 mx-auto mb-3 opacity-30" />
                    <p>لا توجد سجلات حفظ لهذا الطالب</p>
                    <p className="text-sm mt-1">اضغط على &quot;إضافة سجل&quot; لإضافة سجل جديد</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">السورة</TableHead>
                          <TableHead className="text-right">الآيات</TableHead>
                          <TableHead className="text-right">الحالة</TableHead>
                          <TableHead className="text-right">التاريخ</TableHead>
                          <TableHead className="text-right">ملاحظات</TableHead>
                          <TableHead className="text-right">إجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {quranEntries
                          .sort((a, b) => a.sourateNum - b.sourateNum)
                          .map((entry) => (
                            <TableRow key={entry.id} className="hover:bg-muted/50">
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                  <span className={`size-2 rounded-full ${
                                    entry.status === 'reviewed' ? (accent === 'emerald' ? 'bg-emerald-600' : 'bg-violet-600') :
                                    entry.status === 'completed' ? (accent === 'emerald' ? 'bg-emerald-400' : 'bg-violet-400') :
                                    'bg-amber-400'
                                  }`} />
                                  {entry.sourate}
                                </div>
                              </TableCell>
                              <TableCell>
                                {entry.ayatFrom} - {entry.ayatTo}
                                <span className="text-xs text-muted-foreground mr-1">
                                  ({entry.ayatTo - entry.ayatFrom + 1} آية)
                                </span>
                              </TableCell>
                              <TableCell>
                                <Badge className={`text-xs ${STATUS_COLORS[entry.status]}`} variant="outline">
                                  {STATUS_LABELS[entry.status]}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {new Date(entry.date || entry.createdAt).toLocaleDateString('ar-SA')}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground max-w-32 truncate">
                                {entry.notes || '-'}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                    onClick={() => handleEditQuranEntry(entry)}
                                  >
                                    <Edit2 className="size-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 text-red-500 hover:text-red-700"
                                    onClick={() => handleDeleteQuranEntry(entry.id)}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="border shadow-sm">
            <CardContent className="py-16 text-center">
              <BookOpen className={`size-16 mx-auto mb-4 ${accentText} opacity-30`} />
              <h3 className="text-lg font-semibold mb-2">اختر طالباً لعرض سجلات الحفظ</h3>
              <p className="text-muted-foreground">حدد طالباً من القائمة أعلاه لمتابعة تقدمه في حفظ القرآن</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // ===== ATTENDANCE TAB =====
  const renderAttendance = () => {
    const classStudents = myStudents.filter((s) => s.classId === selectedClassId);
    const selectedClassObj = myClasses.find((c) => c.id === selectedClassId);

    // Past attendance view
    const pastRecords = viewPastDate
      ? attendanceRecords.filter((a) => {
          const recDate = new Date(a.date).toISOString().split('T')[0];
          const viewDate = viewPastDate.toISOString().split('T')[0];
          return recDate === viewDate;
        })
      : [];

    // Attendance summary for selected date
    const presentCount = Object.values(attendanceForm).filter((s) => s === 'present').length;
    const absentCount = Object.values(attendanceForm).filter((s) => s === 'absent').length;
    const lateCount = Object.values(attendanceForm).filter((s) => s === 'late').length;
    const excusedCount = Object.values(attendanceForm).filter((s) => s === 'excused').length;

    const attendanceSummaryData = [
      { name: 'حاضر', value: presentCount, color: '#059669' },
      { name: 'غائب', value: absentCount, color: '#dc2626' },
      { name: 'متأخر', value: lateCount, color: '#d97706' },
      { name: 'معذور', value: excusedCount, color: '#0284c7' },
    ].filter((d) => d.value > 0);

    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <CalendarDays className={`size-6 ${accentText}`} />
          الحضور
        </h2>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border shadow-sm">
            <CardContent className="p-4">
              <Label className="text-sm mb-2 block">التاريخ</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-right">
                    <CalendarDays className="size-4 ml-2" />
                    {attendanceDate.toLocaleDateString('ar-SA')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={attendanceDate}
                    onSelect={(date) => date && setAttendanceDate(date)}
                  />
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4">
              <Label className="text-sm mb-2 block">القسم</Label>
              <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="اختر القسم" />
                </SelectTrigger>
                <SelectContent>
                  {myClasses.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name} - {cls.level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardContent className="p-4">
              <Label className="text-sm mb-2 block">عرض حضور سابق</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-right">
                    <CalendarDays className="size-4 ml-2" />
                    {viewPastDate ? viewPastDate.toLocaleDateString('ar-SA') : 'اختر تاريخاً'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={viewPastDate}
                    onSelect={setViewPastDate}
                  />
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>
        </div>

        {/* Past Attendance View */}
        {viewPastDate && pastRecords.length > 0 && (
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                حضور يوم {viewPastDate.toLocaleDateString('ar-SA')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">الطالب</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">ملاحظات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {ATTENDANCE_ICONS[record.status]}
                            {record.student?.name || 'طالب'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${ATTENDANCE_COLORS[record.status]}`} variant="outline">
                            {ATTENDANCE_LABELS[record.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {record.notes || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {viewPastDate && pastRecords.length === 0 && (
          <Card className="border shadow-sm">
            <CardContent className="py-8 text-center text-muted-foreground">
              لا توجد سجلات حضور لهذا التاريخ
            </CardContent>
          </Card>
        )}

        {/* Attendance Form */}
        {selectedClassId && classStudents.length > 0 ? (
          <>
            {/* Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="border shadow-sm">
                <CardContent className="p-4 text-center">
                  <CheckCircle2 className="size-6 text-emerald-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{presentCount}</p>
                  <p className="text-xs text-muted-foreground">حاضر</p>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-4 text-center">
                  <XCircle className="size-6 text-red-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{absentCount}</p>
                  <p className="text-xs text-muted-foreground">غائب</p>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-4 text-center">
                  <Clock className="size-6 text-amber-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{lateCount}</p>
                  <p className="text-xs text-muted-foreground">متأخر</p>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-4 text-center">
                  <AlertCircle className="size-6 text-sky-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold">{excusedCount}</p>
                  <p className="text-xs text-muted-foreground">معذور</p>
                </CardContent>
              </Card>
            </div>

            {/* Pie chart summary */}
            {attendanceSummaryData.length > 0 && (
              <Card className="border shadow-sm">
                <CardContent className="p-4">
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={attendanceSummaryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={70}
                          paddingAngle={3}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {attendanceSummaryData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Student list */}
            <Card className="border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    تسجيل حضور {selectedClassObj?.name || ''} - {attendanceDate.toLocaleDateString('ar-SA')}
                  </CardTitle>
                  <Button className={`${accentBtnBg} text-white`} onClick={handleSaveAttendance}>
                    <CheckCircle2 className="size-4 ml-1" />
                    حفظ الحضور
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">الطالب</TableHead>
                        <TableHead className="text-right">الحالة</TableHead>
                        <TableHead className="text-right">ملاحظات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classStudents.map((student) => (
                        <TableRow key={student.id} className="hover:bg-muted/50">
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="size-8">
                                <AvatarFallback className={`${accentBgLight} ${accentText} text-xs`}>
                                  {student.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{student.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {(['present', 'absent', 'late', 'excused'] as AttendanceStatus[]).map((status) => (
                                <Button
                                  key={status}
                                  variant={attendanceForm[student.id] === status ? 'default' : 'outline'}
                                  size="sm"
                                  className={`h-8 text-xs ${
                                    attendanceForm[student.id] === status
                                      ? ATTENDANCE_COLORS[status]
                                      : 'opacity-60'
                                  }`}
                                  onClick={() =>
                                    setAttendanceForm((prev) => ({ ...prev, [student.id]: status }))
                                  }
                                >
                                  {ATTENDANCE_LABELS[status]}
                                </Button>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              placeholder="ملاحظة..."
                              value={attendanceNotes[student.id] || ''}
                              onChange={(e) =>
                                setAttendanceNotes((prev) => ({ ...prev, [student.id]: e.target.value }))
                              }
                              className="h-8 text-sm"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : selectedClassId ? (
          <Card className="border shadow-sm">
            <CardContent className="py-12 text-center text-muted-foreground">
              <Users className="size-12 mx-auto mb-3 opacity-30" />
              <p>لا يوجد طلبة في هذا القسم</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border shadow-sm">
            <CardContent className="py-12 text-center text-muted-foreground">
              <CalendarDays className={`size-12 mx-auto mb-3 ${accentText} opacity-30`} />
              <p className="text-lg font-medium mb-1">اختر القسم</p>
              <p className="text-sm">حدد قسماً لتسجيل الحضور</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // ===== MESSAGES TAB =====
  const renderMessages = () => {
    const selectedMessages = selectedConversation
      ? (conversations[selectedConversation] || []).sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
      : [];

    // Get parent info
    const getParentInfo = (parentId: string) => {
      const student = myStudents.find((s) => s.parentId === parentId);
      return student?.parent;
    };

    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <MessageSquare className={`size-6 ${accentText}`} />
          الرسائل
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
          {/* Conversations List */}
          <Card className="border shadow-sm lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">المحادثات</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[520px]">
                {parentIds.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground text-sm">
                    لا توجد محادثات
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    {parentIds.map((parentId) => {
                      const parent = getParentInfo(parentId);
                      const msgs = conversations[parentId] || [];
                      const lastMsg = msgs[msgs.length - 1];
                      const unread = msgs.filter((m) => !m.isRead && m.receiverId === currentUser?.id).length;

                      return (
                        <button
                          key={parentId}
                          onClick={() => setSelectedConversation(parentId)}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg text-right transition-all ${
                            selectedConversation === parentId
                              ? `${accentSelectedBg}`
                              : 'hover:bg-muted/50'
                          }`}
                        >
                          <Avatar className="size-10">
                            <AvatarFallback className={`${accentBgLight} ${accentText} text-sm`}>
                              {parent?.name?.charAt(0) || 'و'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium truncate">{parent?.name || 'ولي أمر'}</p>
                              {unread > 0 && (
                                <Badge className={`${accentBg} text-white text-[10px] size-5 flex items-center justify-center p-0`}>
                                  {unread}
                                </Badge>
                              )}
                            </div>
                            {lastMsg && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {lastMsg.content}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Message Content */}
          <Card className="border shadow-sm lg:col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                <CardHeader className="pb-3 border-b">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback className={`${accentBgLight} ${accentText} text-sm`}>
                        {getParentInfo(selectedConversation)?.name?.charAt(0) || 'و'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {getParentInfo(selectedConversation)?.name || 'ولي أمر'}
                      </p>
                      <p className="text-xs text-muted-foreground">ولي أمر</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 p-4 overflow-hidden">
                  <ScrollArea className="h-[420px]">
                    <div className="space-y-3">
                      {selectedMessages.map((msg) => {
                        const isMe = msg.senderId === currentUser?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}
                          >
                            <div
                              className={`max-w-[70%] rounded-xl px-4 py-2.5 ${
                                isMe
                                  ? `${accentBg} text-white rounded-bl-none`
                                  : 'bg-muted rounded-br-none'
                              }`}
                            >
                              <p className="text-sm">{msg.content}</p>
                              <p className={`text-[10px] mt-1 ${isMe ? 'text-white/70' : 'text-muted-foreground'}`}>
                                {new Date(msg.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      {selectedMessages.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground text-sm">
                          ابدأ المحادثة
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
                <div className="p-3 border-t">
                  <div className="flex gap-2">
                    <Input
                      placeholder="اكتب رسالة..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      className="flex-1"
                    />
                    <Button className={`${accentBtnBg} text-white`} onClick={handleSendMessage} disabled={!messageInput.trim()}>
                      <Send className="size-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MessageSquare className={`size-12 mx-auto mb-3 ${accentText} opacity-30`} />
                  <p className="text-lg font-medium">اختر محادثة</p>
                  <p className="text-sm">حدد محادثة من القائمة لعرض الرسائل</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  };

  // ===== RENDER =====
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className={`size-12 rounded-xl ${accentBg} flex items-center justify-center mx-auto mb-4 animate-pulse`}>
            <BookMarked className="size-6 text-white" />
          </div>
          <p className="text-muted-foreground">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-l bg-card">
        {renderSidebar()}
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="right" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>القائمة</SheetTitle>
          </SheetHeader>
          {renderSidebar()}
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b bg-card flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
            <h1 className="text-lg font-semibold hidden sm:block">
              {NAV_ITEMS.find((n) => n.id === profTab)?.label || 'لوحة التحكم'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="size-5" />
                  <span className="absolute -top-0.5 -right-0.5 size-2 bg-red-500 rounded-full" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="left">
                <div className="space-y-2">
                  <p className="text-sm font-medium">الإشعارات</p>
                  <Separator />
                  <p className="text-sm text-muted-foreground">لا توجد إشعارات جديدة</p>
                </div>
              </PopoverContent>
            </Popover>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              <Avatar className="size-8">
                <AvatarFallback className={`${accentBgLight} ${accentText} text-xs`}>
                  {currentUser?.name?.charAt(0) || 'أ'}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium hidden sm:block">{currentUser?.name}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {profTab === 'overview' && renderOverview()}
          {profTab === 'students' && renderStudents()}
          {profTab === 'quran' && renderQuranTracking()}
          {profTab === 'attendance' && renderAttendance()}
          {profTab === 'messages' && renderMessages()}
        </main>
      </div>
    </div>
  );
}

// ===== SUB-COMPONENTS =====

function StudentQuranDetail({
  studentId,
  accent,
  accentBgLight,
  accentText,
  accentBg,
}: {
  studentId: string;
  accent: string;
  accentBgLight: string;
  accentText: string;
  accentBg: string;
}) {
  const [entries, setEntries] = useState<QuranTracking[]>([]);

  useEffect(() => {
    quranAPI.list({ studentId }).then((res) => setEntries(res.data || [])).catch(() => {});
  }, [studentId]);

  const totalAyat = entries
    .filter((e) => e.status === 'completed' || e.status === 'reviewed')
    .reduce((sum, e) => sum + (e.ayatTo - e.ayatFrom + 1), 0);

  const progressPercent = Math.min(100, Math.round((totalAyat / 6236) * 100));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">نسبة الحفظ: {progressPercent}%</p>
        <p className="text-sm font-medium">{totalAyat} آية محفوظة</p>
      </div>
      <Progress value={progressPercent} className="h-2" />

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">لا توجد سجلات حفظ</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {entries
            .sort((a, b) => a.sourateNum - b.sourateNum)
            .map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <span
                    className={`size-2.5 rounded-full ${
                      entry.status === 'reviewed'
                        ? accent === 'emerald' ? 'bg-emerald-600' : 'bg-violet-600'
                        : entry.status === 'completed'
                        ? accent === 'emerald' ? 'bg-emerald-400' : 'bg-violet-400'
                        : 'bg-amber-400'
                    }`}
                  />
                  <span className="text-sm font-medium">{entry.sourate}</span>
                  <span className="text-xs text-muted-foreground">
                    ({entry.ayatFrom}-{entry.ayatTo})
                  </span>
                </div>
                <Badge className={`text-xs ${STATUS_COLORS[entry.status]}`} variant="outline">
                  {STATUS_LABELS[entry.status]}
                </Badge>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function StudentAttendanceDetail({
  studentId,
  accentText,
  accentBgLight,
}: {
  studentId: string;
  accentText: string;
  accentBgLight: string;
}) {
  const [records, setRecords] = useState<Attendance[]>([]);

  useEffect(() => {
    attendanceAPI.list({ studentId }).then((res) => setRecords(res.data || [])).catch(() => {});
  }, [studentId]);

  const presentRate = records.length > 0
    ? Math.round((records.filter((r) => r.status === 'present').length / records.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">نسبة الحضور</p>
        <p className={`text-sm font-bold ${accentText}`}>{presentRate}%</p>
      </div>
      <Progress value={presentRate} className="h-2" />

      {records.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">لا توجد سجلات حضور</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {records
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 14)
            .map((record) => (
              <div key={record.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <span className="text-sm">
                  {new Date(record.date).toLocaleDateString('ar-SA')}
                </span>
                <div className="flex items-center gap-2">
                  {ATTENDANCE_ICONS[record.status]}
                  <Badge className={`text-xs ${ATTENDANCE_COLORS[record.status]}`} variant="outline">
                    {ATTENDANCE_LABELS[record.status]}
                  </Badge>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function StudentNotesDetail({ student }: { student: Student }) {
  return (
    <div className="space-y-3">
      {student.notes && student.notes.length > 0 ? (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {student.notes.map((note) => (
            <div key={note.id} className="p-3 rounded-lg bg-muted/50 border">
              <p className="text-sm">{note.content}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(note.createdAt).toLocaleDateString('ar-SA')}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">لا توجد ملاحظات</p>
      )}
    </div>
  );
}
