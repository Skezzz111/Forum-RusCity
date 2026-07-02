import Link from 'next/link';
import Image from 'next/image';
import { getUser } from '@/lib/auth';
import LogoutButton from './LogoutButton';

export default async function Navbar() {
  const user = await getUser();

  return (
    <nav className="bg-gray-900 border-b border-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-3">
              <Image src="/logo.jpg" alt="RusCity Life RP" width={40} height={40} className="rounded-md" />
              <span className="font-bold text-xl tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-red-500">
                RusCity Life
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/instruction" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
              Инструкция (Деплой)
            </Link>
            {user ? (
              <>
                {user.role?.isAdmin && (
                  <Link href="/admin" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                    Админ-панель
                  </Link>
                )}
                <Link href={`/profile/${user.id}`} className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-700" />
                  )}
                  {user.nickname || user.login}
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                  Войти
                </Link>
                <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
