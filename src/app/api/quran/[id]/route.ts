import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { sourate, sourateNum, ayatFrom, ayatTo, totalAyat, status, date, notes } = body;

    const existingEntry = await db.quranTracking.findUnique({
      where: { id },
    });

    if (!existingEntry) {
      return NextResponse.json(
        { error: 'Entrée de suivi Quran non trouvée' },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (sourate !== undefined) updateData.sourate = sourate;
    if (sourateNum !== undefined) updateData.sourateNum = parseInt(String(sourateNum));
    if (ayatFrom !== undefined) updateData.ayatFrom = parseInt(String(ayatFrom));
    if (ayatTo !== undefined) updateData.ayatTo = parseInt(String(ayatTo));
    if (totalAyat !== undefined) updateData.totalAyat = parseInt(String(totalAyat));
    if (status !== undefined) updateData.status = status;
    if (date !== undefined) updateData.date = new Date(date);
    if (notes !== undefined) updateData.notes = notes;

    const entry = await db.quranTracking.update({
      where: { id },
      data: updateData,
      include: {
        student: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        ...entry,
        date: entry.date.toISOString(),
        createdAt: entry.createdAt.toISOString(),
        updatedAt: entry.updatedAt.toISOString(),
      },
      message: 'Suivi Quran mis à jour avec succès',
    });
  } catch (error) {
    console.error('Update quran tracking error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du suivi Quran' },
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

    const existingEntry = await db.quranTracking.findUnique({
      where: { id },
    });

    if (!existingEntry) {
      return NextResponse.json(
        { error: 'Entrée de suivi Quran non trouvée' },
        { status: 404 }
      );
    }

    await db.quranTracking.delete({ where: { id } });

    return NextResponse.json({
      message: 'Suivi Quran supprimé avec succès',
    });
  } catch (error) {
    console.error('Delete quran tracking error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du suivi Quran' },
      { status: 500 }
    );
  }
}
