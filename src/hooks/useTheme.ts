import { useEffect } from 'react';
import { useUiStore } from '../stores/uiStore';

export function useTheme(): { isDark: boolean; toggleTheme: () => void } {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  const systemDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const darkActive = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', darkActive);
    };

    apply();

    if (theme === 'system') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', apply);
      return () => mql.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);

  return { isDark, toggleTheme };
}
