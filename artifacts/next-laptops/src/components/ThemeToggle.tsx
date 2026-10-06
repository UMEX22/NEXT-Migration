import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.classList.add('theme-ready');
  }, []);

  useEffect(() => {
    const favicon = document.querySelector<HTMLLinkElement>('#app-favicon');
    if (favicon && resolvedTheme) {
      favicon.href = resolvedTheme === 'light'
        ? '/brand/next-orbital-dark.png'
        : '/brand/next-orbital-transparent.png';
    }
  }, [resolvedTheme]);

  const isDark = !mounted || resolvedTheme === 'dark';
  return (
    <Button
      type="button"
      variant="outline"
      size={compact ? 'icon' : 'sm'}
      data-testid="button-theme-toggle"
      aria-label={isDark ? 'التبديل إلى المظهر الفاتح' : 'التبديل إلى المظهر الداكن'}
      title={isDark ? 'المظهر الفاتح' : 'المظهر الداكن'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={compact ? 'h-10 w-10 shrink-0 border-current/20 bg-transparent' : 'shrink-0 gap-2 border-current/20 bg-transparent px-3'}
    >
      {isDark ? <Sun aria-hidden="true" className="h-4 w-4" /> : <Moon aria-hidden="true" className="h-4 w-4" />}
      {!compact && <span className="hidden sm:inline">{isDark ? 'فاتح' : 'داكن'}</span>}
    </Button>
  );
}
