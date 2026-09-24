import { Link } from 'wouter';
import { ArrowLeft, ChevronLeft, Cpu, Monitor, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useListNextProducts } from '@/hooks/use-api';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { data: products, isLoading } = useListNextProducts({ inStock: true });

  const featured = products?.slice(0, 3) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-[#09090E] text-white pt-24 pb-32 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,96,250,0.15),transparent_50%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">
              أداء لا يضاهى.<br/>
              <span className="text-primary">هندسة متقنة.</span>
            </h1>
            <p className="text-xl text-white/60 mb-10 max-w-xl leading-relaxed">
              نوفر أجهزة اللابتوب الاحترافية للمطورين، المصممين، والمبدعين. اختر أداتك بعناية، وانطلق نحو الإنجاز.
            </p>
            <div className="flex gap-4">
              <Link href="/products">
                <Button size="lg" className="text-lg px-8 h-14 bg-white text-black hover:bg-white/90">
                  تصفح الأجهزة
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" size="lg" className="text-lg px-8 h-14 border-white/20 text-white hover:bg-white/10">
                  تعرف علينا
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-start">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">أحدث المعالجات</h3>
              <p className="text-muted-foreground leading-relaxed">
                مجموعة مختارة من أقوى الأجهزة المزودة بأحدث أجيال المعالجات لضمان أداء مستقر تحت أقصى ضغط عمل.
              </p>
            </div>
            <div className="flex flex-col items-start">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                <Monitor className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">شاشات احترافية</h3>
              <p className="text-muted-foreground leading-relaxed">
                أجهزة بشاشات دقيقة الألوان (OLED و Mini-LED) مصممة خصيصاً لتلبية معايير صانعي المحتوى والمصممين.
              </p>
            </div>
            <div className="flex flex-col items-start">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">تخصيص كامل</h3>
              <p className="text-muted-foreground leading-relaxed">
                حدد الذاكرة العشوائية وسعة التخزين التي تناسب احتياجك. نجهز جهازك بالمواصفات التي تطلبها قبل شحنه.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold mb-4">الأجهزة المميزة</h2>
              <p className="text-muted-foreground">أفضل اختياراتنا من الأجهزة الاحترافية</p>
            </div>
            <Link href="/products" className="hidden md:flex items-center text-primary font-medium hover:underline">
              عرض الكل <ChevronLeft className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col bg-card rounded-2xl overflow-hidden border">
                  <Skeleton className="w-full aspect-video rounded-none" />
                  <div className="p-6 space-y-4">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <div className="pt-4 flex justify-between">
                      <Skeleton className="h-8 w-24" />
                      <Skeleton className="h-10 w-24 rounded-full" />
                    </div>
                  </div>
                </div>
              ))
            ) : featured.length > 0 ? (
              featured.map(product => (
                <Link key={product.id} href={`/product/${product.slug}`}>
                  <div className="group flex flex-col bg-card rounded-2xl overflow-hidden border transition-all hover:shadow-xl hover:border-primary/20 cursor-pointer h-full">
                    <div className="aspect-video bg-muted relative overflow-hidden">
                      {product.images?.[0] ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          لا توجد صورة
                        </div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{product.description}</p>
                      
                      <div className="mt-auto pt-6 flex items-center justify-between border-t border-border">
                        <span className="text-2xl font-black font-mono">{product.price.toLocaleString()} ر.س</span>
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                          <ArrowLeft className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-3 text-center py-24 text-muted-foreground">
                لا توجد منتجات مضافة بعد.
              </div>
            )}
          </div>
          
          <div className="mt-12 text-center md:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full">
                عرض كل الأجهزة
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
