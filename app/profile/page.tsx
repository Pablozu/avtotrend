'use client';

import { useMemo } from 'react';
import { getTelegramUser, isTelegramEnv } from '@/lib/telegram';

export default function ProfilePage() {
  const user = useMemo(() => getTelegramUser(), []);
  const inTg = useMemo(() => isTelegramEnv(), []);

  return (
    <main>
      <h1 className="page-title">Профиль</h1>

      <div className="mt-8 space-y-6">
        <section>
          <p className="caption">Окружение</p>
          <p className="mt-2 text-[1rem] font-medium text-white">
            {inTg ? 'Telegram' : 'Браузер'}
          </p>
        </section>

        <section>
          <p className="caption">Аккаунт</p>
          {user ? (
            <dl className="mt-3 space-y-3">
              <div>
                <dt className="caption">ID</dt>
                <dd className="mt-0.5 text-[0.9375rem] text-white">{user.id}</dd>
              </div>
              <div>
                <dt className="caption">Username</dt>
                <dd className="mt-0.5 text-[0.9375rem] text-white">{user.username ?? '—'}</dd>
              </div>
              <div>
                <dt className="caption">Имя</dt>
                <dd className="mt-0.5 text-[0.9375rem] text-white">{user.first_name ?? '—'}</dd>
              </div>
            </dl>
          ) : (
            <p className="caption mt-3">Данные Telegram недоступны</p>
          )}
        </section>
      </div>
    </main>
  );
}
