import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { LayoutDashboard, Package, ShoppingBag, Users, Settings, LogOut } from 'lucide-react';
import { useClerk } from '@clerk/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();

  const links = [
    { href: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'الطلبات', icon: ShoppingBag },
    { href: '/admin/products', label: 'المنتجات', icon: Package },
    { href: '/admin/customers', label: 'العملاء', icon: Users },
    { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-muted/30" dir="rtl">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-foreground text-background flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-background/10">
          <Link href="/">
            <img 
              src="/brand/next-wordmark.png" 
              alt="NEXT Admin" 
              className="h-6 object-contain cursor-pointer"
            />
          </Link>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = location === link.href || (link.href !== '/admin' && location.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}>
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-background/70 hover:bg-background/10 hover:text-background"
                )}>
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-background/10">
          <Button 
            variant="ghost" 
            className="w-full flex items-center justify-start gap-3 text-background/70 hover:bg-background/10 hover:text-background"
            onClick={() => signOut({ redirectUrl: '/' })}
          >
            <LogOut className="h-5 w-5" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col overflow-hidden max-w-full">
        {children}
      </main>
    </div>
  );
}
