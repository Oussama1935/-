import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genderSystem = searchParams.get('genderSystem');
    const classId = searchParams.get('classId');
    const parentId = searchParams.get('parentId');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (genderSystem) where.genderSystem = genderSystem;
    if (classId) where.classId = classId;
    if (parentId) where.parentId = parentId;
    if (status) where.status = status;

    const students = await db.student.findMany({
      where,
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        class: {
          include: {
            professor: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            quranTracking: true,
            attendance: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedStudents = students.map((student) => ({
      ...student,
      createdAt: student.createdAt.toISOString(),
      updatedAt: student.updatedAt.toISOString(),
    }));

    return NextResponse.json({ data: formattedStudents });
  } catch (error) {
    console.error('Get students error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des étudiants' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, age, genderSystem, parentId, classId } = body;

    if (!name || !age || !genderSystem || !parentId) {
      return NextResponse.json(
        { error: 'Nom, âge, système de genre et parent requis' },
        { status: 400 }
      );
    }

    // Verify parent exists
    const parent = await db.user.findUnique({
      where: { id: parentId },
    });

    if (!parent || parent.role !== 'parent') {
      return NextResponse.json(
        { error: 'Parent invalide' },
        { status: 400 }
      );
    }

    // If classId provided, verify it exists and matches genderSystem
    if (classId) {
      const cls = await db.class.findUnique({
        where: { id: classId },
      });
      if (!cls || cls.genderSystem !== genderSystem) {
        return NextResponse.json(
          { error: 'Classe invalide pour ce système' },
          { status: 400 }
        );
      }
    }

    const student = await db.student.create({
      data: {
        name,
        age: parseInt(String(age)),
        genderSystem,
        parentId,
        classId: classId || null,
      },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        class: true,
      },
    });

    return NextResponse.json(
      {
        data: {
          ...student,
          createdAt: student.createdAt.toISOString(),
          updatedAt: student.updatedAt.toISOString(),
        },
        message: 'Étudiant créé avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create student error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'étudiant' },
      { status: 500 }
    );
  }
}
