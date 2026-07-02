import { db } from '@/db';
import { categories, forums } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getUser } from '@/lib/auth';

async function requireAdmin() {
  const user = await getUser();
  if (!user || !user.role?.isAdmin) throw new Error('Unauthorized');
}

export default async function AdminCategoriesPage() {
  const allCategories = await db.query.categories.findMany({
    with: { forums: true },
    orderBy: (categories, { asc }) => [asc(categories.order)]
  });

  async function createCategory(formData: FormData) {
    'use server';
    await requireAdmin();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const order = parseInt(formData.get('order') as string || '0');
    await db.insert(categories).values({ name, description, order });
    revalidatePath('/admin/categories');
    revalidatePath('/');
  }

  async function deleteCategory(formData: FormData) {
    'use server';
    await requireAdmin();
    const id = parseInt(formData.get('id') as string);
    await db.delete(categories).where(eq(categories.id, id));
    revalidatePath('/admin/categories');
    revalidatePath('/');
  }

  async function createForum(formData: FormData) {
    'use server';
    await requireAdmin();
    const categoryId = parseInt(formData.get('categoryId') as string);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const order = parseInt(formData.get('order') as string || '0');
    await db.insert(forums).values({ categoryId, name, description, order });
    revalidatePath('/admin/categories');
    revalidatePath('/');
  }

  async function deleteForum(formData: FormData) {
    'use server';
    await requireAdmin();
    const id = parseInt(formData.get('id') as string);
    await db.delete(forums).where(eq(forums.id, id));
    revalidatePath('/admin/categories');
    revalidatePath('/');
  }

  return (
    <div className="space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Создать раздел (Категорию)</h2>
        <form action={createCategory} className="flex gap-4">
          <input type="text" name="name" placeholder="Название" required className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <input type="text" name="description" placeholder="Описание" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <input type="number" name="order" placeholder="Сортировка" className="w-24 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">Создать</button>
        </form>
      </div>

      <div className="space-y-6">
        {allCategories.map(cat => (
          <div key={cat.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="bg-gray-800/50 p-4 border-b border-gray-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white">{cat.name} <span className="text-sm text-gray-500 font-normal">({cat.order})</span></h3>
                <p className="text-sm text-gray-400">{cat.description}</p>
              </div>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={cat.id} />
                <button type="submit" className="text-red-400 hover:text-red-300 text-sm">Удалить раздел</button>
              </form>
            </div>
            
            <div className="p-4 space-y-4">
              <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Подразделы</h4>
              <ul className="space-y-2">
                {cat.forums.map(forum => (
                  <li key={forum.id} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div>
                      <div className="font-medium text-white">{forum.name}</div>
                      <div className="text-sm text-gray-400">{forum.description}</div>
                    </div>
                    <form action={deleteForum}>
                      <input type="hidden" name="id" value={forum.id} />
                      <button type="submit" className="text-red-400 hover:text-red-300 text-sm">Удалить</button>
                    </form>
                  </li>
                ))}
              </ul>

              <form action={createForum} className="flex gap-4 mt-4 pt-4 border-t border-gray-800">
                <input type="hidden" name="categoryId" value={cat.id} />
                <input type="text" name="name" placeholder="Название подраздела" required className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm" />
                <input type="text" name="description" placeholder="Описание" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm" />
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm">Добавить</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
