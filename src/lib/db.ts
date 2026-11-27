import { neon } from '@neondatabase/serverless';
import mysql from 'mysql2/promise';

export interface Message {
  id: string;
  sender_name: string;
  sender_contact: string | null;
  recipient: string | null;
  subject: string;
  content: string;
  color: number;
  is_read: number;
  created_at: string;
}

// Check if PostgreSQL (Vercel Postgres / Neon) is configured
const postgresUrl =
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const isPostgres = Boolean(postgresUrl);

// Neon SQL client instance
function getSql() {
  if (!postgresUrl) {
    throw new Error('Database connection URL is not set');
  }
  return neon(postgresUrl);
}

// MySQL pool fallback for local development with Laragon
let mysqlPool: mysql.Pool | null = null;
function getMysqlPool(): mysql.Pool {
  if (!mysqlPool) {
    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'menfess_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      dateStrings: true,
    });
  }
  return mysqlPool;
}

/**
 * Initialize database - create table if not exists.
 * Supports both PostgreSQL (Vercel) and MySQL (Local Laragon).
 */
export async function initDatabase(): Promise<void> {
  if (isPostgres) {
    const sql = getSql();
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(36) PRIMARY KEY,
        sender_name VARCHAR(255) NOT NULL,
        sender_contact VARCHAR(255),
        recipient VARCHAR(255),
        subject VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        color SMALLINT NOT NULL DEFAULT 0,
        is_read SMALLINT NOT NULL DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read)`;
  } else {
    const p = getMysqlPool();
    const conn = await p.getConnection();
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS \`messages\` (
          \`id\` VARCHAR(36) NOT NULL,
          \`sender_name\` VARCHAR(255) NOT NULL,
          \`sender_contact\` VARCHAR(255) NULL,
          \`recipient\` VARCHAR(255) NULL,
          \`subject\` VARCHAR(255) NOT NULL,
          \`content\` TEXT NOT NULL,
          \`color\` TINYINT(1) NOT NULL DEFAULT 0,
          \`is_read\` TINYINT(1) NOT NULL DEFAULT 0,
          \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (\`id\`),
          INDEX \`idx_is_read\` (\`is_read\`),
          INDEX \`idx_created_at\` (\`created_at\`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
    } finally {
      conn.release();
    }
  }
}

function normalizeDate(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) {
    return val.toISOString().replace('T', ' ').substring(0, 19);
  }
  return String(val);
}

export async function getMessages(): Promise<Message[]> {
  if (isPostgres) {
    const sql = getSql();
    const rows = (await sql`
      SELECT 
        id, sender_name, sender_contact, recipient, 
        subject, content, color, is_read, 
        to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
      FROM messages 
      ORDER BY created_at DESC
    `) as unknown as Message[];
    return rows;
  } else {
    const p = getMysqlPool();
    const [rows] = await p.query('SELECT * FROM `messages` ORDER BY `created_at` DESC');
    return (rows as Message[]).map((r) => ({
      ...r,
      created_at: normalizeDate(r.created_at),
    }));
  }
}

export async function getMessageById(id: string): Promise<Message | undefined> {
  if (isPostgres) {
    const sql = getSql();
    const rows = (await sql`
      SELECT 
        id, sender_name, sender_contact, recipient, 
        subject, content, color, is_read, 
        to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
      FROM messages 
      WHERE id = ${id}
    `) as unknown as Message[];
    return rows[0];
  } else {
    const p = getMysqlPool();
    const [rows] = await p.query('SELECT * FROM `messages` WHERE `id` = ?', [id]);
    const list = rows as Message[];
    if (!list[0]) return undefined;
    return {
      ...list[0],
      created_at: normalizeDate(list[0].created_at),
    };
  }
}

export async function createMessage(
  message: Omit<Message, 'created_at' | 'is_read'>
): Promise<Message> {
  if (isPostgres) {
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO messages (
        id, sender_name, sender_contact, recipient, subject, content, color, is_read
      ) VALUES (
        ${message.id},
        ${message.sender_name},
        ${message.sender_contact},
        ${message.recipient},
        ${message.subject},
        ${message.content},
        ${message.color},
        0
      )
      RETURNING 
        id, sender_name, sender_contact, recipient, 
        subject, content, color, is_read, 
        to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
    `) as unknown as Message[];

    if (!rows[0]) {
      throw new Error('Failed to create message in PostgreSQL');
    }
    return rows[0];
  } else {
    const p = getMysqlPool();
    await p.query(
      `INSERT INTO \`messages\` (\`id\`, \`sender_name\`, \`sender_contact\`, \`recipient\`, \`subject\`, \`content\`, \`color\`, \`is_read\`)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        message.id,
        message.sender_name,
        message.sender_contact,
        message.recipient,
        message.subject,
        message.content,
        message.color,
      ]
    );
    const created = await getMessageById(message.id);
    if (!created) {
      throw new Error('Failed to retrieve newly created message');
    }
    return created;
  }
}

export async function markAsRead(id: string): Promise<void> {
  if (isPostgres) {
    const sql = getSql();
    await sql`UPDATE messages SET is_read = 1 WHERE id = ${id}`;
  } else {
    const p = getMysqlPool();
    await p.query('UPDATE `messages` SET `is_read` = 1 WHERE `id` = ?', [id]);
  }
}

export async function deleteMessage(id: string): Promise<void> {
  if (isPostgres) {
    const sql = getSql();
    await sql`DELETE FROM messages WHERE id = ${id}`;
  } else {
    const p = getMysqlPool();
    await p.query('DELETE FROM `messages` WHERE `id` = ?', [id]);
  }
}

export async function getUnreadCount(): Promise<number> {
  if (isPostgres) {
    const sql = getSql();
    const rows = (await sql`
      SELECT COUNT(*)::int as count FROM messages WHERE is_read = 0
    `) as { count: number }[];
    return rows[0]?.count || 0;
  } else {
    const p = getMysqlPool();
    const [rows] = await p.query('SELECT COUNT(*) as count FROM `messages` WHERE `is_read` = 0');
    return (rows as { count: number }[])[0]?.count || 0;
  }
}

export async function getTotalCount(): Promise<number> {
  if (isPostgres) {
    const sql = getSql();
    const rows = (await sql`
      SELECT COUNT(*)::int as count FROM messages
    `) as { count: number }[];
    return rows[0]?.count || 0;
  } else {
    const p = getMysqlPool();
    const [rows] = await p.query('SELECT COUNT(*) as count FROM `messages`');
    return (rows as { count: number }[])[0]?.count || 0;
  }
}

export async function closePool(): Promise<void> {
  if (mysqlPool) {
    await mysqlPool.end();
    mysqlPool = null;
  }
}
