'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import type { GenderSystem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Eye, EyeOff, LogIn, ArrowLeft, BookOpen, Flower2, Loader2 } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function LoginPage() {
  const { genderSystem, setCurrentView, login } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isHommes = genderSystem === 'hommes';
  const themeColor = isHommes ? 'emerald' : 'violet';
  const Icon = isHommes ? BookOpen : Flower2;
  const platformName = isHommes ? 'System Hommes' : 'System Femmes';
  const platformNameAr = isHommes ? 'منصة الرجال' : 'منصة النساء';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      const user = response.data;

      // Check genderSystem match
      if (user.genderSystem !== genderSystem) {
        setError(`This account belongs to the ${user.genderSystem === 'hommes' ? 'Hommes' : 'Femmes'} platform. Please switch platforms.`);
        setLoading(false);
        return;
      }

      // Check user status
      if (user.status === 'pending') {
        login(user);
        setCurrentView('pending');
        toast.info('Your account is pending approval');
        setLoading(false);
        return;
      }

      if (user.status === 'rejected') {
        setError('Your registration has been rejected. Please contact the administrator.');
        setLoading(false);
        return;
      }

      if (user.status === 'suspended') {
        setError('Your account has been suspended. Please contact the administrator.');
        setLoading(false);
        return;
      }

      // Approved user - login
      login(user);
      toast.success('Welcome back!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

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

          {/* Bismillah */}
          <motion.div variants={fadeInUp} className="text-center mb-4">
            <p className="text-xl sm:text-2xl font-bold text-emerald-800 dark:text-emerald-300" style={{ fontFamily: "'Amiri', serif" }}>
              بسم الله الرحمن الرحيم
            </p>
          </motion.div>

          {/* Login card */}
          <motion.div variants={fadeInUp}>
            <Card className={`border-2 ${isHommes ? 'border-emerald-200 dark:border-emerald-800/50' : 'border-violet-200 dark:border-violet-800/50'}`}>
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl">
                  <span className="text-foreground">Dar Quran</span>
                  <span className="block text-lg text-muted-foreground mt-1" style={{ fontFamily: "'Amiri', serif" }}>
                    تسجيل الدخول
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Error message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20"
                    >
                      {error}
                    </motion.div>
                  )}

                  {/* Email field */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      className={`${isHommes ? 'focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20' : 'focus-visible:border-violet-500 focus-visible:ring-violet-500/20'}`}
                    />
                  </div>

                  {/* Password field */}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                        className={`pr-10 ${isHommes ? 'focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20' : 'focus-visible:border-violet-500 focus-visible:ring-violet-500/20'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit button */}
                  <Button
                    type="submit"
                    className={`w-full ${isHommes ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-violet-600 hover:bg-violet-700'} text-white`}
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4 mr-2" />
                        Sign In
                      </>
                    )}
                  </Button>

                  {/* Links */}
                  <div className="flex flex-col gap-2 text-center text-sm">
                    <button
                      type="button"
                      onClick={() => setCurrentView('signup')}
                      className={`text-muted-foreground hover:underline ${isHommes ? 'hover:text-emerald-600' : 'hover:text-violet-600'} transition-colors`}
                    >
                      Create Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentView('landing')}
                      className="text-muted-foreground hover:text-foreground hover:underline transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      Back to Home
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
