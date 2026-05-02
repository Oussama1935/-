'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { usersAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Hourglass, ArrowLeft, Home, BookOpen, Flower2, CheckCircle2, Loader2 } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function PendingPage() {
  const genderSystem = useAppStore((s) => s.genderSystem);
  const currentUser = useAppStore((s) => s.currentUser);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const login = useAppStore((s) => s.login);
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const [checking, setChecking] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isHommes = genderSystem === 'hommes';
  const Icon = isHommes ? BookOpen : Flower2;
  const platformName = isHommes ? 'System Hommes' : 'System Femmes';
  const platformNameAr = isHommes ? 'منصة الرجال' : 'منصة النساء';

  // Auto-check status every 30 seconds
  useEffect(() => {
    if (!currentUser) return;

    const checkStatus = async () => {
      if (!currentUser) return;
      setChecking(true);
      try {
        const response = await usersAPI.get(currentUser.id);
        const user = response.data;

        if (user.status === 'approved') {
          login(user);
          toast.success('Your account has been approved! Welcome!');
          return;
        }

        if (user.status === 'rejected') {
          toast.error('Your registration has been rejected.');
          setCurrentView('login');
          return;
        }

        if (user.status === 'suspended') {
          toast.error('Your account has been suspended.');
          setCurrentView('login');
          return;
        }

        // Update current user data in case of changes
        setCurrentUser(user);
      } catch {
        // Silently fail - will retry on next interval
      } finally {
        setChecking(false);
      }
    };

    intervalRef.current = setInterval(checkStatus, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [currentUser, login, setCurrentView, setCurrentUser]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
        backgroundImage: `
          linear-gradient(30deg, #000 12%, transparent 12.5%, transparent 87%, #000 87.5%, #000),
          linear-gradient(150deg, #000 12%, transparent 12.5%, transparent 87%, #000 87.5%, #000),
          linear-gradient(30deg, #000 12%, transparent 12.5%, transparent 87%, #000 87.5%, #000),
          linear-gradient(150deg, #000 12%, transparent 12.5%, transparent 87%, #000 87.5%, #000),
          linear-gradient(60deg, #777 25%, transparent 25.5%, transparent 75%, #777 75%, #777),
          linear-gradient(60deg, #777 25%, transparent 25.5%, transparent 75%, #777 75%, #777)
        `,
        backgroundSize: '80px 140px',
        backgroundPosition: '0 0, 0 0, 40px 70px, 40px 70px, 0 0, 40px 70px',
      }} />

      {/* Top gradient bar */}
      <div className={`h-1.5 ${isHommes ? 'bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-violet-600 via-violet-400 to-violet-600'}`} />

      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <motion.div
          className="w-full max-w-md"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden"
          animate="visible"
        >
          {/* Platform indicator */}
          <motion.div variants={fadeInUp} className="text-center mb-6">
            <Badge
              className={`${isHommes ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700' : 'bg-violet-100 text-violet-700 border-violet-300 dark:bg-violet-900/50 dark:text-violet-300 dark:border-violet-700'} px-4 py-1.5 text-sm`}
            >
              <Icon className="w-4 h-4 mr-1.5 inline" />
              {platformNameAr} - {platformName}
            </Badge>
          </motion.div>

          {/* Pending card */}
          <motion.div variants={fadeInUp}>
            <Card className={`border-2 ${isHommes ? 'border-emerald-200 dark:border-emerald-800/50' : 'border-violet-200 dark:border-violet-800/50'}`}>
              <CardHeader className="text-center pb-2">
                {/* Animated hourglass icon */}
                <motion.div
                  className="mx-auto mb-4"
                  animate={{ rotate: [0, 180, 360] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                >
                  <div className={`w-20 h-20 rounded-full ${isHommes ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-violet-100 dark:bg-violet-900/50'} flex items-center justify-center`}>
                    <Hourglass className={`w-10 h-10 ${isHommes ? 'text-emerald-600 dark:text-emerald-400' : 'text-violet-600 dark:text-violet-400'}`} />
                  </div>
                </motion.div>

                <CardTitle className="text-2xl">
                  <span style={{ fontFamily: "'Amiri', serif" }}>في انتظار الموافقة</span>
                  <span className="block text-base text-muted-foreground mt-1">
                    Waiting for Approval
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                {/* Status indicator */}
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-400 px-3 py-1">
                    <motion.div
                      className="w-2 h-2 rounded-full bg-amber-500 mr-2"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    Pending
                  </Badge>
                  {checking && (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  )}
                </div>

                {/* Message */}
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    Your account registration is currently being reviewed by the administrator.
                  </p>
                  <p className="text-xs" style={{ direction: 'rtl', fontFamily: "'Amiri', serif" }}>
                    حسابك قيد المراجعة من قبل المسؤول. سيتم إشعارك بمجرد الموافقة على حسابك.
                  </p>
                </div>

                {/* Auto-check notice */}
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Auto-checking status every 30 seconds</span>
                </div>

                {/* User info */}
                {currentUser && (
                  <div className={`text-xs p-3 rounded-lg ${isHommes ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'bg-violet-50 dark:bg-violet-950/20'} text-muted-foreground`}>
                    <p>Registered as: <span className="font-medium text-foreground">{currentUser.name}</span></p>
                    <p>Role: <span className="font-medium text-foreground">{currentUser.role === 'prof' ? 'أستاذ (Professor)' : 'ولي (Parent)'}</span></p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentView('login')}
                    className={`w-full ${isHommes ? 'border-emerald-300 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-950/30' : 'border-violet-300 hover:bg-violet-50 dark:border-violet-700 dark:hover:bg-violet-950/30'}`}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Login
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentView('landing')}
                    className="w-full text-muted-foreground"
                  >
                    <Home className="w-4 h-4 mr-2" />
                    Back to Home
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
