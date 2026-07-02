export type TelegramUser = {

  id: number;

  username?: string;

  first_name?: string;

};



export type TelegramWebApp = {

  initData?: string;

  initDataUnsafe?: {

    user?: TelegramUser;

  };

  themeParams?: Record<string, string>;

  colorScheme?: 'light' | 'dark';

  expand: () => void;

  ready: () => void;

  HapticFeedback?: {

    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;

    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;

    selectionChanged: () => void;

  };

};



declare global {

  interface Window {

    Telegram?: {

      WebApp?: TelegramWebApp;

    };

  }

}



export function getTelegramWebApp(): TelegramWebApp | null {

  return typeof window !== 'undefined' ? (window.Telegram?.WebApp ?? null) : null;

}



export function isTelegramEnv(): boolean {

  return !!getTelegramWebApp();

}



export function initTelegram(): TelegramWebApp | null {

  return getTelegramWebApp();

}



export function getTelegramUser(): TelegramUser | null {

  const tg = getTelegramWebApp();

  return tg?.initDataUnsafe?.user ?? null;

}



export function hapticImpact(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'light') {

  const tg = getTelegramWebApp();

  tg?.HapticFeedback?.impactOccurred(style);

}



export function hapticSuccess() {

  const tg = getTelegramWebApp();

  tg?.HapticFeedback?.notificationOccurred('success');

}

