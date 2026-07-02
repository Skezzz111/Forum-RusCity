import { getUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  if (!user || !user.role?.isAdmin) {
    redirect('/');
  }

  return (
    <div className="flex gap-8">
      <aside className="w-64 bg-gray-900 border border-gray-800 rounded-xl p-4 shrink-0 h-fit">
        <h2 className="text-xl font-bold text-white mb-4 px-2">Управление</h2>
        <nav className="flex flex-col gap-1">
          <Link href="/admin/categories" className="px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">Разделы форума</Link>
          <Link href="/admin/roles" className="px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">Роли</Link>
          <Link href="/admin/users" className="px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">Пользователи</Link>
        </nav>
      </aside>
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
