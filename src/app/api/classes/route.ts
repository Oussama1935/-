import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genderSystem = searchParams.get('genderSystem');

    const where: Record<string, string> = {};
    if (genderSystem) where.genderSystem = genderSystem;

    const classes = await db.class.findMany({
      where,
      include: {
        professor: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        students: {
          include: {
            parent: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        _count: {
          select: { students: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedClasses = classes.map((cls) => ({
      ...cls,
      createdAt: cls.createdAt.toISOString(),
      updatedAt: cls.updatedAt.toISOString(),
      students: cls.students.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      })),
    }));

    return NextResponse.json({ data: formattedClasses });
  } catch (error) {
    console.error('Get classes error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des classes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, level, genderSystem, profId } = body;

    if (!name || !genderSystem || !profId) {
      return NextResponse.json(
        { error: 'Nom, système de genre et professeur requis' },
        { status: 400 }
      );
    }

    // Verify prof exists and belongs to same genderSystem
    const prof = await db.user.findUnique({
      where: { id: profId },
    });

    if (!prof || prof.role !== 'prof' || prof.genderSystem !== genderSystem) {
      return NextResponse.json(
        { error: 'Professeur invalide pour ce système' },
        { status: 400 }
      );
    }

    const newClass = await db.class.create({
      data: {
        name,
        level: level || 'beginner',
        genderSystem,
        profId,
      },
      include: {
        professor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        data: {
          ...newClass,
          createdAt: newClass.createdAt.toISOString(),
          updatedAt: newClass.updatedAt.toISOString(),
        },
        message: 'Classe créée avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create class error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la classe' },
      { status: 500 }
    );
  }
}
