import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');
    const genderSystem = searchParams.get('genderSystem');

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;

    // If genderSystem filter, filter through student relation
    if (genderSystem) {
      where.student = { genderSystem };
    }

    const entries = await db.quranTracking.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            genderSystem: true,
            parent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    const formattedEntries = entries.map((entry) => ({
      ...entry,
      date: entry.date.toISOString(),
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
    }));

    return NextResponse.json({ data: formattedEntries });
  } catch (error) {
    console.error('Get quran tracking error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du suivi Quran' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, sourate, sourateNum, ayatFrom, ayatTo, totalAyat, status, date, notes } = body;

    if (!studentId || !sourate || !sourateNum || !ayatFrom || !ayatTo || !totalAyat) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    // Verify student exists
    const student = await db.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return NextResponse.json(
        { error: 'Étudiant non trouvé' },
        { status: 404 }
      );
    }

    const entry = await db.quranTracking.create({
      data: {
        studentId,
        sourate,
        sourateNum: parseInt(String(sourateNum)),
        ayatFrom: parseInt(String(ayatFrom)),
        ayatTo: parseInt(String(ayatTo)),
        totalAyat: parseInt(String(totalAyat)),
        status: status || 'in_progress',
        date: date ? new Date(date) : new Date(),
        notes: notes || null,
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        data: {
          ...entry,
          date: entry.date.toISOString(),
          createdAt: entry.createdAt.toISOString(),
          updatedAt: entry.updatedAt.toISOString(),
        },
        message: 'Suivi Quran créé avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create quran tracking error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du suivi Quran' },
      { status: 500 }
    );
  }
}
