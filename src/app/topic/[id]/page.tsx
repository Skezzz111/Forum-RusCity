import { db } from '@/db';
import { topics, posts } from '@/db/schema';
import { eq, desc, asc } from 'drizzle-orm';
import { getUser } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';

export default async function TopicPage({ params }: { params: { id: string } }) {
  const topicId = parseInt(params.id);
  if (isNaN(topicId)) notFound();

  const topic = await db.query.topics.findFirst({
    where: eq(topics.id, topicId),
    with: { forum: true }
  });

  if (!topic) notFound();

  const allPosts = await db.query.posts.findMany({
    where: eq(posts.topicId, topicId),
    with: { 
      author: {
        with: { role: true }
      }
    },
    orderBy: [asc(posts.createdAt)]
  });

  const currentUser = await getUser();

  async function createPost(formData: FormData) {
    'use server';
    const user = await getUser();
    if (!user) throw new Error('Unauthorized');
    if (user.isMuted || user.isBanned) throw new Error('You cannot post');

    const content = formData.get('content') as string;

    await db.insert(posts).values({
      topicId,
      userId: user.id,
      content,
    });

    revalidatePath(`/topic/${topicId}`);
  }

  async function deleteTopic() {
    'use server';
    const user = await getUser();
    if (!user || (!user.role?.isAdmin && !user.role?.isModerator)) throw new Error('Unauthorized');
    
    const t = await db.query.topics.findFirst({ where: eq(topics.id, topicId) });
    if (!t) return;

    await db.delete(topics).where(eq(topics.id, topicId));
    revalidatePath(`/forum/${t.forumId}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="text-sm text-gray-400 mb-2">
            <Link href="/" className="hover:text-blue-400">Главная</Link>
            <span className="mx-2">/</span>
            <Link href={`/forum/${topic.forumId}`} className="hover:text-blue-400">{topic.forum.name}</Link>
          </div>
          <h1 className="text-3xl font-bold text-white">{topic.title}</h1>
        </div>
        {(currentUser?.role?.isAdmin || currentUser?.role?.isModerator) && (
          <form action={deleteTopic}>
            <button type="submit" className="text-red-400 hover:text-red-300 bg-red-500/10 px-4 py-2 rounded-lg text-sm font-medium">Удалить тему</button>
          </form>
        )}
      </div>

      <div className="space-y-4">
        {allPosts.map((post, index) => (
          <div key={post.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col sm:flex-row">
            <div className="bg-gray-800/50 p-6 sm:w-64 border-b sm:border-b-0 sm:border-r border-gray-800 flex flex-col items-center text-center shrink-0">
              <Link href={`/profile/${post.author.id}`} className="block">
                <div className="w-24 h-24 rounded-full border-2 border-gray-700 bg-gray-800 overflow-hidden mb-3 mx-auto">
                  {post.author.avatarUrl ? (
                    <img src={post.author.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl text-gray-500 font-bold uppercase">
                      {post.author.nickname?.[0] || post.author.login[0]}
                    </div>
                  )}
                </div>
                <div className="font-bold text-white hover:underline">{post.author.nickname || post.author.login}</div>
              </Link>
              {post.author.role && (
                <div className="mt-2 text-xs px-2 py-1 rounded" style={{ backgroundColor: `${post.author.role.color || '#fff'}20`, color: post.author.role.color || '#fff' }}>
                  {post.author.role.name}
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="text-xs text-gray-500 mb-4 border-b border-gray-800 pb-2">
                {new Date(post.createdAt).toLocaleString('ru-RU')}
                {index === 0 && <span className="ml-2 text-blue-400 font-medium">#1</span>}
              </div>
              <div className="text-gray-200 whitespace-pre-wrap flex-1">
                {post.content}
              </div>
            </div>
          </div>
        ))}
      </div>

      {currentUser && !currentUser.isMuted && !currentUser.isBanned && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mt-8">
          <h3 className="text-lg font-bold text-white mb-4">Написать ответ</h3>
          <form action={createPost} className="space-y-4">
            <textarea name="content" required rows={4} placeholder="Ваше сообщение..." className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white resize-none" />
            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">Ответить</button>
            </div>
          </form>
        </div>
      )}

      {currentUser?.isMuted && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 text-yellow-500 p-4 rounded-xl mt-8">
          Вы в муте и не можете писать сообщения.
        </div>
      )}

      {!currentUser && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mt-8 text-center text-gray-400">
          Пожалуйста, <Link href="/login" className="text-blue-400 hover:underline">войдите</Link> или <Link href="/register" className="text-blue-400 hover:underline">зарегистрируйтесь</Link>, чтобы оставить сообщение.
        </div>
      )}
    </div>
  );
}
