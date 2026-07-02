import { db } from '@/db';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getUser } from '@/lib/auth';

async function requireAdmin() {
  const user = await getUser();
  if (!user || !user.role?.isAdmin) throw new Error('Unauthorized');
}

export default async function AdminRolesPage() {
  const allRoles = await db.query.roles.findMany({
    orderBy: (roles, { asc }) => [asc(roles.id)]
  });

  async function createRole(formData: FormData) {
    'use server';
    await requireAdmin();
    const name = formData.get('name') as string;
    const color = formData.get('color') as string;
    const isAdmin = formData.get('isAdmin') === 'on';
    const isModerator = formData.get('isModerator') === 'on';
    await db.insert(roles).values({ name, color, isAdmin, isModerator });
    revalidatePath('/admin/roles');
  }

  async function deleteRole(formData: FormData) {
    'use server';
    await requireAdmin();
    const id = parseInt(formData.get('id') as string);
    await db.delete(roles).where(eq(roles.id, id));
    revalidatePath('/admin/roles');
  }

  return (
    <div className="space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Создать роль</h2>
        <form action={createRole} className="flex gap-4 items-center flex-wrap">
          <input type="text" name="name" placeholder="Название роли" required className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <input type="color" name="color" defaultValue="#ffffff" className="w-12 h-10 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer" />
          <label className="flex items-center gap-2 text-gray-300">
            <input type="checkbox" name="isAdmin" className="rounded bg-gray-800 border-gray-700" />
            Админ
          </label>
          <label className="flex items-center gap-2 text-gray-300">
            <input type="checkbox" name="isModerator" className="rounded bg-gray-800 border-gray-700" />
            Модератор
          </label>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg ml-auto">Создать</button>
        </form>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-gray-400">
          <thead className="bg-gray-800/50 text-xs uppercase border-b border-gray-800">
            <tr>
              <th className="px-6 py-4 font-medium text-white">ID</th>
              <th className="px-6 py-4 font-medium text-white">Название</th>
              <th className="px-6 py-4 font-medium text-white">Права</th>
              <th className="px-6 py-4 font-medium text-white text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {allRoles.map(role => (
              <tr key={role.id} className="hover:bg-gray-800/30">
                <td className="px-6 py-4">{role.id}</td>
                <td className="px-6 py-4">
                  <span style={{ color: role.color || '#fff' }} className="font-semibold">{role.name}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {role.isAdmin && <span className="bg-red-500/10 text-red-400 px-2 py-1 rounded text-xs">Админ</span>}
                    {role.isModerator && <span className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-xs">Модератор</span>}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <form action={deleteRole}>
                    <input type="hidden" name="id" value={role.id} />
                    <button type="submit" className="text-red-400 hover:text-red-300">Удалить</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
