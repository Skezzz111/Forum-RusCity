import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { users } from '@/db/schema';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const { login, password } = await request.json();

    if (!login || !password) {
      return NextResponse.json({ error: 'Логин и пароль обязательны' }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.login, login)
    });

    if (!user) {
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 400 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 400 });
    }

    const sessionData = { userId: user.id };
    const encryptedSession = await encrypt(sessionData);

    const cookieStore = await cookies();
    cookieStore.set('session', encryptedSession, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
