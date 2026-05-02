import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const genderSystem = searchParams.get('genderSystem');
    const status = searchParams.get('status') || 'pending';

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    if (genderSystem) {
      where.user = { genderSystem };
    }

    const requests = await db.signupRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            genderSystem: true,
            image: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedRequests = requests.map((req) => ({
      ...req,
      createdAt: req.createdAt.toISOString(),
      updatedAt: req.updatedAt.toISOString(),
      user: {
        ...req.user,
        createdAt: req.user.createdAt.toISOString(),
      },
    }));

    return NextResponse.json({ data: formattedRequests });
  } catch (error) {
    console.error('Get signup requests error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des demandes d\'inscription' },
      { status: 500 }
    );
  }
}
