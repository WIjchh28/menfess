import { NextResponse } from 'next/server';
import { 
  getMessages, 
  getTotalCount, 
  getUnreadCount, 
  createMessage, 
  markAsRead, 
  deleteMessage,
  initDatabase
} from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// Initialize database on first request
let dbInitialized = false;

async function ensureDbInit() {
  if (!dbInitialized) {
    await initDatabase();
    dbInitialized = true;
  }
}

export async function GET() {
  try {
    await ensureDbInit();
    const messages = await getMessages();
    const total = await getTotalCount();
    const unread = await getUnreadCount();
    return NextResponse.json({ messages, total, unread });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureDbInit();
    const body = await request.json();
    const { sender_name, sender_contact, recipient, subject, content, color } = body;

    if (!sender_name || !subject || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const message = await createMessage({
      id: uuidv4(),
      sender_name,
      sender_contact: sender_contact || null,
      recipient: recipient || null,
      subject,
      content,
      color: typeof color === 'number' ? color : 0,
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ error: 'Failed to create message' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await ensureDbInit();
    const body = await request.json();
    const { id, action } = body;

    if (action === 'read') {
      await markAsRead(id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
  }
}

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

export async function DELETE(request: Request) {
  try {
    await ensureDbInit();
    const body = await request.json();
    const { id, admin_password } = body;
    const authHeader = request.headers.get('x-admin-key');

    // Cek hak akses admin
    const isAuthorized = authHeader === ADMIN_PASSWORD || admin_password === ADMIN_PASSWORD;
    if (!isAuthorized) {
      return NextResponse.json(
        { error: 'Akses ditolak: Hanya admin yang dapat menghapus pesan.' }, 
        { status: 403 }
      );
    }

    if (!id) {
      return NextResponse.json({ error: 'Missing message ID' }, { status: 400 });
    }

    await deleteMessage(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
  }
}