import { useGetNextSettings } from '@/hooks/use-api';
import { Package, ShieldCheck, Zap } from 'lucide-react';

export default function About() {
  const { data: settings } = useGetNextSettings();

  return (
    <div className="container mx-auto px-4 py-12 lg:py-24">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black mb-8 text-center">
          عن <span className="text-primary">{settings?.businessName || 'NEXT'}</span>
        </h1>
        
        <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-right mb-16">
          <p>
            نحن المتجر المتخصص الأول الذي يضع احتياجات المحترفين في المقام الأول. لا نبيع الأجهزة فحسب، بل نقدم حلولاً تقنية متكاملة تناسب أعلى متطلبات الأداء. 
          </p>
          <p>
            تم تأسيس المتجر برؤية واضحة: توفير أقوى أجهزة اللابتوب في فئتها لمهندسي البرمجيات، صناع المحتوى، المهندسين المعماريين، ومحترفي الألعاب. كل جهاز نعرضه يمر بمرحلة تقييم دقيقة للتأكد من قدرته على تقديم أداء مستقر وموثوق تحت أقصى ظروف الضغط.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-card border rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-4">أداء لا يساوم</h3>
            <p className="text-muted-foreground">
              لا نقبل بأنصاف الحلول. جميع أجهزتنا مختارة بعناية لتقدم أفضل أداء ممكن في فئتها السعرية.
            </p>
          </div>
          
          <div className="bg-card border rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-4">تخصيص متكامل</h3>
            <p className="text-muted-foreground">
              وفرنا لك خيارات تخصيص متعددة للذاكرة العشوائية وسعة التخزين لتناسب احتياجك بدقة تامة.
            </p>
          </div>
          
          <div className="bg-card border rounded-2xl p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-4">موثوقية وضمان</h3>
            <p className="text-muted-foreground">
              نقف خلف كل جهاز نبيعه بضمان حقيقي وخدمة ما بعد البيع تليق بعملائنا من المحترفين.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
