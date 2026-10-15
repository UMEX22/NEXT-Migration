import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useState } from 'react';
import { LayoutDashboard, Package, ShoppingBag, Users, Settings, LogOut, Menu, X } from 'lucide-react';
import { useLogoutNextAdmin } from '@workspace/api-client-react';
import { useGetNextAdminMe } from '@workspace/api-client-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { queryClient } from '@/lib/queryClient';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NextLogo } from '@/components/NextLogo';

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: admin } = useGetNextAdminMe({ request: { credentials: 'same-origin' } });
  const logout = useLogoutNextAdmin({
    request: { credentials: 'same-origin' },
    mutation: {
      onSuccess: () => {
        queryClient.clear();
        setLocation('/');
      },
    },
  });
  const handleLogout = () => logout.mutate();

  const links = [
    { href: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'الطلبات', icon: ShoppingBag },
    { href: '/admin/products', label: 'المنتجات', icon: Package },
    { href: '/admin/customers', label: 'العملاء', icon: Users },
    { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-[100dvh] bg-muted/30 md:flex" dir="rtl">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 text-sidebar-foreground md:hidden">
        <Link href="/" aria-label="NEXT — المتجر">
          <NextLogo alt="" className="h-12 w-28 max-w-28" />
        </Link>
        <span className="mr-auto ml-3 text-xs font-medium">
          لوحة الإدارة · {admin?.displayName ?? 'طارق جلال'}
        </span>
        <ThemeToggle compact />
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'إغلاق قائمة الإدارة' : 'فتح قائمة الإدارة'}
          aria-expanded={mobileMenuOpen}
          aria-controls="admin-mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="next-icon-control flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          {mobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div id="admin-mobile-navigation" className="border-b border-sidebar-border bg-sidebar px-3 py-3 text-sidebar-foreground md:hidden">
          <nav aria-label="قائمة الإدارة" className="space-y-1">
            {links.map((link) => {
              const isActive = location === link.href || (link.href !== '/admin' && location.startsWith(link.href));
              return (
                <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}>
                  <span
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      "next-nav-link flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <link.icon aria-hidden="true" className="h-5 w-5" />
                    {link.label}
                  </span>
                </Link>
              );
            })}
            <Button
              variant="ghost"
              className="mt-2 w-full justify-start gap-3 rounded-lg px-4 py-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              onClick={handleLogout}
              disabled={logout.isPending}
            >
              <LogOut aria-hidden="true" className="h-5 w-5" />
              تسجيل الخروج
            </Button>
          </nav>
        </div>
      )}

      {/* Sidebar */}
      <aside className="hidden min-h-[100dvh] w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-6">
          <Link href="/">
            <NextLogo alt="NEXT Admin" className="h-12 w-28 max-w-28 cursor-pointer" />
          </Link>
        </div>
        
        <nav aria-label="قائمة الإدارة" className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          {links.map((link) => {
            const isActive = location === link.href || (link.href !== '/admin' && location.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}>
                <span
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                  "next-nav-link flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}>
                  <link.icon aria-hidden="true" className="h-5 w-5" />
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="px-4 pb-4"><ThemeToggle /></div>

        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 rounded-lg bg-sidebar-accent/40 px-3 py-2">
            <p className="font-bold">{admin?.displayName ?? 'طارق جلال'}</p>
            <p className="text-xs text-sidebar-foreground/70">المسؤول</p>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={handleLogout}
            disabled={logout.isPending}
          >
            <LogOut aria-hidden="true" className="h-5 w-5" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Area */}
      <main data-route-scroll-root className="min-w-0 max-w-full flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
