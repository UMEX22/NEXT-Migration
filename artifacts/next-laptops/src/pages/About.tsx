import { ClipboardList, Laptop, SlidersHorizontal } from 'lucide-react';
import { useGetNextSettings } from '@/hooks/use-api';

export default function About() {
  const { data: settings } = useGetNextSettings();

  const points = [
    {
      icon: Laptop,
      title: 'كتالوج واضح',
      description: 'تصفح الأجهزة المعروضة واقرأ تفاصيل كل جهاز في صفحة مستقلة.',
    },
    {
      icon: ClipboardList,
      title: 'تفاصيل للمقارنة',
      description: 'المعالج والرسوميات والشاشة والذاكرة والتخزين تظهر ضمن مواصفات المنتج.',
    },
    {
      icon: SlidersHorizontal,
      title: 'خيارات التكوين',
      description: 'عندما تتوفر خيارات مختلفة، يمكنك مراجعتها واختيار التكوين المتاح قبل الإضافة للعربة.',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 max-w-3xl">
          <p className="mb-2 text-sm font-bold text-primary">نبذة عن المتجر</p>
          <h1 className="text-4xl font-black sm:text-5xl">
            عن <span className="text-primary">{settings?.businessName || 'NEXT'}</span>
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            يعرض NEXT أجهزة لابتوب مع مواصفاتها وأسعارها المعلنة، لتتمكن من الاطلاع على التفاصيل قبل اختيار جهازك.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {points.map(({ icon: Icon, title, description }) => (
            <section key={title} className="rounded-2xl border border-card-border bg-card p-6 sm:p-7">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}