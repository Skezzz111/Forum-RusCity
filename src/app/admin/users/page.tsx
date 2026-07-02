import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getUser } from '@/lib/auth';

async function requireAdmin() {
  const user = await getUser();
  if (!user || !user.role?.isAdmin) throw new Error('Unauthorized');
}

export default async function AdminUsersPage() {
  const allUsers = await db.query.users.findMany({
    with: { role: true },
    orderBy: (users, { desc }) => [desc(users.createdAt)]
  });

  const allRoles = await db.query.roles.findMany();

  async function updateUserRole(formData: FormData) {
    'use server';
    await requireAdmin();
    const userId = parseInt(formData.get('userId') as string);
    const roleId = formData.get('roleId') as string;
    await db.update(users).set({ roleId: roleId ? parseInt(roleId) : null }).where(eq(users.id, userId));
    revalidatePath('/admin/users');
  }

  async function toggleMute(formData: FormData) {
    'use server';
    await requireAdmin();
    const userId = parseInt(formData.get('userId') as string);
    const isMuted = formData.get('isMuted') === 'true';
    await db.update(users).set({ isMuted: !isMuted }).where(eq(users.id, userId));
    revalidatePath('/admin/users');
  }

  async function toggleBan(formData: FormData) {
    'use server';
    await requireAdmin();
    const userId = parseInt(formData.get('userId') as string);
    const isBanned = formData.get('isBanned') === 'true';
    await db.update(users).set({ isBanned: !isBanned }).where(eq(users.id, userId));
    revalidatePath('/admin/users');
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <table className="w-full text-left text-sm text-gray-400">
        <thead className="bg-gray-800/50 text-xs uppercase border-b border-gray-800">
          <tr>
            <th className="px-6 py-4 font-medium text-white">Пользователь</th>
            <th className="px-6 py-4 font-medium text-white">Роль</th>
            <th className="px-6 py-4 font-medium text-white">Статус</th>
            <th className="px-6 py-4 font-medium text-white text-right">Действия</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {allUsers.map(user => (
            <tr key={user.id} className="hover:bg-gray-800/30">
              <td className="px-6 py-4">
                <div className="font-semibold text-white">{user.nickname || user.login}</div>
                <div className="text-xs text-gray-500">{user.email}</div>
              </td>
              <td className="px-6 py-4">
                <form action={updateUserRole} className="flex items-center gap-2">
                  <input type="hidden" name="userId" value={user.id} />
                  <select 
                    name="roleId" 
                    defaultValue={user.roleId || ''} 
                    className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white focus:outline-none"
                    onChange={(e) => e.target.form?.requestSubmit()}
                  >
                    <option value="">Пользователь</option>
                    {allRoles.map(role => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </form>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-2">
                  {user.isMuted && <span className="bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded text-xs">Мут</span>}
                  {user.isBanned && <span className="bg-red-500/10 text-red-500 px-2 py-1 rounded text-xs">Бан</span>}
                  {!user.isMuted && !user.isBanned && <span className="text-green-500 px-2 py-1 rounded text-xs">Активен</span>}
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex justify-end gap-3">
                  <form action={toggleMute}>
                    <input type="hidden" name="userId" value={user.id} />
                    <input type="hidden" name="isMuted" value={user.isMuted ? 'true' : 'false'} />
                    <button type="submit" className={user.isMuted ? "text-yellow-500 hover:text-yellow-400" : "text-gray-400 hover:text-yellow-500"}>
                      {user.isMuted ? 'Размутить' : 'Замутить'}
                    </button>
                  </form>
                  <form action={toggleBan}>
                    <input type="hidden" name="userId" value={user.id} />
                    <input type="hidden" name="isBanned" value={user.isBanned ? 'true' : 'false'} />
                    <button type="submit" className={user.isBanned ? "text-red-500 hover:text-red-400" : "text-gray-400 hover:text-red-500"}>
                      {user.isBanned ? 'Разбанить' : 'Забанить'}
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
