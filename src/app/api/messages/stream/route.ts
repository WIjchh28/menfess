import { NextRequest } from 'next/server';
import { getMessages, getTotalCount, getUnreadCount, initDatabase } from '@/lib/db';

let dbInitialized = false;

async function ensureDbInit() {
  if (!dbInitialized) {
    try {
      await initDatabase();
      dbInitialized = true;
    } catch (e) {
      console.error('Database init error in stream:', e);
    }
  }
}

export async function GET(request: NextRequest) {
  await ensureDbInit();

  const responseStream = new TransformStream();
  const writer = responseStream.writable.getWriter();
  const encoder = new TextEncoder();
  let isClosed = false;
  let interval: NodeJS.Timeout | null = null;

  const cleanup = async () => {
    if (isClosed) return;
    isClosed = true;
    if (interval) clearInterval(interval);
    try {
      await writer.close();
    } catch {}
  };

  request.signal.addEventListener('abort', () => {
    cleanup();
  });

  const sendUpdate = async () => {
    if (isClosed) return;
    try {
      const messages = await getMessages();
      const total = await getTotalCount();
      const unread = await getUnreadCount();
      const data = JSON.stringify({ messages, total, unread });
      await writer.write(encoder.encode(`data: ${data}\n\n`));
    } catch {
      cleanup();
    }
  };

  // Start background sending
  (async () => {
    await sendUpdate();
    if (!isClosed) {
      interval = setInterval(async () => {
        if (isClosed) {
          if (interval) clearInterval(interval);
          return;
        }
        await sendUpdate();
      }, 2000);
    }
  })();

  return new Response(responseStream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform, no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
