import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const student = await db.student.findUnique({
      where: { id },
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
                email: true,
              },
            },
          },
        },
        quranTracking: {
          orderBy: { date: 'desc' },
        },
        attendance: {
          orderBy: { date: 'desc' },
        },
        notes: {
          include: {
            student: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!student) {
      return NextResponse.json(
        { error: 'Étudiant non trouvé' },
        { status: 404 }
      );
    }

    const formattedStudent = {
      ...student,
      createdAt: student.createdAt.toISOString(),
      updatedAt: student.updatedAt.toISOString(),
      quranTracking: student.quranTracking.map((q) => ({
        ...q,
        date: q.date.toISOString(),
        createdAt: q.createdAt.toISOString(),
        updatedAt: q.updatedAt.toISOString(),
      })),
      attendance: student.attendance.map((a) => ({
        ...a,
        date: a.date.toISOString(),
        createdAt: a.createdAt.toISOString(),
      })),
      notes: student.notes.map((n) => ({
        ...n,
        createdAt: n.createdAt.toISOString(),
      })),
    };

    return NextResponse.json({ data: formattedStudent });
  } catch (error) {
    console.error('Get student error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'étudiant' },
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
    const { name, age, genderSystem, classId, status } = body;

    const existingStudent = await db.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return NextResponse.json(
        { error: 'Étudiant non trouvé' },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (age !== undefined) updateData.age = parseInt(String(age));
    if (genderSystem !== undefined) updateData.genderSystem = genderSystem;
    if (classId !== undefined) updateData.classId = classId || null;
    if (status !== undefined) updateData.status = status;

    const student = await db.student.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      data: {
        ...student,
        createdAt: student.createdAt.toISOString(),
        updatedAt: student.updatedAt.toISOString(),
      },
      message: 'Étudiant mis à jour avec succès',
    });
  } catch (error) {
    console.error('Update student error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'étudiant' },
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

    const existingStudent = await db.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return NextResponse.json(
        { error: 'Étudiant non trouvé' },
        { status: 404 }
      );
    }

    // Delete related records
    await db.quranTracking.deleteMany({ where: { studentId: id } });
    await db.attendance.deleteMany({ where: { studentId: id } });
    await db.studentNote.deleteMany({ where: { studentId: id } });
    await db.student.delete({ where: { id } });

    return NextResponse.json({
      message: 'Étudiant supprimé avec succès',
    });
  } catch (error) {
    console.error('Delete student error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'étudiant' },
      { status: 500 }
    );
  }
}
