// Đã chuyển sang Expense Tracker. File này không còn sử dụng.

// Đã chuyển sang Expense Tracker. File này không còn sử dụng.

import { NextResponse } from 'next/server';
import { getAddress } from '@chopinframework/next';
import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'src', 'lib', 'seed.db');

async function getDB(): Promise<Database> {
  return open({ filename: DB_PATH, driver: sqlite3.Database });
}

// GET: Lấy danh sách todo của user
export async function GET(request: Request) {
  const db = await getDB();
  const address = await getAddress();
  await db.exec(`CREATE TABLE IF NOT EXISTS todos (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, content TEXT NOT NULL, done INTEGER DEFAULT 0)`);
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const todos = await db.all(`SELECT id, content, done FROM todos WHERE address = ?`, [address]);
  return NextResponse.json({ todos });
}

// POST: Thêm một todo mới
export async function POST(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS todos (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, content TEXT NOT NULL, done INTEGER DEFAULT 0)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { content } = body;
  if (!content || typeof content !== 'string') return NextResponse.json({ error: 'Invalid content' }, { status: 400 });
  const result = await db.run(`INSERT INTO todos (address, content, done) VALUES (?, ?, 0)`, [address, content]);
  return NextResponse.json({ success: true, id: result.lastID });
}

// PUT: Đánh dấu hoàn thành hoặc sửa nội dung
export async function PUT(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS todos (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, content TEXT NOT NULL, done INTEGER DEFAULT 0)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { id, content, done } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const todo = await db.get(`SELECT * FROM todos WHERE id = ? AND address = ?`, [id, address]);
  if (!todo) return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
  if (typeof content === 'string') {
    await db.run(`UPDATE todos SET content = ? WHERE id = ?`, [content, id]);
  }
  if (typeof done === 'boolean') {
    await db.run(`UPDATE todos SET done = ? WHERE id = ?`, [done ? 1 : 0, id]);
  }
  return NextResponse.json({ success: true });
}

// DELETE: Xóa todo
export async function DELETE(request: Request) {
  const db = await getDB();
  await db.exec(`CREATE TABLE IF NOT EXISTS todos (id INTEGER PRIMARY KEY AUTOINCREMENT, address TEXT, content TEXT NOT NULL, done INTEGER DEFAULT 0)`);
  const address = await getAddress();
  if (!address) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  const body = await request.json();
  const { id } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await db.run(`DELETE FROM todos WHERE id = ? AND address = ?`, [id, address]);
  return NextResponse.json({ success: true });
}
