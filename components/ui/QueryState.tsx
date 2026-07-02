'use client';

import type { ReactNode } from 'react';

export function LoadingBlock({ label = 'Загрузка…' }: { label?: string }) {
  return (
    <p className="caption py-12 text-center" role="status">
      {label}
    </p>
  );
}

export function ErrorBlock({
  message = 'Не удалось загрузить данные',
  onRetry
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="py-8 text-center">
      <p className="text-[0.9375rem] text-red-400/90">{message}</p>
      {onRetry ? (
        <button type="button" className="btn-ghost mt-4" onClick={onRetry}>
          Повторить
        </button>
      ) : null}
    </div>
  );
}

export function QueryGate({
  isLoading,
  isError,
  errorMessage,
  onRetry,
  isEmpty,
  emptyMessage,
  children
}: {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
}) {
  if (isLoading) return <LoadingBlock />;
  if (isError) return <ErrorBlock message={errorMessage} onRetry={onRetry} />;
  if (isEmpty) {
    return <p className="caption py-8 text-center">{emptyMessage ?? 'Нет данных'}</p>;
  }
  return <>{children}</>;
}
