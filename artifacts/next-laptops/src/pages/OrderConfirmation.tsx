import { useParams, Link } from 'wouter';
import { CheckCircle, Package, ArrowRight, Phone } from 'lucide-react';
import { useGetNextSettings } from '@/hooks/use-api';
import { Button } from '@/components/ui/button';
import { buildWhatsAppUrl } from '@/lib/brand-contact';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { data: settings } = useGetNextSettings();

  return (
    <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
      <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="w-12 h-12" />
      </div>
      
      <h1 className="text-4xl font-black mb-4">تم استلام طلبك بنجاح!</h1>
      <p className="text-xl text-muted-foreground mb-8">
        رقم الطلب الخاص بك هو: <span className="font-mono font-bold text-foreground">#{id}</span>
      </p>
      
      <div className="bg-card border rounded-3xl p-8 mb-10 text-right">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" /> الخطوات القادمة
        </h2>
        <ul className="space-y-4 text-muted-foreground relative before:absolute before:right-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-border pl-4">
          <li className="relative pr-8 before:absolute before:right-0 before:top-2 before:w-5 before:h-5 before:bg-background before:border-2 before:border-primary before:rounded-full">
            <strong className="text-foreground block mb-1">مراجعة الطلب</strong>
            فريقنا يقوم حالياً بمراجعة طلبك والتأكد من توفر الأجهزة بالترتيب المطلوب.
          </li>
          <li className="relative pr-8 before:absolute before:right-0 before:top-2 before:w-5 before:h-5 before:bg-background before:border-2 before:border-muted-foreground before:rounded-full">
            <strong className="text-foreground block mb-1">تأكيد الطلب عبر الهاتف</strong>
            سنتواصل معك قريباً على رقم الجوال المسجل لتأكيد الطلب وطريقة الاستلام.
          </li>
          <li className="relative pr-8 before:absolute before:right-0 before:top-2 before:w-5 before:h-5 before:bg-background before:border-2 before:border-muted-foreground before:rounded-full">
            <strong className="text-foreground block mb-1">التوصيل أو الاستلام من الفرع</strong>
            سيتم تجهيز طلبك حسب الطريقة التي اخترتها. رسوم التوصيل 300 ج.م، والاستلام من الفرع مجاني.
          </li>
        </ul>
      </div>
      
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <Link href="/products">
          <Button size="lg" className="h-14 px-8 text-lg rounded-xl flex items-center gap-2 w-full sm:w-auto">
            العودة للتسوق <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
        {settings?.whatsapp && (
          <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-xl flex items-center gap-2 w-full sm:w-auto border-green-500 text-green-600 hover:bg-green-50" onClick={() => window.open(buildWhatsAppUrl(settings.whatsapp, settings.whatsappMessage), '_blank', 'noopener,noreferrer')}>
            تواصل معنا عبر واتساب <Phone className="w-5 h-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
