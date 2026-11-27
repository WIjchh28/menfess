import { NextResponse } from 'next/server';
import { getMessageById, initDatabase } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await initDatabase();
    const { id } = await params;
    const message = await getMessageById(id);

    if (!message) {
      return NextResponse.json({ error: 'Pesan tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Error fetching message by ID:', error);
    return NextResponse.json({ error: 'Gagal mengambil data pesan' }, { status: 500 });
  }
}
