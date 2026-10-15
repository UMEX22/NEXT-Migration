import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, Menu, X, Search, Phone, MessageCircle, MapPin, Facebook, Instagram } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { BRAND_CONTACT, buildWhatsAppUrl } from '@/lib/brand-contact';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NextLogo } from '@/components/NextLogo';
import { useGetNextSettings } from '@/hooks/use-api';

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: settings } = useGetNextSettings();
  const businessName = settings?.businessName || "NEXT";
  const phone = settings?.phone || BRAND_CONTACT.phonePrimary;
  const phoneSecondary = settings?.phoneSecondary || BRAND_CONTACT.phoneSecondary;
  const whatsapp = settings?.whatsapp || BRAND_CONTACT.whatsappDisplay;
  const whatsappUrl = buildWhatsAppUrl(whatsapp, settings?.whatsappMessage);
  const address = settings?.address || BRAND_CONTACT.address;
  const branchName = settings?.branchName || BRAND_CONTACT.branch;
  const mapsUrl = settings?.mapsUrl || BRAND_CONTACT.mapsUrl;

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border-light bg-background text-foreground shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <Link href="/" data-testid="link-home-logo" aria-label="NEXT — الصفحة الرئيسية" className="flex shrink-0 items-center" onClick={closeMenu}>
              <NextLogo alt="" className="h-12 w-28 max-w-28" />
            </Link>
            
            <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-5 text-sm font-medium lg:flex">
              <Link href="/products" data-testid="link-nav-products" aria-current={location === '/products' ? 'page' : undefined} className={cn("next-nav-link transition-colors hover:text-primary", location === '/products' ? "text-primary" : "text-muted-foreground")}>
                اللابتوبات
              </Link>
              <Link href="/faq" data-testid="link-nav-faq" aria-current={location === '/faq' ? 'page' : undefined} className={cn("next-nav-link transition-colors hover:text-primary", location === '/faq' ? "text-primary" : "text-muted-foreground")}>
                الأسئلة الشائعة
              </Link>
              <Link href="/about" data-testid="link-nav-about" aria-current={location === '/about' ? 'page' : undefined} className={cn("next-nav-link transition-colors hover:text-primary", location === '/about' ? "text-primary" : "text-muted-foreground")}>
                من نحن
              </Link>
              <Link href="/contact" data-testid="link-nav-contact" aria-current={location === '/contact' ? 'page' : undefined} className={cn("next-nav-link transition-colors hover:text-primary", location === '/contact' ? "text-primary" : "text-muted-foreground")}>
                تواصل معنا
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle compact />
            <a
              href={`tel:${phone}`}
              data-testid="link-header-phone"
              aria-label={`اتصل بنا ${phone}`}
              className="next-icon-control flex h-10 items-center gap-2 rounded-full px-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              dir="ltr"
            >
              <Phone aria-hidden="true" className="h-5 w-5" />
              <span className="hidden font-mono text-xs font-bold xl:inline">{phone}</span>
            </a>
            <Link href="/products" data-testid="link-header-search" aria-label="البحث في الأجهزة" title="البحث في الأجهزة" className="next-icon-control flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Search aria-hidden="true" className="h-5 w-5" />
            </Link>
            <Link href="/cart" data-testid="link-header-cart" aria-label={`عربة التسوق${totalItems > 0 ? `، ${totalItems} منتجات` : ''}`} className="next-icon-control relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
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
              className="next-icon-control flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="border-t border-border-light bg-background lg:hidden">
            <nav aria-label="التنقل" className="flex flex-col gap-1 p-3 text-sm font-medium">
              <Link href="/products" data-testid="link-mobile-products" onClick={closeMenu} className="next-nav-link rounded-lg px-3 py-3 text-muted-foreground hover:bg-muted hover:text-primary">
                اللابتوبات
              </Link>
              <Link href="/faq" data-testid="link-mobile-faq" onClick={closeMenu} className="next-nav-link rounded-lg px-3 py-3 text-muted-foreground hover:bg-muted hover:text-primary">
                الأسئلة الشائعة
              </Link>
              <Link href="/about" data-testid="link-mobile-about" onClick={closeMenu} className="next-nav-link rounded-lg px-3 py-3 text-muted-foreground hover:bg-muted hover:text-primary">
                من نحن
              </Link>
              <Link href="/contact" data-testid="link-mobile-contact" onClick={closeMenu} className="next-nav-link rounded-lg px-3 py-3 text-muted-foreground hover:bg-muted hover:text-primary">
                تواصل معنا
              </Link>
              <div className="px-3 py-2"><ThemeToggle /></div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main data-route-scroll-root className="flex-1 flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border-light bg-background-secondary py-12 text-muted-foreground">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <NextLogo alt="NEXT" className="mb-5 h-12 w-28 max-w-28" />
            <p className="text-sm leading-relaxed max-w-xs">
              متجر {businessName} لأجهزة اللابتوب. استعرض مواصفات كل جهاز وتفاصيله قبل الاختيار.
            </p>
          </div>
          
          <div>
            <h3 className="text-foreground font-bold mb-4">المتجر</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/products" className="inline-block next-nav-link hover:text-primary transition-colors">تصفح الأجهزة</Link></li>
              <li><Link href="/cart" className="inline-block next-nav-link hover:text-primary transition-colors">عربة التسوق</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-foreground font-bold mb-4">المعلومات</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="inline-block next-nav-link hover:text-primary transition-colors">عن المتجر</Link></li>
              <li><Link href="/faq" className="inline-block next-nav-link hover:text-primary transition-colors">الأسئلة الشائعة</Link></li>
              <li><Link href="/contact" className="inline-block next-nav-link hover:text-primary transition-colors">تواصل معنا</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-foreground font-bold mb-4">تواصل معنا</h3>
            <ul className="space-y-3 text-sm" dir="auto">
              <li className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" />
                <a
                  data-testid="link-footer-address-map"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 decoration-background/30 hover:text-primary-light"
                >
                  <strong className="text-foreground">{branchName}</strong>
                  <br />
                  {address}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-primary-light" />
                <span className="flex flex-wrap gap-x-3 gap-y-1" dir="ltr">
                  <a data-testid="link-footer-phone-primary" href={`tel:${phone}`} className="hover:text-primary-light">{phone}</a>
                  <a data-testid="link-footer-phone-secondary" href={`tel:${phoneSecondary}`} className="hover:text-primary-light">{phoneSecondary}</a>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-primary-light" />
                <a data-testid="link-footer-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" dir="ltr" className="hover:text-primary-light">{whatsapp}</a>
              </li>
              {(settings?.facebook || settings?.instagram) && (
                <li className="flex flex-wrap items-center gap-4">
                  {settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-primary-light"><Facebook aria-hidden="true" className="h-5 w-5" /></a>}
                  {settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-primary-light"><Instagram aria-hidden="true" className="h-5 w-5" /></a>}
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="container mx-auto mt-10 flex flex-col items-center justify-between gap-3 border-t border-background/10 px-4 pt-6 text-sm sm:flex-row">
          <p>© {new Date().getFullYear()} NEXT Laptops.</p>
          <Link href="/products" data-testid="link-footer-catalog" className="inline-block next-nav-link hover:text-primary-light">تصفح الكتالوج</Link>
        </div>
      </footer>
    </div>
  );
}
