import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const cls = await db.class.findUnique({
      where: { id },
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
            quranTracking: {
              orderBy: { date: 'desc' },
            },
            attendance: {
              orderBy: { date: 'desc' },
            },
          },
        },
      },
    });

    if (!cls) {
      return NextResponse.json(
        { error: 'Classe non trouvée' },
        { status: 404 }
      );
    }

    const formattedClass = {
      ...cls,
      createdAt: cls.createdAt.toISOString(),
      updatedAt: cls.updatedAt.toISOString(),
      students: cls.students.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
        quranTracking: s.quranTracking.map((q) => ({
          ...q,
          date: q.date.toISOString(),
          createdAt: q.createdAt.toISOString(),
          updatedAt: q.updatedAt.toISOString(),
        })),
        attendance: s.attendance.map((a) => ({
          ...a,
          date: a.date.toISOString(),
          createdAt: a.createdAt.toISOString(),
        })),
      })),
    };

    return NextResponse.json({ data: formattedClass });
  } catch (error) {
    console.error('Get class error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la classe' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, level, profId } = body;

    const existingClass = await db.class.findUnique({
      where: { id },
    });

    if (!existingClass) {
      return NextResponse.json(
        { error: 'Classe non trouvée' },
        { status: 404 }
      );
    }

    // If changing prof, verify the new prof
    if (profId && profId !== existingClass.profId) {
      const prof = await db.user.findUnique({
        where: { id: profId },
      });
      if (!prof || prof.role !== 'prof' || prof.genderSystem !== existingClass.genderSystem) {
        return NextResponse.json(
          { error: 'Professeur invalide pour cette classe' },
          { status: 400 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (level !== undefined) updateData.level = level;
    if (profId !== undefined) updateData.profId = profId;

    const updatedClass = await db.class.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      data: {
        ...updatedClass,
        createdAt: updatedClass.createdAt.toISOString(),
        updatedAt: updatedClass.updatedAt.toISOString(),
      },
      message: 'Classe mise à jour avec succès',
    });
  } catch (error) {
    console.error('Update class error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la classe' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingClass = await db.class.findUnique({
      where: { id },
      include: { students: true },
    });

    if (!existingClass) {
      return NextResponse.json(
        { error: 'Classe non trouvée' },
        { status: 404 }
      );
    }

    // Unassign students from this class
    if (existingClass.students.length > 0) {
      await db.student.updateMany({
        where: { classId: id },
        data: { classId: null },
      });
    }

    await db.class.delete({ where: { id } });

    return NextResponse.json({
      message: 'Classe supprimée avec succès',
    });
  } catch (error) {
    console.error('Delete class error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la classe' },
      { status: 500 }
    );
  }
}
