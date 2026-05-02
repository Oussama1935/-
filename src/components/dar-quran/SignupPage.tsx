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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Eye, EyeOff, UserPlus, ArrowLeft, BookOpen, Flower2, Loader2 } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function SignupPage() {
  const genderSystem = useAppStore((s) => s.genderSystem);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<'prof' | 'parent'>('prof');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isHommes = genderSystem === 'hommes';
  const Icon = isHommes ? BookOpen : Flower2;
  const platformName = isHommes ? 'System Hommes' : 'System Femmes';
  const platformNameAr = isHommes ? 'منصة الرجال' : 'منصة النساء';

  const validate = (): boolean => {
    if (!name.trim()) {
      setError('Please enter your full name');
      return false;
    }
    if (!email.trim()) {
      setError('Please enter your email');
      return false;
    }
    if (!password.trim()) {
      setError('Please enter a password');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (!termsAccepted) {
      setError('Please accept the terms and conditions');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await authAPI.register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        genderSystem: genderSystem as GenderSystem,
      });
      toast.success('Account created! Waiting for admin approval.');
      setCurrentView('pending');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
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

      <div className="flex-1 flex items-center justify-center p-4 py-8 relative z-10">
        <motion.div
          className="w-full max-w-md"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden"
          animate="visible"
        >
          {/* Platform indicator */}
          <motion.div variants={fadeInUp} className="text-center mb-4">
            <Badge
              className={`${isHommes ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700' : 'bg-violet-100 text-violet-700 border-violet-300 dark:bg-violet-900/50 dark:text-violet-300 dark:border-violet-700'} px-4 py-1.5 text-sm`}
            >
              <Icon className="w-4 h-4 mr-1.5 inline" />
              {platformNameAr} - {platformName}
            </Badge>
          </motion.div>

          {/* Bismillah */}
          <motion.div variants={fadeInUp} className="text-center mb-3">
            <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300" style={{ fontFamily: "'Amiri', serif" }}>
              بسم الله الرحمن الرحيم
            </p>
          </motion.div>

          {/* Signup card */}
          <motion.div variants={fadeInUp}>
            <Card className={`border-2 ${isHommes ? 'border-emerald-200 dark:border-emerald-800/50' : 'border-violet-200 dark:border-violet-800/50'}`}>
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl">
                  <span className="text-foreground">Dar Quran</span>
                  <span className="block text-lg text-muted-foreground mt-1" style={{ fontFamily: "'Amiri', serif" }}>
                    إنشاء حساب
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

                  {/* Full Name field */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading}
                      className={`${isHommes ? 'focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20' : 'focus-visible:border-violet-500 focus-visible:ring-violet-500/20'}`}
                    />
                  </div>

                  {/* Email field */}
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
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
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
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

                  {/* Confirm Password field */}
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={loading}
                        className={`pr-10 ${isHommes ? 'focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20' : 'focus-visible:border-violet-500 focus-visible:ring-violet-500/20'}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Role selector */}
                  <div className="space-y-3">
                    <Label>Role / الدور</Label>
                    <RadioGroup
                      value={role}
                      onValueChange={(val) => setRole(val as 'prof' | 'parent')}
                      className="grid grid-cols-2 gap-3"
                    >
                      <div className={`flex items-center gap-2 rounded-lg border p-3 cursor-pointer transition-colors ${role === 'prof' ? (isHommes ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-violet-500 bg-violet-50 dark:bg-violet-950/30') : 'border-border hover:bg-accent/50'}`}>
                        <RadioGroupItem value="prof" id="prof" />
                        <Label htmlFor="prof" className="cursor-pointer flex-1">
                          <span className="block font-medium">أستاذ</span>
                          <span className="block text-xs text-muted-foreground">Professor</span>
                        </Label>
                      </div>
                      <div className={`flex items-center gap-2 rounded-lg border p-3 cursor-pointer transition-colors ${role === 'parent' ? (isHommes ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-violet-500 bg-violet-50 dark:bg-violet-950/30') : 'border-border hover:bg-accent/50'}`}>
                        <RadioGroupItem value="parent" id="parent" />
                        <Label htmlFor="parent" className="cursor-pointer flex-1">
                          <span className="block font-medium">ولي</span>
                          <span className="block text-xs text-muted-foreground">Parent</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Terms checkbox */}
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={termsAccepted}
                      onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                      className="mt-0.5"
                    />
                    <Label htmlFor="terms" className="text-sm font-normal cursor-pointer leading-snug">
                      I acknowledge that my account requires admin approval before I can access the platform.
                    </Label>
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
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create Account
                      </>
                    )}
                  </Button>

                  {/* Links */}
                  <div className="flex flex-col gap-2 text-center text-sm">
                    <button
                      type="button"
                      onClick={() => setCurrentView('login')}
                      className={`text-muted-foreground hover:underline ${isHommes ? 'hover:text-emerald-600' : 'hover:text-violet-600'} transition-colors`}
                    >
                      Already have an account? Sign In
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
