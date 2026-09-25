import { Cpu, HardDrive, Laptop, MemoryStick, Monitor } from 'lucide-react';
import { Link } from 'wouter';
import { LaptopCard } from '@/components/LaptopCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useListNextProducts } from '@/hooks/use-api';

export default function Home() {
  const { data: products, isLoading } = useListNextProducts({ inStock: true });
  const availableProducts = products ?? [];
  const featured = availableProducts.slice(0, 3);
  const categories = Array.from(
    new Set(availableProducts.map((product) => product.category).filter(Boolean)),
  );
  const heroProduct = availableProducts[0];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-secondary-dark text-text-on-dark">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_35%,rgba(15,96,250,0.22),transparent_55%)]"
        />
        <div className="container relative mx-auto grid items-center gap-8 px-4 py-12 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-bold tracking-wide text-primary-light">
              NEXT · أجهزة لابتوب
            </p>
            <h1 className="text-4xl font-black leading-[1.2] tracking-tight sm:text-5xl lg:text-6xl">
              اختر جهازك
              <br />
              <span className="text-primary-light">بمواصفات واضحة.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              قارن المعالج والذاكرة والتخزين والشاشة، ثم اختر الجهاز والتكوين المناسبين لك.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/products">
                <Button size="lg" className="h-12 w-full px-6 text-base sm:w-auto">
                  تصفح الأجهزة
                </Button>
              </Link>
              {heroProduct && (
                <Link href={`/product/${heroProduct.slug}`}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full border-white/25 bg-white/5 px-6 text-base text-white hover:bg-white/10 hover:text-white sm:w-auto"
                  >
                    عرض الجهاز الظاهر
                  </Button>
                </Link>
              )}
            </div>
            {heroProduct && (
              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="text-sm text-white/60">من الكتالوج الحالي</p>
                <p className="mt-1 font-bold">{heroProduct.name}</p>
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-4 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
            <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-8">
              {heroProduct?.images?.[0] ? (
                <img
                  src={heroProduct.images[0]}
                  alt={heroProduct.name}
                  fetchPriority="high"
                  className="h-full w-full object-contain"
                />
              ) : (
                <Laptop aria-hidden="true" className="h-24 w-24 text-white/35" strokeWidth={1} />
              )}
              {heroProduct && (
                <span className="absolute bottom-4 right-4 rounded-lg border border-white/10 bg-secondary-dark/80 px-3 py-2 text-sm font-medium text-white/80 backdrop-blur">
                  {heroProduct.category || heroProduct.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="مميزات التصفح" className="border-b border-border-light bg-card">
        <div className="container mx-auto grid gap-6 px-4 py-8 md:grid-cols-3 md:gap-8 md:py-10">
          {[
            {
              icon: Cpu,
              title: 'مواصفات مفصلة',
              text: 'راجع المعالج والرسوميات والشاشة وبقية التفاصيل في صفحة كل جهاز.',
            },
            {
              icon: MemoryStick,
              title: 'تكوينات واضحة',
              text: 'تعرّف على خيارات الذاكرة والتخزين المتاحة قبل الإضافة إلى العربة.',
            },
            {
              icon: Monitor,
              title: 'قارن قبل الاختيار',
              text: 'استعرض معلومات الأجهزة وأسعارها المعلنة في مكان واحد.',
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-background py-14 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
            <div>
              <p className="mb-2 text-sm font-bold text-primary">كتالوج NEXT</p>
              <h2 className="text-3xl font-black sm:text-4xl">تصفّح الأجهزة</h2>
              <p className="mt-2 text-muted-foreground">
                أجهزة ومواصفات معروضة من الكتالوج الحالي.
              </p>
            </div>
            <Link
              href="/products"
              className="hidden shrink-0 items-center gap-2 rounded-md px-2 py-2 text-sm font-bold text-primary hover:bg-accent sm:flex"
            >
              جميع الأجهزة
              <span aria-hidden="true">←</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="overflow-hidden rounded-2xl border bg-card">
                    <Skeleton className="aspect-[4/3] w-full rounded-none" />
                    <div className="space-y-4 p-5">
                      <Skeleton className="h-6 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                ))
              : featured.map((product) => <LaptopCard key={product.id} product={product} />)}
          </div>

          {!isLoading && availableProducts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <HardDrive aria-hidden="true" className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-4 font-bold">لا توجد أجهزة متاحة للعرض حالياً.</p>
              <Link href="/products" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">
                فتح الكتالوج
              </Link>
            </div>
          )}

          <div className="mt-8 sm:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full">
                جميع الأجهزة
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {!isLoading && categories.length > 0 && (
        <section className="border-t border-border-light bg-background-secondary py-14 sm:py-16">
          <div className="container mx-auto space-y-12 px-4">
            {categories.map((category) => {
              const categoryProducts = availableProducts
                .filter((product) => product.category === category)
                .slice(0, 3);

              return (
                <div key={category}>
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold">{category}</h2>
                    <Link
                      href="/products"
                      className="text-sm font-bold text-primary hover:underline"
                    >
                      تصفح الكتالوج
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {categoryProducts.map((product) => (
                      <LaptopCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}