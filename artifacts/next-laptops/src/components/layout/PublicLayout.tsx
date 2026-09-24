import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, Menu, X, User } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useGetNextSettings } from '@/hooks/use-api';

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const { data: settings } = useGetNextSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-foreground text-background border-b border-background/10 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center" onClick={closeMenu}>
              <img 
                src="/brand/next-wordmark.png" 
                alt="NEXT" 
                className="h-6 object-contain"
              />
            </Link>
            
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link href="/products" className={cn("transition-colors hover:text-primary", location === '/products' ? "text-primary" : "text-background/80")}>
                اللابتوبات
              </Link>
              <Link href="/about" className={cn("transition-colors hover:text-primary", location === '/about' ? "text-primary" : "text-background/80")}>
                من نحن
              </Link>
              <Link href="/contact" className={cn("transition-colors hover:text-primary", location === '/contact' ? "text-primary" : "text-background/80")}>
                تواصل معنا
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/admin/login" className="hidden md:flex items-center justify-center w-10 h-10 rounded-full hover:bg-background/10 transition-colors text-background/80 hover:text-background">
              <User className="h-5 w-5" />
            </Link>
            <Link href="/cart" className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-background/10 transition-colors text-background/80 hover:text-background">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <button 
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full hover:bg-background/10 text-background/80"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-background/10 bg-foreground">
            <nav className="flex flex-col p-4 gap-4 text-sm font-medium">
              <Link href="/products" onClick={closeMenu} className="text-background/80 hover:text-primary px-2 py-1">
                اللابتوبات
              </Link>
              <Link href="/about" onClick={closeMenu} className="text-background/80 hover:text-primary px-2 py-1">
                من نحن
              </Link>
              <Link href="/contact" onClick={closeMenu} className="text-background/80 hover:text-primary px-2 py-1">
                تواصل معنا
              </Link>
              <Link href="/faq" onClick={closeMenu} className="text-background/80 hover:text-primary px-2 py-1">
                الأسئلة الشائعة
              </Link>
              <div className="h-px bg-background/10 my-2" />
              <Link href="/admin/login" onClick={closeMenu} className="text-background/80 hover:text-primary px-2 py-1 flex items-center gap-2">
                <User className="h-4 w-4" />
                دخول الإدارة
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background/60 py-12 border-t border-background/10 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <img 
              src="/brand/next-wordmark.png" 
              alt="NEXT" 
              className="h-6 object-contain mb-6 grayscale brightness-200 opacity-80"
            />
            <p className="text-sm leading-relaxed max-w-xs">
              الوجهة المستقلة الأولى لأجهزة اللابتوب الاحترافية. نوفر لك الأداء، الجودة، والتخصص.
            </p>
          </div>
          
          <div>
            <h3 className="text-background font-bold mb-4">المتجر</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/products" className="hover:text-primary transition-colors">تصفح الأجهزة</Link></li>
              <li><Link href="/cart" className="hover:text-primary transition-colors">عربة التسوق</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-background font-bold mb-4">المعلومات</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="hover:text-primary transition-colors">عن المتجر</Link></li>
              <li><Link href="/faq" className="hover:text-primary transition-colors">الأسئلة الشائعة</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">تواصل معنا</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-background font-bold mb-4">تواصل معنا</h3>
            <ul className="space-y-3 text-sm">
              <li>دعم فني مخصص</li>
              <li dir="ltr" className="text-right">{settings?.phone || '-'}</li>
              <li dir="ltr" className="text-right">{settings?.email || '-'}</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-background/10 flex flex-col md:flex-row justify-between items-center text-sm">
          <p>© {new Date().getFullYear()} NEXT Laptops. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            {/* Socials placeholder */}
            <span className="w-8 h-8 rounded-full bg-background/5 flex items-center justify-center">X</span>
            <span className="w-8 h-8 rounded-full bg-background/5 flex items-center justify-center">In</span>
            <span className="w-8 h-8 rounded-full bg-background/5 flex items-center justify-center">Fb</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
