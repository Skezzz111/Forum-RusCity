import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';
import { eq, or } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const { login, email, password, repeatPassword } = await request.json();

    if (!login || !email || !password || !repeatPassword) {
      return NextResponse.json({ error: 'Все поля обязательны' }, { status: 400 });
    }

    if (password !== repeatPassword) {
      return NextResponse.json({ error: 'Пароли не совпадают' }, { status: 400 });
    }

    const existingUser = await db.query.users.findFirst({
      where: or(eq(users.login, login), eq(users.email, email))
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Пользователь с таким логином или email уже существует' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const usersCount = await db.query.users.findMany();
    const isFirstUser = usersCount.length === 0;

    let roleId = null;
    if (isFirstUser) {
      const adminRole = await db.query.roles.findFirst({ where: eq(roles.name, 'Admin') });
      if (!adminRole) {
        const [newRole] = await db.insert(roles).values({
          name: 'Admin',
          isAdmin: true,
          color: '#ff0000'
        }).returning();
        roleId = newRole.id;
      } else {
        roleId = adminRole.id;
      }
    }

    const [newUser] = await db.insert(users).values({
      login,
      email,
      passwordHash,
      nickname: login,
      roleId,
    }).returning();

    const sessionData = { userId: newUser.id };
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
    console.error('Register error', error);
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
