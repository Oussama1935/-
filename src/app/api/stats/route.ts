import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genderSystem = searchParams.get('genderSystem');

    const where: Record<string, string> = {};
    if (genderSystem) where.genderSystem = genderSystem;

    // Total counts
    const totalStudents = await db.student.count({ where });
    const totalClasses = await db.class.count({ where });

    const totalProfs = await db.user.count({
      where: { ...where, role: 'prof', status: 'approved' },
    });
    const totalParents = await db.user.count({
      where: { ...where, role: 'parent', status: 'approved' },
    });

    // Pending users
    const pendingUsers = await db.user.count({
      where: { ...where, status: 'pending' },
    });

    // Attendance rate (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const attendanceWhere: Record<string, unknown> = {};
    if (genderSystem) {
      attendanceWhere.student = { genderSystem };
    }
    attendanceWhere.date = { gte: thirtyDaysAgo };

    const totalAttendance = await db.attendance.count({
      where: attendanceWhere,
    });

    const presentAttendance = await db.attendance.count({
      where: {
        ...attendanceWhere,
        status: { in: ['present', 'late'] },
      },
    });

    const attendanceRate = totalAttendance > 0
      ? Math.round((presentAttendance / totalAttendance) * 100)
      : 0;

    // Quran progress
    const quranWhere: Record<string, unknown> = {};
    if (genderSystem) {
      quranWhere.student = { genderSystem };
    }

    const quranInProgress = await db.quranTracking.count({
      where: { ...quranWhere, status: 'in_progress' },
    });

    const quranCompleted = await db.quranTracking.count({
      where: { ...quranWhere, status: 'completed' },
    });

    const quranReviewed = await db.quranTracking.count({
      where: { ...quranWhere, status: 'reviewed' },
    });

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentStudents = await db.student.count({
      where: {
        ...where,
        createdAt: { gte: sevenDaysAgo },
      },
    });

    const recentAttendance = await db.attendance.count({
      where: {
        ...attendanceWhere,
        date: { gte: sevenDaysAgo },
      },
    });

    // Unread messages count
    const unreadMessages = await db.message.count({
      where: { isRead: false },
    });

    // Unread notifications count
    const unreadNotifications = await db.notification.count({
      where: { isRead: false },
    });

    return NextResponse.json({
      data: {
        totalStudents,
        totalClasses,
        totalProfs,
        totalParents,
        pendingUsers,
        attendanceRate,
        quranProgress: {
          inProgress: quranInProgress,
          completed: quranCompleted,
          reviewed: quranReviewed,
        },
        recentActivity: {
          newStudents: recentStudents,
          attendanceRecords: recentAttendance,
        },
        unreadMessages,
        unreadNotifications,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
}
