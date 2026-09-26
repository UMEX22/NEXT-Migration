import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, Menu, X, User, Search, Phone, MessageCircle, MapPin } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { BRAND_CONTACT, BRAND_WHATSAPP_URL } from '@/lib/brand-contact';

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-foreground text-background border-b border-background/10 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <Link href="/" data-testid="link-home-logo" aria-label="NEXT — الصفحة الرئيسية" className="flex shrink-0 items-center" onClick={closeMenu}>
              <img 
                src="/brand/next-wordmark-cropped.png" 
                alt="NEXT" 
                className="h-8 w-auto max-w-28 object-contain"
              />
            </Link>
            
            <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-5 text-sm font-medium lg:flex">
              <Link href="/products" data-testid="link-nav-products" aria-current={location === '/products' ? 'page' : undefined} className={cn("transition-colors hover:text-primary-light", location === '/products' ? "text-primary-light" : "text-background/80")}>
                اللابتوبات
              </Link>
              <Link href="/faq" data-testid="link-nav-faq" aria-current={location === '/faq' ? 'page' : undefined} className={cn("transition-colors hover:text-primary-light", location === '/faq' ? "text-primary-light" : "text-background/80")}>
                الأسئلة الشائعة
              </Link>
              <Link href="/about" data-testid="link-nav-about" aria-current={location === '/about' ? 'page' : undefined} className={cn("transition-colors hover:text-primary-light", location === '/about' ? "text-primary-light" : "text-background/80")}>
                من نحن
              </Link>
              <Link href="/contact" data-testid="link-nav-contact" aria-current={location === '/contact' ? 'page' : undefined} className={cn("transition-colors hover:text-primary-light", location === '/contact' ? "text-primary-light" : "text-background/80")}>
                تواصل معنا
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <a
              href={`tel:${BRAND_CONTACT.phonePrimary}`}
              data-testid="link-header-phone"
              aria-label={`اتصل بنا ${BRAND_CONTACT.phonePrimary}`}
              className="flex h-10 items-center gap-2 rounded-full px-2 text-background/80 transition-colors hover:bg-background/10 hover:text-background"
              dir="ltr"
            >
              <Phone aria-hidden="true" className="h-5 w-5" />
              <span className="hidden font-mono text-xs font-bold xl:inline">{BRAND_CONTACT.phonePrimary}</span>
            </a>
            <Link href="/products" data-testid="link-header-search" aria-label="البحث في الأجهزة" title="البحث في الأجهزة" className="flex h-10 w-10 items-center justify-center rounded-full text-background/80 transition-colors hover:bg-background/10 hover:text-background">
              <Search aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/admin/login" aria-label="دخول الإدارة" title="دخول الإدارة" className="hidden h-10 w-10 items-center justify-center rounded-full text-background/80 transition-colors hover:bg-background/10 hover:text-background sm:flex">
              <User aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/cart" data-testid="link-header-cart" aria-label={`عربة التسوق${totalItems > 0 ? `، ${totalItems} منتجات` : ''}`} className="relative flex h-10 w-10 items-center justify-center rounded-full text-background/80 transition-colors hover:bg-background/10 hover:text-background">
              <ShoppingCart aria-hidden="true" className="h-5 w-5" />
              {totalItems > 0 && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {totalItems}
                </span>
              )}
            </Link>
            <button 
              type="button"
              data-testid="button-mobile-menu"
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 items-center justify-center rounded-full text-background/80 hover:bg-background/10 lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="border-t border-background/10 bg-foreground lg:hidden">
            <nav aria-label="التنقل" className="flex flex-col gap-1 p-3 text-sm font-medium">
              <Link href="/products" data-testid="link-mobile-products" onClick={closeMenu} className="rounded-lg px-3 py-3 text-background/80 hover:bg-background/5 hover:text-primary-light">
                اللابتوبات
              </Link>
              <Link href="/faq" data-testid="link-mobile-faq" onClick={closeMenu} className="rounded-lg px-3 py-3 text-background/80 hover:bg-background/5 hover:text-primary-light">
                الأسئلة الشائعة
              </Link>
              <Link href="/about" data-testid="link-mobile-about" onClick={closeMenu} className="rounded-lg px-3 py-3 text-background/80 hover:bg-background/5 hover:text-primary-light">
                من نحن
              </Link>
              <Link href="/contact" data-testid="link-mobile-contact" onClick={closeMenu} className="rounded-lg px-3 py-3 text-background/80 hover:bg-background/5 hover:text-primary-light">
                تواصل معنا
              </Link>
              <div className="my-2 h-px bg-background/10" />
              <Link href="/admin/login" data-testid="link-mobile-admin" onClick={closeMenu} className="flex items-center gap-2 rounded-lg px-3 py-3 text-background/80 hover:bg-background/5 hover:text-primary-light sm:hidden">
                <User aria-hidden="true" className="h-4 w-4" />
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
      <footer className="mt-auto border-t border-background/10 bg-foreground py-12 text-background/60">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <img 
              src="/brand/next-wordmark-cropped.png" 
              alt="NEXT" 
              className="mb-5 h-8 w-auto max-w-28 object-contain grayscale brightness-200 opacity-80"
            />
            <p className="text-sm leading-relaxed max-w-xs">
              متجر NEXT لأجهزة اللابتوب. استعرض مواصفات كل جهاز وتفاصيله قبل الاختيار.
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
            <ul className="space-y-3 text-sm" dir="auto">
              <li className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" />
                <a
                  data-testid="link-footer-address-map"
                  href={BRAND_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 decoration-background/30 hover:text-primary-light"
                >
                  <strong className="text-background">{BRAND_CONTACT.branch}</strong>
                  <br />
                  {BRAND_CONTACT.address}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-primary-light" />
                <span className="flex flex-wrap gap-x-3 gap-y-1" dir="ltr">
                  <a data-testid="link-footer-phone-primary" href={`tel:${BRAND_CONTACT.phonePrimary}`} className="hover:text-primary-light">{BRAND_CONTACT.phonePrimary}</a>
                  <a data-testid="link-footer-phone-secondary" href={`tel:${BRAND_CONTACT.phoneSecondary}`} className="hover:text-primary-light">{BRAND_CONTACT.phoneSecondary}</a>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-primary-light" />
                <a data-testid="link-footer-whatsapp" href={BRAND_WHATSAPP_URL} target="_blank" rel="noreferrer" dir="ltr" className="hover:text-primary-light">{BRAND_CONTACT.whatsappDisplay}</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto mt-10 flex flex-col items-center justify-between gap-3 border-t border-background/10 px-4 pt-6 text-sm sm:flex-row">
          <p>© {new Date().getFullYear()} NEXT Laptops.</p>
          <Link href="/products" data-testid="link-footer-catalog" className="hover:text-primary-light">تصفح الكتالوج</Link>
        </div>
      </footer>
    </div>
  );
}
