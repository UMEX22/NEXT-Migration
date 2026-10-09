import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: 'كيف أختار الذاكرة والتخزين؟',
    answer:
      'افتح صفحة الجهاز لمراجعة خيارات الذاكرة والتخزين المتاحة. الخيارات غير المتوفرة تظهر معطلة، ويظهر الاختيار الحالي بوضوح.',
  },
  {
    question: 'أين أرى المواصفات الكاملة؟',
    answer:
      'افتح صفحة الجهاز. ستجد فيها بيانات المعالج والرسوميات والشاشة والذاكرة والتخزين، إضافة إلى أي مواصفات أخرى أضافها المتجر.',
  },
  {
    question: 'كيف أتحقق من إجمالي الطلب؟',
    answer:
      'يعرض ملخص الطلب أسعار المنتجات والخيارات ورسوم التوصيل إن اخترت التوصيل، ثم الإجمالي قبل تأكيد الطلب.',
  },
  {
    question: 'هل يمكن توصيل الطلب؟',
    answer:
      'نعم، يمكنك اختيار التوصيل إلى عنوانك برسوم ثابتة قدرها 300 ج.م، أو الحجز والاستلام مجاناً من فرع NEXT.',
  },
  {
    question: 'كيف أرسل طلباً؟',
    answer:
      'أضف الجهاز والتكوين المطلوبين إلى العربة، ثم أدخل بيانات التواصل واختر التوصيل أو الاستلام من فرع NEXT قبل تأكيد الطلب.',
  },
];

export default function Faq() {
  return (
    <div className="container mx-auto px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="mb-2 text-sm font-bold text-primary">معلومات التسوق</p>
          <h1 className="text-4xl font-black">الأسئلة الشائعة</h1>
          <p className="mt-3 text-muted-foreground">
            إجابات حول استعراض الأجهزة وإرسال الطلب.
          </p>
        </header>

        <div className="rounded-2xl border border-card-border bg-card p-5 sm:p-8">
          <Accordion type="single" collapsible className="w-full text-right" dir="rtl">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`item-${index}`} className="border-b border-border-light py-1 last:border-0">
                <AccordionTrigger className="text-right text-base font-bold hover:no-underline hover:text-primary sm:text-lg">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-7 text-muted-foreground sm:text-base">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-info-tint p-4 text-sm leading-6 text-text-secondary">
          <HelpCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-info" />
          <p>تفاصيل التواصل الفعلية، عند إضافتها، ستظهر في صفحة تواصل معنا.</p>
        </div>
      </div>
    </div>
  );
}