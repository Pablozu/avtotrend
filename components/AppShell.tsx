import type { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh max-w-md bg-app-bg text-white">
      <div className="relative px-5 pb-28 pt-6">{children}</div>
    </div>
  );
}
