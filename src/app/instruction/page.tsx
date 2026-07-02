export default function InstructionPage() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 max-w-4xl mx-auto text-gray-300 space-y-6">
      <h1 className="text-3xl font-bold text-white mb-6">Инструкция по установке</h1>
      
      <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg">
        <h2 className="font-bold text-lg mb-2">Важно: Почему нельзя использовать GitHub Pages</h2>
        <p>
          GitHub Pages предназначен <strong>исключительно для статических сайтов</strong> (HTML, CSS, JS). 
          Данный форум является полноценным Fullstack приложением, использующим <strong>Next.js с серверным рендерингом (SSR), серверные действия (Server Actions) и базу данных PostgreSQL</strong>. 
          Поэтому его невозможно разместить на GitHub Pages, так как там нет поддержки выполнения Node.js кода и баз данных.
        </p>
      </div>

      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Рекомендуемый хостинг (Vercel)</h2>
      <p>Для деплоя данного приложения идеально подходит платформа <strong>Vercel</strong> (создатели Next.js). Это бесплатно для небольших проектов.</p>
      
      <ol className="list-decimal list-inside space-y-4">
        <li>Загрузите ваш код в репозиторий на <strong>GitHub</strong>.</li>
        <li>Зарегистрируйтесь на <a href="https://vercel.com" target="_blank" className="text-blue-400 hover:underline">Vercel</a> используя ваш GitHub аккаунт.</li>
        <li>Создайте базу данных PostgreSQL. Рекомендуется использовать бесплатные решения, например <strong>Neon.tech</strong> или <strong>Supabase</strong>. Скопируйте строку подключения (Connection String).</li>
        <li>В панели управления Vercel нажмите "Add New Project" и выберите ваш репозиторий.</li>
        <li>В разделе <strong>Environment Variables</strong> добавьте следующие переменные:
          <ul className="list-disc list-inside ml-6 mt-2 text-gray-400">
            <li><code>DATABASE_URL</code> — строка подключения к вашей PostgreSQL.</li>
            <li><code>JWT_SECRET</code> — любая случайная строка (пароль) для шифрования сессий.</li>
          </ul>
        </li>
        <li>Нажмите кнопку <strong>Deploy</strong>. Vercel автоматически соберет и запустит проект.</li>
      </ol>

      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Настройка базы данных после деплоя</h2>
      <p>После первого запуска вам необходимо создать таблицы в базе данных. Для этого:</p>
      <ul className="list-disc list-inside space-y-2">
        <li>Склонируйте репозиторий на свой компьютер.</li>
        <li>Установите зависимости: <code>npm install</code></li>
        <li>Создайте файл <code>.env</code> в корне проекта и добавьте туда ваш <code>DATABASE_URL</code>.</li>
        <li>Выполните команду применения схемы базы данных: <code>npx drizzle-kit push</code></li>
        <li>Готово! Теперь таблицы созданы, и форум полностью функционирует. <strong>Первый зарегистрированный пользователь автоматически получит права Администратора.</strong></li>
      </ul>
    </div>
  );
}
