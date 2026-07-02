import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getUser } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const currentUser = await getUser();
  const profileId = parseInt(params.id);

  if (isNaN(profileId)) notFound();

  const profile = await db.query.users.findFirst({
    where: eq(users.id, profileId),
    with: { role: true }
  });

  if (!profile) notFound();

  const isOwner = currentUser?.id === profileId;

  async function updateProfile(formData: FormData) {
    'use server';
    const user = await getUser();
    if (!user || user.id !== profileId) throw new Error('Unauthorized');
    
    const nickname = formData.get('nickname') as string;
    const bio = formData.get('bio') as string;
    const avatarUrl = formData.get('avatarUrl') as string;
    const bannerUrl = formData.get('bannerUrl') as string;

    await db.update(users).set({ nickname, bio, avatarUrl, bannerUrl }).where(eq(users.id, profileId));
    revalidatePath(`/profile/${profileId}`);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden relative">
        <div className="h-48 bg-gray-800 relative">
          {profile.bannerUrl && (
            <img src={profile.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-16 left-8">
            <div className="w-32 h-32 rounded-full border-4 border-gray-900 bg-gray-800 overflow-hidden">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl text-gray-500 font-bold uppercase">
                  {profile.nickname?.[0] || profile.login[0]}
                </div>
              )}
            </div>
          </div>
          <div className="ml-40 pt-4 flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                {profile.nickname || profile.login}
                {profile.role && (
                  <span className="text-sm px-2 py-1 rounded" style={{ backgroundColor: `${profile.role.color || '#fff'}20`, color: profile.role.color || '#fff' }}>
                    {profile.role.name}
                  </span>
                )}
              </h1>
              <p className="text-gray-400 mt-1">@{profile.login}</p>
            </div>
            {(profile.isBanned || profile.isMuted) && (
              <div className="flex gap-2">
                {profile.isBanned && <span className="bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-sm font-medium border border-red-500/50">Заблокирован</span>}
                {profile.isMuted && <span className="bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-full text-sm font-medium border border-yellow-500/50">В муте</span>}
              </div>
            )}
          </div>
          {profile.bio && (
            <div className="mt-8 text-gray-300">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">О себе</h3>
              <p className="whitespace-pre-wrap">{profile.bio}</p>
            </div>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Редактировать профиль</h2>
          <form action={updateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Никнейм</label>
              <input type="text" name="nickname" defaultValue={profile.nickname || ''} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Ссылка на аватарку (URL)</label>
              <input type="url" name="avatarUrl" defaultValue={profile.avatarUrl || ''} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Ссылка на баннер (URL)</label>
              <input type="url" name="bannerUrl" defaultValue={profile.bannerUrl || ''} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Описание профиля</label>
              <textarea name="bio" defaultValue={profile.bio || ''} rows={4} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white resize-none" />
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">Сохранить изменения</button>
          </form>
        </div>
      )}
    </div>
  );
}
