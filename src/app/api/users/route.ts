import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genderSystem = searchParams.get('genderSystem');
    const role = searchParams.get('role');
    const status = searchParams.get('status');

    const where: Record<string, string> = {};
    if (genderSystem) where.genderSystem = genderSystem;
    if (role) where.role = role;
    if (status) where.status = status;

    const users = await db.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        genderSystem: true,
        authProvider: true,
        image: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            studentsAsParent: true,
            classesAsProf: true,
            sentMessages: true,
            receivedMessages: true,
            notifications: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedUsers = users.map((user) => ({
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    }));

    return NextResponse.json({ data: formattedUsers });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role, genderSystem } = body;

    if (!name || !email || !password || !role || !genderSystem) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        genderSystem,
        status: 'approved',
      },
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      {
        data: {
          ...userWithoutPassword,
          createdAt: userWithoutPassword.createdAt.toISOString(),
          updatedAt: userWithoutPassword.updatedAt.toISOString(),
        },
        message: 'Utilisateur créé avec succès',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'utilisateur' },
      { status: 500 }
    );
  }
}
