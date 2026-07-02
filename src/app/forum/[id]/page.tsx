import { db } from '@/db';
import { forums, topics, posts } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getUser } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';

export default async function ForumPage({ params }: { params: { id: string } }) {
  const forumId = parseInt(params.id);
  if (isNaN(forumId)) notFound();

  const forum = await db.query.forums.findFirst({
    where: eq(forums.id, forumId),
    with: { category: true }
  });

  if (!forum) notFound();

  const allTopics = await db.query.topics.findMany({
    where: eq(topics.forumId, forumId),
    with: { author: true },
    orderBy: [desc(topics.createdAt)]
  });

  const currentUser = await getUser();

  async function createTopic(formData: FormData) {
    'use server';
    const user = await getUser();
    if (!user) throw new Error('Unauthorized');
    if (user.isMuted || user.isBanned) throw new Error('You cannot post');

    const title = formData.get('title') as string;
    const content = formData.get('content') as string;

    const [newTopic] = await db.insert(topics).values({
      forumId,
      userId: user.id,
      title,
    }).returning();

    await db.insert(posts).values({
      topicId: newTopic.id,
      userId: user.id,
      content,
    });

    revalidatePath(`/forum/${forumId}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="text-sm text-gray-400 mb-2">
            <Link href="/" className="hover:text-blue-400">Главная</Link>
            <span className="mx-2">/</span>
            <span>{forum.category.name}</span>
          </div>
          <h1 className="text-3xl font-bold text-white">{forum.name}</h1>
          {forum.description && <p className="text-gray-400 mt-2">{forum.description}</p>}
        </div>
      </div>

      {currentUser && !currentUser.isMuted && !currentUser.isBanned && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold text-white mb-4">Создать новую тему</h2>
          <form action={createTopic} className="space-y-4">
            <input type="text" name="title" placeholder="Заголовок темы" required className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
            <textarea name="content" placeholder="Сообщение" required rows={4} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white resize-none" />
            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">Опубликовать</button>
            </div>
          </form>
        </div>
      )}

      {currentUser?.isMuted && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-500 p-4 rounded-xl mb-8">
          Вы в муте и не можете создавать темы.
        </div>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="bg-gray-800/50 px-6 py-4 border-b border-gray-800 flex text-sm font-semibold text-gray-400 uppercase tracking-wider">
          <div className="flex-1">Тема</div>
          <div className="w-48 text-right">Автор</div>
        </div>
        <div className="divide-y divide-gray-800">
          {allTopics.map(topic => (
            <div key={topic.id} className="px-6 py-4 flex items-center hover:bg-gray-800/30 transition-colors">
              <div className="flex-1">
                <Link href={`/topic/${topic.id}`} className="text-lg font-medium text-blue-400 hover:underline">
                  {topic.title}
                </Link>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(topic.createdAt).toLocaleString('ru-RU')}
                </div>
              </div>
              <div className="w-48 text-right text-sm">
                <Link href={`/profile/${topic.author.id}`} className="text-gray-300 hover:text-white flex items-center justify-end gap-2">
                  {topic.author.nickname || topic.author.login}
                  {topic.author.avatarUrl ? (
                    <img src={topic.author.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-700" />
                  )}
                </Link>
              </div>
            </div>
          ))}
          {allTopics.length === 0 && (
            <div className="px-6 py-8 text-center text-gray-500">
              В этом подразделе пока нет тем.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
