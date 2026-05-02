import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      include: {
        studentsAsParent: {
          include: {
            class: true,
            quranTracking: true,
            attendance: true,
          },
        },
        classesAsProf: {
          include: {
            students: true,
          },
        },
        signupRequest: true,
        _count: {
          select: {
            sentMessages: true,
            receivedMessages: true,
            notifications: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const { password, ...userWithoutPassword } = user;

    return NextResponse.json({
      data: {
        ...userWithoutPassword,
        createdAt: userWithoutPassword.createdAt.toISOString(),
        updatedAt: userWithoutPassword.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'utilisateur' },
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
    const { name, email, role, status, genderSystem, image } = body;

    const existingUser = await db.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Check email uniqueness if changing
    if (email && email !== existingUser.email) {
      const emailTaken = await db.user.findUnique({
        where: { email },
      });
      if (emailTaken) {
        return NextResponse.json(
          { error: 'Cet email est déjà utilisé' },
          { status: 409 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (status !== undefined) updateData.status = status;
    if (genderSystem !== undefined) updateData.genderSystem = genderSystem;
    if (image !== undefined) updateData.image = image;

    const user = await db.user.update({
      where: { id },
      data: updateData,
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      data: {
        ...userWithoutPassword,
        createdAt: userWithoutPassword.createdAt.toISOString(),
        updatedAt: userWithoutPassword.updatedAt.toISOString(),
      },
      message: 'Utilisateur mis à jour avec succès',
    });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'utilisateur' },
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

    const existingUser = await db.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Delete related records first
    await db.notification.deleteMany({ where: { userId: id } });
    await db.message.deleteMany({ where: { senderId: id } });
    await db.message.deleteMany({ where: { receiverId: id } });
    await db.signupRequest.deleteMany({ where: { userId: id } });

    // For prof: unassign students from classes
    const profClasses = await db.class.findMany({
      where: { profId: id },
      select: { id: true },
    });
    if (profClasses.length > 0) {
      await db.student.updateMany({
        where: { classId: { in: profClasses.map((c) => c.id) } },
        data: { classId: null },
      });
      await db.class.deleteMany({ where: { profId: id } });
    }

    // For parent: delete students and their related data
    const parentStudents = await db.student.findMany({
      where: { parentId: id },
      select: { id: true },
    });
    if (parentStudents.length > 0) {
      const studentIds = parentStudents.map((s) => s.id);
      await db.quranTracking.deleteMany({ where: { studentId: { in: studentIds } } });
      await db.attendance.deleteMany({ where: { studentId: { in: studentIds } } });
      await db.studentNote.deleteMany({ where: { studentId: { in: studentIds } } });
      await db.student.deleteMany({ where: { parentId: id } });
    }

    await db.user.delete({ where: { id } });

    return NextResponse.json({
      message: 'Utilisateur supprimé avec succès',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'utilisateur' },
      { status: 500 }
    );
  }
}
