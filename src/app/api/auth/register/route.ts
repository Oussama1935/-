import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role, genderSystem, message } = body;

    if (!name || !email || !password || !role || !genderSystem) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    if (!['prof', 'parent'].includes(role)) {
      return NextResponse.json(
        { error: 'Le rôle doit être "prof" ou "parent"' },
        { status: 400 }
      );
    }

    if (!['hommes', 'femmes'].includes(genderSystem)) {
      return NextResponse.json(
        { error: 'Le système de genre doit être "hommes" ou "femmes"' },
        { status: 400 }
      );
    }

    // Check if email already exists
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

    // Create user with pending status
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        genderSystem,
        status: 'pending',
        signupRequest: {
          create: {
            type: role,
            status: 'pending',
            message: message || null,
          },
        },
      },
      include: {
        signupRequest: true,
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
        message: 'Inscription réussie. Votre compte est en attente d\'approbation.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'inscription' },
      { status: 500 }
    );
  }
}
