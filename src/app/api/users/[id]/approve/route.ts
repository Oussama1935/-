import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, adminNote } = body;

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'L\'action doit être "approve" ou "reject"' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id },
      include: { signupRequest: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    if (user.status !== 'pending') {
      return NextResponse.json(
        { error: 'Cet utilisateur n\'est pas en attente d\'approbation' },
        { status: 400 }
      );
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    // Update user status
    const updatedUser = await db.user.update({
      where: { id },
      data: { status: newStatus },
    });

    // Update signup request if exists
    if (user.signupRequest) {
      await db.signupRequest.update({
        where: { id: user.signupRequest.id },
        data: {
          status: newStatus,
          adminNote: adminNote || null,
        },
      });
    }

    // Create notification for the user
    await db.notification.create({
      data: {
        userId: id,
        title: action === 'approve'
          ? 'Compte approuvé'
          : 'Compte rejeté',
        content: action === 'approve'
          ? 'Votre inscription a été approuvée. Vous pouvez maintenant vous connecter.'
          : `Votre inscription a été rejetée.${adminNote ? ` Raison: ${adminNote}` : ''}`,
        type: action === 'approve' ? 'success' : 'danger',
      },
    });

    const { password: _, ...userWithoutPassword } = updatedUser;

    return NextResponse.json({
      data: {
        ...userWithoutPassword,
        createdAt: userWithoutPassword.createdAt.toISOString(),
        updatedAt: userWithoutPassword.updatedAt.toISOString(),
      },
      message: action === 'approve'
        ? 'Utilisateur approuvé avec succès'
        : 'Utilisateur rejeté',
    });
  } catch (error) {
    console.error('Approve/reject error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'approbation/rejet' },
      { status: 500 }
    );
  }
}
