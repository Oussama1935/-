import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    // Clear existing data (in correct order to respect foreign keys)
    await db.studentNote.deleteMany();
    await db.attendance.deleteMany();
    await db.quranTracking.deleteMany();
    await db.notification.deleteMany();
    await db.message.deleteMany();
    await db.signupRequest.deleteMany();
    await db.student.deleteMany();
    await db.class.deleteMany();
    await db.user.deleteMany();

    const hashedPassword = await bcrypt.hash('admin123', 10);

    // ============= HOMMES SYSTEM =============
    // Admin Homme
    const adminHomme = await db.user.create({
      data: {
        name: 'Administrateur Homme',
        email: 'admin.homme@darquran.com',
        password: hashedPassword,
        role: 'admin',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    // Profs Hommes
    const profHomme1 = await db.user.create({
      data: {
        name: 'Ahmed Ben Ali',
        email: 'ahmed@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    const profHomme2 = await db.user.create({
      data: {
        name: 'Mohamed Hassan',
        email: 'mohamed@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    const profHomme3 = await db.user.create({
      data: {
        name: 'Youssef Khediri',
        email: 'youssef@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    // Pending prof Homme
    const pendingProfHomme = await db.user.create({
      data: {
        name: 'Omar Bouazizi',
        email: 'omar@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'pending',
        genderSystem: 'hommes',
        signupRequest: {
          create: {
            type: 'prof',
            status: 'pending',
            message: 'Je suis un enseignant qualifié avec 5 ans d\'expérience en tajwid.',
          },
        },
      },
    });

    // Parents Hommes
    const parentHomme1 = await db.user.create({
      data: {
        name: 'Karim Mansouri',
        email: 'karim@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    const parentHomme2 = await db.user.create({
      data: {
        name: 'Hassan Jebali',
        email: 'hassan@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    const parentHomme3 = await db.user.create({
      data: {
        name: 'Rachid Trabelsi',
        email: 'rachid@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    const parentHomme4 = await db.user.create({
      data: {
        name: 'Ali Hammami',
        email: 'ali@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'hommes',
      },
    });

    // Pending parent Homme
    const pendingParentHomme = await db.user.create({
      data: {
        name: 'Sami Gharbi',
        email: 'sami@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'pending',
        genderSystem: 'hommes',
        signupRequest: {
          create: {
            type: 'parent',
            status: 'pending',
            message: 'Je souhaite inscrire mes enfants à l\'école.',
          },
        },
      },
    });

    // Classes Hommes
    const classHomme1 = await db.class.create({
      data: {
        name: 'Classe Al-Fatiha',
        level: 'beginner',
        genderSystem: 'hommes',
        profId: profHomme1.id,
      },
    });

    const classHomme2 = await db.class.create({
      data: {
        name: 'Classe Al-Baqarah',
        level: 'intermediate',
        genderSystem: 'hommes',
        profId: profHomme2.id,
      },
    });

    const classHomme3 = await db.class.create({
      data: {
        name: 'Classe Ya-Sin',
        level: 'advanced',
        genderSystem: 'hommes',
        profId: profHomme3.id,
      },
    });

    // Students Hommes
    const studentH1 = await db.student.create({
      data: {
        name: 'Ibrahim Mansouri',
        age: 8,
        genderSystem: 'hommes',
        parentId: parentHomme1.id,
        classId: classHomme1.id,
      },
    });

    const studentH2 = await db.student.create({
      data: {
        name: 'Oussama Mansouri',
        age: 10,
        genderSystem: 'hommes',
        parentId: parentHomme1.id,
        classId: classHomme2.id,
      },
    });

    const studentH3 = await db.student.create({
      data: {
        name: 'Zayd Jebali',
        age: 7,
        genderSystem: 'hommes',
        parentId: parentHomme2.id,
        classId: classHomme1.id,
      },
    });

    const studentH4 = await db.student.create({
      data: {
        name: 'Bilal Jebali',
        age: 12,
        genderSystem: 'hommes',
        parentId: parentHomme2.id,
        classId: classHomme3.id,
      },
    });

    const studentH5 = await db.student.create({
      data: {
        name: 'Amine Trabelsi',
        age: 9,
        genderSystem: 'hommes',
        parentId: parentHomme3.id,
        classId: classHomme2.id,
      },
    });

    const studentH6 = await db.student.create({
      data: {
        name: 'Khalil Trabelsi',
        age: 6,
        genderSystem: 'hommes',
        parentId: parentHomme3.id,
        classId: classHomme1.id,
      },
    });

    const studentH7 = await db.student.create({
      data: {
        name: 'Hamza Hammami',
        age: 11,
        genderSystem: 'hommes',
        parentId: parentHomme4.id,
        classId: classHomme3.id,
      },
    });

    const studentH8 = await db.student.create({
      data: {
        name: 'Nour Hammami',
        age: 8,
        genderSystem: 'hommes',
        parentId: parentHomme4.id,
        classId: classHomme1.id,
      },
    });

    // ============= FEMMES SYSTEM =============
    // Admin Femme
    const adminFemme = await db.user.create({
      data: {
        name: 'Administratrice Femme',
        email: 'admin.femme@darquran.com',
        password: hashedPassword,
        role: 'admin',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    // Profs Femmes
    const profFemme1 = await db.user.create({
      data: {
        name: 'Fatima Zahra Benani',
        email: 'fatima@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    const profFemme2 = await db.user.create({
      data: {
        name: 'Amina Chahbi',
        email: 'amina@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    const profFemme3 = await db.user.create({
      data: {
        name: 'Khadija Maatoui',
        email: 'khadija@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    // Pending prof Femme
    const pendingProfFemme = await db.user.create({
      data: {
        name: 'Salma Ben Salem',
        email: 'salma@darquran.com',
        password: hashedPassword,
        role: 'prof',
        status: 'pending',
        genderSystem: 'femmes',
        signupRequest: {
          create: {
            type: 'prof',
            status: 'pending',
            message: 'J\'ai un diplôme en études islamiques et j\'aimerais enseigner.',
          },
        },
      },
    });

    // Parents Femmes
    const parentFemme1 = await db.user.create({
      data: {
        name: 'Leila Boukadi',
        email: 'leila@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    const parentFemme2 = await db.user.create({
      data: {
        name: 'Nadia Khalifi',
        email: 'nadia@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    const parentFemme3 = await db.user.create({
      data: {
        name: 'Houda Riahi',
        email: 'houda@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    const parentFemme4 = await db.user.create({
      data: {
        name: 'Samira Ouni',
        email: 'samira@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'approved',
        genderSystem: 'femmes',
      },
    });

    // Pending parent Femme
    const pendingParentFemme = await db.user.create({
      data: {
        name: 'Rania Meddeb',
        email: 'rania@darquran.com',
        password: hashedPassword,
        role: 'parent',
        status: 'pending',
        genderSystem: 'femmes',
        signupRequest: {
          create: {
            type: 'parent',
            status: 'pending',
            message: 'Je souhaite inscrire ma fille pour apprendre le Quran.',
          },
        },
      },
    });

    // Classes Femmes
    const classFemme1 = await db.class.create({
      data: {
        name: 'Classe An-Nisa',
        level: 'beginner',
        genderSystem: 'femmes',
        profId: profFemme1.id,
      },
    });

    const classFemme2 = await db.class.create({
      data: {
        name: 'Classe Maryam',
        level: 'intermediate',
        genderSystem: 'femmes',
        profId: profFemme2.id,
      },
    });

    const classFemme3 = await db.class.create({
      data: {
        name: 'Classe Al-Mulk',
        level: 'advanced',
        genderSystem: 'femmes',
        profId: profFemme3.id,
      },
    });

    // Students Femmes
    const studentF1 = await db.student.create({
      data: {
        name: 'Aisha Boukadi',
        age: 7,
        genderSystem: 'femmes',
        parentId: parentFemme1.id,
        classId: classFemme1.id,
      },
    });

    const studentF2 = await db.student.create({
      data: {
        name: 'Maryam Boukadi',
        age: 9,
        genderSystem: 'femmes',
        parentId: parentFemme1.id,
        classId: classFemme2.id,
      },
    });

    const studentF3 = await db.student.create({
      data: {
        name: 'Hafsa Khalifi',
        age: 8,
        genderSystem: 'femmes',
        parentId: parentFemme2.id,
        classId: classFemme1.id,
      },
    });

    const studentF4 = await db.student.create({
      data: {
        name: 'Zainab Khalifi',
        age: 11,
        genderSystem: 'femmes',
        parentId: parentFemme2.id,
        classId: classFemme3.id,
      },
    });

    const studentF5 = await db.student.create({
      data: {
        name: 'Ruqayya Riahi',
        age: 10,
        genderSystem: 'femmes',
        parentId: parentFemme3.id,
        classId: classFemme2.id,
      },
    });

    const studentF6 = await db.student.create({
      data: {
        name: 'Sumaya Riahi',
        age: 6,
        genderSystem: 'femmes',
        parentId: parentFemme3.id,
        classId: classFemme1.id,
      },
    });

    const studentF7 = await db.student.create({
      data: {
        name: 'Khadija Ouni',
        age: 12,
        genderSystem: 'femmes',
        parentId: parentFemme4.id,
        classId: classFemme3.id,
      },
    });

    const studentF8 = await db.student.create({
      data: {
        name: 'Asma Ouni',
        age: 8,
        genderSystem: 'femmes',
        parentId: parentFemme4.id,
        classId: classFemme1.id,
      },
    });

    // ============= QURAN TRACKING =============
    const quranEntries = [
      // Hommes students
      { studentId: studentH1.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-10'), notes: 'Excellent récitation' },
      { studentId: studentH1.id, sourate: 'Al-Ikhlas', sourateNum: 112, ayatFrom: 1, ayatTo: 4, totalAyat: 4, status: 'completed', date: new Date('2025-01-20'), notes: 'Bien mémorisé' },
      { studentId: studentH1.id, sourate: 'An-Nas', sourateNum: 114, ayatFrom: 1, ayatTo: 6, totalAyat: 6, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentH2.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-05') },
      { studentId: studentH2.id, sourate: 'Al-Baqarah', sourateNum: 2, ayatFrom: 1, ayatTo: 20, totalAyat: 286, status: 'in_progress', date: new Date('2025-01-15') },
      { studentId: studentH3.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-08') },
      { studentId: studentH3.id, sourate: 'Al-Asr', sourateNum: 103, ayatFrom: 1, ayatTo: 3, totalAyat: 3, status: 'reviewed', date: new Date('2025-01-25') },
      { studentId: studentH4.id, sourate: 'Ya-Sin', sourateNum: 36, ayatFrom: 1, ayatTo: 40, totalAyat: 83, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentH5.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-12') },
      { studentId: studentH5.id, sourate: 'Al-Mulk', sourateNum: 67, ayatFrom: 1, ayatTo: 15, totalAyat: 30, status: 'in_progress', date: new Date('2025-02-05') },
      { studentId: studentH6.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentH7.id, sourate: 'Al-Kahf', sourateNum: 18, ayatFrom: 1, ayatTo: 30, totalAyat: 110, status: 'in_progress', date: new Date('2025-01-20') },
      { studentId: studentH7.id, sourate: 'Ya-Sin', sourateNum: 36, ayatFrom: 1, ayatTo: 83, totalAyat: 83, status: 'completed', date: new Date('2025-01-30'), notes: 'Mémorisation complète - Excellent!' },
      { studentId: studentH8.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-15') },
      // Femmes students
      { studentId: studentF1.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-10'), notes: 'Très bonne récitation' },
      { studentId: studentF1.id, sourate: 'Al-Ikhlas', sourateNum: 112, ayatFrom: 1, ayatTo: 4, totalAyat: 4, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentF2.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-05') },
      { studentId: studentF2.id, sourate: 'Maryam', sourateNum: 19, ayatFrom: 1, ayatTo: 15, totalAyat: 98, status: 'in_progress', date: new Date('2025-01-20') },
      { studentId: studentF3.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-08') },
      { studentId: studentF3.id, sourate: 'Al-Falaq', sourateNum: 113, ayatFrom: 1, ayatTo: 5, totalAyat: 5, status: 'reviewed', date: new Date('2025-01-25') },
      { studentId: studentF4.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-03') },
      { studentId: studentF4.id, sourate: 'Al-Mulk', sourateNum: 67, ayatFrom: 1, ayatTo: 30, totalAyat: 30, status: 'completed', date: new Date('2025-01-28'), notes: 'Mémorisation complète!' },
      { studentId: studentF5.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-12') },
      { studentId: studentF5.id, sourate: 'Maryam', sourateNum: 19, ayatFrom: 1, ayatTo: 30, totalAyat: 98, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentF6.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'in_progress', date: new Date('2025-02-01') },
      { studentId: studentF7.id, sourate: 'Ya-Sin', sourateNum: 36, ayatFrom: 1, ayatTo: 50, totalAyat: 83, status: 'in_progress', date: new Date('2025-01-20') },
      { studentId: studentF7.id, sourate: 'Al-Mulk', sourateNum: 67, ayatFrom: 1, ayatTo: 30, totalAyat: 30, status: 'completed', date: new Date('2025-01-30'), notes: 'Parfait!' },
      { studentId: studentF8.id, sourate: 'Al-Fatiha', sourateNum: 1, ayatFrom: 1, ayatTo: 7, totalAyat: 7, status: 'completed', date: new Date('2025-01-15') },
    ];

    for (const entry of quranEntries) {
      await db.quranTracking.create({ data: entry });
    }

    // ============= ATTENDANCE =============
    const today = new Date();
    const attendanceRecords: Array<{
      studentId: string;
      date: Date;
      status: string;
      notes?: string;
    }> = [];

    // Create attendance for the last 14 days
    const allStudentIds = [
      studentH1.id, studentH2.id, studentH3.id, studentH4.id,
      studentH5.id, studentH6.id, studentH7.id, studentH8.id,
      studentF1.id, studentF2.id, studentF3.id, studentF4.id,
      studentF5.id, studentF6.id, studentF7.id, studentF8.id,
    ];

    const statuses = ['present', 'present', 'present', 'present', 'present', 'present', 'absent', 'late', 'excused'];

    for (let dayOffset = 1; dayOffset <= 14; dayOffset++) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);
      // Skip weekends (Saturday = 6, Sunday = 0)
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      for (const studentId of allStudentIds) {
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        attendanceRecords.push({
          studentId,
          date,
          status: randomStatus,
          notes: randomStatus === 'absent' ? 'Absence non justifiée' : randomStatus === 'excused' ? 'Absence justifiée' : randomStatus === 'late' ? 'Retard de 10 min' : undefined,
        });
      }
    }

    for (const record of attendanceRecords) {
      await db.attendance.create({ data: record });
    }

    // ============= MESSAGES =============
    const messages = [
      { senderId: parentHomme1.id, receiverId: profHomme1.id, content: 'Salam, comment progresse Ibrahim dans la mémorisation du Quran ?' },
      { senderId: profHomme1.id, receiverId: parentHomme1.id, content: 'Salam, Ibrahim progresse très bien. Il a terminé Al-Fatiha et Al-Ikhlas.' },
      { senderId: parentHomme2.id, receiverId: profHomme3.id, content: 'Salam, est-ce que Bilal a des difficultés en classe avancée ?' },
      { senderId: profHomme3.id, receiverId: parentHomme2.id, content: 'Salam, Bilal s\'adapte bien. Il faut qu\'il pratique Ya-Sin à la maison.' },
      { senderId: parentFemme1.id, receiverId: profFemme1.id, content: 'Salam, comment se porte Aisha en classe ?' },
      { senderId: profFemme1.id, receiverId: parentFemme1.id, content: 'Salam, Aisha est très attentive et participe activement.' },
      { senderId: parentFemme2.id, receiverId: profFemme3.id, content: 'Salam, Khadija est-elle prête pour l\'examen de Al-Mulk ?' },
      { senderId: profFemme3.id, receiverId: parentFemme2.id, content: 'Salam, Khadija a déjà terminé la mémorisation. Elle est prête !', isRead: true },
      { senderId: adminHomme.id, receiverId: profHomme1.id, content: 'N\'oubliez pas la réunion des professeurs demain à 10h.' },
      { senderId: adminFemme.id, receiverId: profFemme1.id, content: 'La réunion mensuelle est prévue ce vendredi.' },
    ];

    for (const msg of messages) {
      await db.message.create({ data: msg });
    }

    // ============= NOTIFICATIONS =============
    const notifications = [
      { userId: adminHomme.id, title: 'Nouvelle demande d\'inscription', content: 'Omar Bouazizi a demandé à s\'inscrire comme professeur.', type: 'info' },
      { userId: adminHomme.id, title: 'Nouvelle demande d\'inscription', content: 'Sami Gharbi a demandé à s\'inscrire comme parent.', type: 'info' },
      { userId: adminFemme.id, title: 'Nouvelle demande d\'inscription', content: 'Salma Ben Salem a demandé à s\'inscrire comme professeur.', type: 'info' },
      { userId: adminFemme.id, title: 'Nouvelle demande d\'inscription', content: 'Rania Meddeb a demandé à s\'inscrire comme parent.', type: 'info' },
      { userId: profHomme1.id, title: 'Nouveau message', content: 'Vous avez reçu un message de Karim Mansouri.', type: 'info' },
      { userId: profFemme1.id, title: 'Nouveau message', content: 'Vous avez reçu un message de Leila Boukadi.', type: 'info' },
      { userId: parentHomme1.id, title: 'Progression Quran', content: 'Ibrahim a terminé la mémorisation de Al-Ikhlas !', type: 'success' },
      { userId: parentFemme4.id, title: 'Progression Quran', content: 'Khadija a terminé la mémorisation de Al-Mulk !', type: 'success' },
      { userId: parentHomme2.id, title: 'Rappel', content: 'La réunion parents-professeurs est prévue la semaine prochaine.', type: 'warning' },
      { userId: parentFemme2.id, title: 'Rappel', content: 'La réunion parents-professeurs est prévue la semaine prochaine.', type: 'warning' },
    ];

    for (const notif of notifications) {
      await db.notification.create({ data: notif });
    }

    // ============= STUDENT NOTES =============
    const studentNotes = [
      { studentId: studentH1.id, authorId: profHomme1.id, content: 'Ibrahim montre beaucoup de motivation. Il récite bien et participe en classe.' },
      { studentId: studentH4.id, authorId: profHomme3.id, content: 'Bilal a besoin de plus de pratique à la maison pour Ya-Sin.' },
      { studentId: studentH7.id, authorId: profHomme3.id, content: 'Hamza est excellent en mémorisation. Il pourrait passer au niveau suivant.' },
      { studentId: studentF2.id, authorId: profFemme2.id, content: 'Maryam est très appliquée. Continuez à l\'encourager à la maison.' },
      { studentId: studentF4.id, authorId: profFemme3.id, content: 'Zainab a terminé Al-Mulk avec une récitation parfaite.' },
      { studentId: studentF7.id, authorId: profFemme3.id, content: 'Khadija est une élève modèle. Elle aide les autres en classe.' },
    ];

    for (const note of studentNotes) {
      await db.studentNote.create({ data: note });
    }

    // Count totals
    const totalUsers = await db.user.count();
    const totalStudents = await db.student.count();
    const totalClasses = await db.class.count();
    const totalQuran = await db.quranTracking.count();
    const totalAttendance = await db.attendance.count();
    const totalMessages = await db.message.count();
    const totalNotifications = await db.notification.count();
    const totalNotes = await db.studentNote.count();

    return NextResponse.json({
      message: 'Base de données initialisée avec succès',
      data: {
        users: totalUsers,
        students: totalStudents,
        classes: totalClasses,
        quranEntries: totalQuran,
        attendanceRecords: totalAttendance,
        messages: totalMessages,
        notifications: totalNotifications,
        notes: totalNotes,
        admins: {
          homme: { email: 'admin.homme@darquran.com', password: 'admin123' },
          femme: { email: 'admin.femme@darquran.com', password: 'admin123' },
        },
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'initialisation de la base de données', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
