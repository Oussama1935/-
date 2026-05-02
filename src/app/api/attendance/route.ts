import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const date = searchParams.get('date');
    const classId = searchParams.get('classId');
    const genderSystem = searchParams.get('genderSystem');

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (date) {
      const dateObj = new Date(date);
      const nextDay = new Date(dateObj);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = {
        gte: dateObj,
        lt: nextDay,
      };
    }

    if (classId || genderSystem) {
      where.student = {};
      if (classId) (where.student as Record<string, unknown>).classId = classId;
      if (genderSystem) (where.student as Record<string, unknown>).genderSystem = genderSystem;
    }

    const records = await db.attendance.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            name: true,
            genderSystem: true,
            class: {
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

    const formattedRecords = records.map((record) => ({
      ...record,
      date: record.date.toISOString(),
      createdAt: record.createdAt.toISOString(),
    }));

    return NextResponse.json({ data: formattedRecords });
  } catch (error) {
    console.error('Get attendance error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la présence' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Support both single and bulk creation
    if (Array.isArray(body)) {
      // Bulk create/update attendance
      const results = [];
      for (const item of body) {
        const { studentId, date, status, notes } = item;

        if (!studentId || !date || !status) {
          continue;
        }

        const dateObj = new Date(date);

        // Upsert: create or update if exists (unique on studentId + date)
        const record = await db.attendance.upsert({
          where: {
            studentId_date: {
              studentId,
              date: dateObj,
            },
          },
          create: {
            studentId,
            date: dateObj,
            status,
            notes: notes || null,
          },
          update: {
            status,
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

        results.push({
          ...record,
          date: record.date.toISOString(),
          createdAt: record.createdAt.toISOString(),
        });
      }

      return NextResponse.json(
        {
          data: results,
          message: `${results.length} enregistrements de présence traités`,
        },
        { status: 201 }
      );
    } else {
      // Single create/update
      const { studentId, date, status, notes } = body;

      if (!studentId || !date || !status) {
        return NextResponse.json(
          { error: 'Étudiant, date et statut requis' },
          { status: 400 }
        );
      }

      const dateObj = new Date(date);

      const record = await db.attendance.upsert({
        where: {
          studentId_date: {
            studentId,
            date: dateObj,
          },
        },
        create: {
          studentId,
          date: dateObj,
          status,
          notes: notes || null,
        },
        update: {
          status,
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
            ...record,
            date: record.date.toISOString(),
            createdAt: record.createdAt.toISOString(),
          },
          message: 'Présence enregistrée avec succès',
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Create/update attendance error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement de la présence' },
      { status: 500 }
    );
  }
}
