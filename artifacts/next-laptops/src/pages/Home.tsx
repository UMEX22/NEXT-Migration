import {
  ArrowLeft,
  ChevronLeft,
  Cpu,
  ExternalLink,
  HardDrive,
  Laptop,
  MapPin,
  MemoryStick,
  MessageCircle,
  Monitor,
  Phone,
} from 'lucide-react';
import { Link } from 'wouter';
import { LaptopCard } from '@/components/LaptopCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetNextSettings } from '@/hooks/use-api';
import { useQuery } from '@tanstack/react-query';
import { getNextPublicProducts } from '@/lib/supabase';
import { BRAND_CONTACT, buildWhatsAppUrl } from '@/lib/brand-contact';

export default function Home() {
  const { data: products, isLoading, isError } = useQuery({ queryKey: ['next-public-products', 'in-stock'], queryFn: () => getNextPublicProducts({ inStock: true }) });
  const { data: settings } = useGetNextSettings();
  const phone = settings?.phone || BRAND_CONTACT.phonePrimary;
  const phoneSecondary = settings?.phoneSecondary || BRAND_CONTACT.phoneSecondary;
  const whatsapp = settings?.whatsapp || BRAND_CONTACT.whatsappDisplay;
  const whatsappUrl = buildWhatsAppUrl(whatsapp, settings?.whatsappMessage);
  const address = settings?.address || BRAND_CONTACT.address;
  const branchName = settings?.branchName || BRAND_CONTACT.branch;
  const mapsUrl = settings?.mapsUrl || BRAND_CONTACT.mapsUrl;
  const availableProducts = products ?? [];
  const featured = availableProducts.slice(0, 3);
  const categories = Array.from(
    new Set(availableProducts.map((product) => product.category).filter(Boolean)),
  );
  const heroProduct = availableProducts[0];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-background text-foreground dark:bg-secondary-dark dark:text-text-on-dark">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[radial-gradient(ellipse_at_30%_30%,rgba(190,198,204,0.12),transparent_65%)]" />
        <div className="container relative mx-auto grid items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 text-sm font-bold tracking-wide text-primary-light">
              <span className="h-2 w-2 rounded-full bg-primary-light" aria-hidden="true" />
              NEXT · أجهزة لابتوب في القاهرة
            </p>
            <h1 className="text-[2.35rem] font-black leading-[1.2] tracking-tight sm:text-5xl lg:text-[4.25rem]">
              جهازك القادم
              <br />
              <span className="text-primary-light">يبدأ من المواصفة.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground dark:text-white/70 sm:text-lg">
              استعرض أجهزة اللابتوب المتاحة، وقارن المعالج والذاكرة والتخزين والسعر قبل أن تختار التكوين المناسب لاستخدامك.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/products"
                data-testid="link-home-browse-products"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-bold text-primary-foreground transition-colors hover:bg-primary-light hover:text-secondary-dark"
              >
                تصفح اللابتوبات
                <ArrowLeft aria-hidden="true" className="mr-2 h-5 w-5" />
              </Link>
              <Link
                href="/contact"
                data-testid="link-home-contact"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-border bg-muted/40 px-6 text-base font-bold text-foreground transition-colors hover:bg-muted dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                تواصل معنا
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5 text-sm text-muted-foreground dark:border-white/15 dark:text-white/65">
              <span className="flex items-center gap-2"><MapPin aria-hidden="true" className="h-4 w-4 text-primary-light" /> {branchName}</span>
              <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
              <a data-testid="link-home-hero-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-foreground dark:hover:text-white">
                <MessageCircle aria-hidden="true" className="h-4 w-4 text-primary-light" /> واتساب
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
            <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/30 p-5 sm:p-8 dark:border-white/10 dark:bg-white/[0.045]">
              {heroProduct?.images?.[0] ? (
                <img data-testid="img-home-hero-product" src={heroProduct.images[0]} alt={heroProduct.name} fetchPriority="high" className="h-full w-full object-contain" />
              ) : (
                <Laptop aria-hidden="true" className="h-24 w-24 text-muted-foreground/50 dark:text-white/35" strokeWidth={1} />
              )}
              {heroProduct && (
                <div className="absolute bottom-4 right-4 max-w-[calc(100%-2rem)] rounded-lg border border-border bg-background/90 px-3 py-2 backdrop-blur dark:border-white/10 dark:bg-secondary-dark/85">
                  <p className="text-xs text-muted-foreground">من الكتالوج الحالي</p>
                  <p data-testid="text-home-hero-product" className="mt-1 truncate text-sm font-bold">{heroProduct.name}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="بيانات التواصل والفرع" className="border-b border-border-light bg-card">
        <div className="container mx-auto grid gap-0 px-4 sm:grid-cols-3">
          <div className="flex items-start gap-3 border-b border-border-light py-5 sm:border-b-0 sm:border-l sm:px-6 sm:first:pr-0">
            <Phone aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-bold text-muted-foreground">اتصل بنا</p>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 font-mono text-sm" dir="ltr">
                <a data-testid="link-home-phone-primary" href={`tel:${phone}`} className="font-bold hover:text-primary">{phone}</a>
                <a data-testid="link-home-phone-secondary" href={`tel:${phoneSecondary}`} className="font-bold hover:text-primary">{phoneSecondary}</a>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3 border-b border-border-light py-5 sm:border-b-0 sm:border-l sm:px-6">
            <MessageCircle aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-bold text-muted-foreground">واتساب</p>
              <a data-testid="link-home-trust-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" className="mt-1 block font-mono text-sm font-bold hover:text-primary" dir="ltr">{whatsapp}</a>
            </div>
          </div>
          <div className="flex items-start gap-3 py-5 sm:px-6 sm:pl-0">
            <MapPin aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-bold text-muted-foreground">{branchName}</p>
              <a
                data-testid="link-home-trust-address"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-sm leading-6 underline decoration-primary/30 underline-offset-4 hover:text-primary"
              >
                {address}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-14 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
            <div>
              <p className="mb-2 text-sm font-bold text-primary">من الكتالوج الحالي</p>
              <h2 className="text-3xl font-black sm:text-4xl">أجهزة تستحق المقارنة</h2>
              <p className="mt-2 text-muted-foreground">مواصفات فعلية وأسعار معلنة لكل جهاز متاح.</p>
            </div>
            <Link href="/products" data-testid="link-home-all-products-desktop" className="hidden shrink-0 items-center gap-2 rounded-md px-2 py-2 text-sm font-bold text-primary hover:bg-accent sm:flex">
              كل الأجهزة <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl border bg-card"><Skeleton className="aspect-[4/3] w-full rounded-none" /><div className="space-y-4 p-5"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-10 w-full" /></div></div>)}
            </div>
          ) : isError ? (
            <div data-testid="status-home-products-error" className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <HardDrive aria-hidden="true" className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-4 font-bold">تعذر تحميل الأجهزة حالياً.</p>
              <p className="mt-2 text-sm text-muted-foreground">يمكنك فتح الكتالوج والمحاولة مرة أخرى.</p>
              <Link href="/products" data-testid="link-home-products-retry" className="mt-4 inline-flex items-center gap-2 font-bold text-primary hover:underline">فتح الكتالوج <ArrowLeft aria-hidden="true" className="h-4 w-4" /></Link>
            </div>
          ) : availableProducts.length === 0 ? (
            <div data-testid="status-home-products-empty" className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <HardDrive aria-hidden="true" className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-4 font-bold">لا توجد أجهزة متاحة للعرض حالياً.</p>
              <Link href="/products" data-testid="link-home-empty-catalog" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">فتح الكتالوج</Link>
            </div>
          ) : (
            <div data-testid="grid-home-featured-products" className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((product) => <LaptopCard key={product.id} product={product} />)}
            </div>
          )}
          <Link href="/products" data-testid="link-home-all-products-mobile" className="mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-border bg-card font-bold text-primary sm:hidden">
            كل الأجهزة <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {!isLoading && !isError && categories.length > 0 && (
        <section className="border-t border-border-light bg-background-secondary py-14 sm:py-16">
          <div className="container mx-auto px-4">
            <div className="mb-8 max-w-xl">
              <p className="mb-2 text-sm font-bold text-primary">اختيار أسرع</p>
              <h2 className="text-3xl font-black sm:text-4xl">تصفح حسب الفئة</h2>
              <p className="mt-2 text-muted-foreground">الفئات التالية مأخوذة من الأجهزة الموجودة في الكتالوج الآن.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => {
                const count = availableProducts.filter((product) => product.category === category).length;
                return (
                  <Link key={category} href={`/products?category=${encodeURIComponent(category)}`} data-testid={`link-home-category-${index}`} className="next-card-action group flex min-h-32 items-end justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary hover:bg-accent">
                    <div>
                      <span className="font-mono text-xs text-primary">0{index + 1}</span>
                      <h3 data-testid={`text-home-category-${index}`} className="mt-3 text-xl font-bold">{category}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {count} {count === 1 ? 'جهاز متاح' : 'أجهزة متاحة'}
                      </p>
                    </div>
                    <ArrowLeft aria-hidden="true" className="next-card-action__arrow h-5 w-5 text-primary" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="bg-background-secondary py-14 text-foreground sm:py-16 dark:bg-secondary-dark dark:text-text-on-dark">
        <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="mb-2 text-sm font-bold text-primary-light">قبل أن تشتري</p>
            <h2 className="text-3xl font-black sm:text-4xl">المقارنة تبدأ من التفاصيل.</h2>
            <p className="mt-4 max-w-lg leading-8 text-muted-foreground dark:text-white/65">راجع المواصفات الأساسية لكل جهاز، ثم افتح صفحة المنتج لرؤية التكوينات المتاحة والتفاصيل الكاملة.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Cpu, title: 'المعالج', text: 'تعرف على قوة المعالجة.' },
              { icon: MemoryStick, title: 'الذاكرة', text: 'قارن خيارات RAM.' },
              { icon: Monitor, title: 'الشاشة', text: 'راجع تفاصيل العرض.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="border-r-2 border-primary/60 pr-4">
                <Icon aria-hidden="true" className="h-5 w-5 text-primary-light" />
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground dark:text-white/55">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-14 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><MapPin aria-hidden="true" className="h-6 w-6" /></div>
              <div>
                <p className="text-sm font-bold text-primary">مكاننا في القاهرة</p>
                <h2 className="mt-1 text-2xl font-black sm:text-3xl">زورنا في فرعنا</h2>
                <a
                  data-testid="link-home-location-map"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block max-w-xl leading-7 text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  <strong className="text-foreground">{branchName}</strong>
                  <br />
                  {address}
                  <span className="mt-2 inline-flex items-center gap-1 font-bold text-primary">
                    <ExternalLink aria-hidden="true" className="h-4 w-4" />
                    عرض الموقع على خرائط Google
                  </span>
                </a>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a data-testid="link-home-phone-primary-location" href={`tel:${phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-5 font-mono font-bold transition-colors hover:border-primary hover:text-primary" dir="ltr"><Phone aria-hidden="true" className="h-4 w-4" />{phone}</a>
              <a data-testid="link-home-phone-secondary-location" href={`tel:${phoneSecondary}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-5 font-mono font-bold transition-colors hover:border-primary hover:text-primary" dir="ltr"><Phone aria-hidden="true" className="h-4 w-4" />{phoneSecondary}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border-light bg-background-secondary py-12">
        <div className="container mx-auto flex flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-bold text-primary">تحتاج مساعدة في الاختيار؟</p>
            <h2 className="mt-1 text-2xl font-black">أرسل سؤالك مباشرة.</h2>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a data-testid="link-home-final-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-dark"><MessageCircle aria-hidden="true" className="h-5 w-5" /> واتساب</a>
            <Link href="/contact" data-testid="link-home-final-contact" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-card px-6 font-bold hover:border-primary hover:text-primary">كل طرق التواصل</Link>
          </div>
        </div>
      </section>
    </div>
  );
}