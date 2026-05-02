import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const message = await db.message.findUnique({
      where: { id },
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Message non trouvé' },
        { status: 404 }
      );
    }

    const updatedMessage = await db.message.update({
      where: { id },
      data: { isRead: true },
    });

    return NextResponse.json({
      data: {
        ...updatedMessage,
        createdAt: updatedMessage.createdAt.toISOString(),
      },
      message: 'Message marqué comme lu',
    });
  } catch (error) {
    console.error('Mark message as read error:', error);
    return NextResponse.json(
      { error: 'Erreur lors du marquage du message' },
      { status: 500 }
    );
  }
}
