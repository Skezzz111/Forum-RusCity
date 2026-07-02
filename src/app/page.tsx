import { db } from '@/db';
import Link from 'next/link';

export default async function HomePage() {
  const categories = await db.query.categories.findMany({
    with: {
      forums: {
        orderBy: (forums, { asc }) => [asc(forums.order)]
      }
    },
    orderBy: (categories, { asc }) => [asc(categories.order)]
  });

  if (categories.length === 0) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-semibold text-gray-300">Форум пока пуст</h2>
        <p className="text-gray-500 mt-2">Администраторы скоро добавят разделы.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <div key={category.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-sm">
          <div className="bg-gray-800/50 px-6 py-4 border-b border-gray-800">
            <h2 className="text-xl font-semibold text-white">{category.name}</h2>
            {category.description && (
              <p className="text-sm text-gray-400 mt-1">{category.description}</p>
            )}
          </div>
          <div className="divide-y divide-gray-800">
            {category.forums.map((forum) => (
              <div key={forum.id} className="px-6 py-5 hover:bg-gray-800/30 transition-colors">
                <Link href={`/forum/${forum.id}`} className="block">
                  <h3 className="text-lg font-medium text-blue-400 hover:underline">{forum.name}</h3>
                  {forum.description && (
                    <p className="text-sm text-gray-400 mt-1">{forum.description}</p>
                  )}
                </Link>
              </div>
            ))}
            {category.forums.length === 0 && (
              <div className="px-6 py-4 text-sm text-gray-500">В этом разделе пока нет подразделов</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
