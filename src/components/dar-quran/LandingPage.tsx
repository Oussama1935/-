'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/lib/store';
import { seedAPI } from '@/lib/api';
import type { GenderSystem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { BookOpen, Flower2, Database, Sparkles } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export function LandingPage() {
  const setGenderSystem = useAppStore((s) => s.setGenderSystem);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const [seeding, setSeeding] = useState(false);

  const handleSelectPlatform = (system: GenderSystem) => {
    setGenderSystem(system);
    setCurrentView('login');
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedAPI.seed();
      toast.success('Demo data initialized successfully!');
    } catch {
      toast.error('Failed to initialize demo data');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Islamic geometric pattern background */}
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

      {/* Decorative top border */}
      <div className="h-1.5 bg-gradient-to-r from-emerald-600 via-amber-500 to-violet-600" />

      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 relative z-10">
        <motion.div
          className="w-full max-w-4xl text-center"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {/* Bismillah */}
          <motion.div variants={fadeInUp} className="mb-4">
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-emerald-800 dark:text-emerald-300" style={{ fontFamily: "'Amiri', serif" }}>
              بسم الله الرحمن الرحيم
            </p>
          </motion.div>

          {/* App name */}
          <motion.div variants={fadeInUp} className="mb-2">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-emerald-600 to-violet-600 bg-clip-text text-transparent">
                Dar Quran
              </span>
              <span className="block text-2xl sm:text-3xl md:text-4xl mt-1 text-foreground" style={{ fontFamily: "'Amiri', serif" }}>
                دار القرآن
              </span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.div variants={fadeInUp} className="mb-8">
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
              مدرسة قرآنية إلكترونية لإدارة حلقات تحفيظ القرآن الكريم
            </p>
            <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto mt-1">
              Plateforme numérique de gestion des écoles coraniques
            </p>
          </motion.div>

          {/* Platform selection cards */}
          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8"
          >
            {/* Hommes Card */}
            <Card
              className="cursor-pointer group border-emerald-200 dark:border-emerald-800/50 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-lg hover:shadow-emerald-100 dark:hover:shadow-emerald-900/30 transition-all duration-300 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-950/20 dark:to-transparent"
              onClick={() => handleSelectPlatform('hommes')}
            >
              <CardHeader className="items-center text-center pb-2">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-2"
                >
                  <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600 dark:text-emerald-400" />
                </motion.div>
                <CardTitle className="text-emerald-700 dark:text-emerald-300 text-xl sm:text-2xl">
                  منصة الرجال
                </CardTitle>
                <Badge variant="outline" className="border-emerald-300 text-emerald-600 dark:border-emerald-700 dark:text-emerald-400 w-fit">
                  System Hommes
                </Badge>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-sm sm:text-base mb-4">
                  منصة خاصة بإدارة حلقات تحفيظ القرآن للرجال
                </CardDescription>
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectPlatform('hommes');
                  }}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Enter
                </Button>
              </CardContent>
            </Card>

            {/* Femmes Card */}
            <Card
              className="cursor-pointer group border-violet-200 dark:border-violet-800/50 hover:border-violet-400 dark:hover:border-violet-600 hover:shadow-lg hover:shadow-violet-100 dark:hover:shadow-violet-900/30 transition-all duration-300 bg-gradient-to-br from-violet-50/50 to-transparent dark:from-violet-950/20 dark:to-transparent"
              onClick={() => handleSelectPlatform('femmes')}
            >
              <CardHeader className="items-center text-center pb-2">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center mb-2"
                >
                  <Flower2 className="w-8 h-8 sm:w-10 sm:h-10 text-violet-600 dark:text-violet-400" />
                </motion.div>
                <CardTitle className="text-violet-700 dark:text-violet-300 text-xl sm:text-2xl">
                  منصة النساء
                </CardTitle>
                <Badge variant="outline" className="border-violet-300 text-violet-600 dark:border-violet-700 dark:text-violet-400 w-fit">
                  System Femmes
                </Badge>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-sm sm:text-base mb-4">
                  منصة خاصة بإدارة حلقات تحفيظ القرآن للنساء
                </CardDescription>
                <Button
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectPlatform('femmes');
                  }}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Enter
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Seed data button */}
          <motion.div variants={fadeInUp} className="mb-8">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
              className="text-muted-foreground"
            >
              <Database className="w-4 h-4 mr-2" />
              {seeding ? 'Initializing...' : 'Initialize Demo Data'}
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-sm text-muted-foreground border-t relative z-10">
        <p>© 2024 Dar Quran - دار القرآن</p>
      </footer>
    </div>
  );
}
