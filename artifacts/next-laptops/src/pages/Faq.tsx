import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

export default function Faq() {
  const faqs = [
    {
      q: "كيف يمكنني تخصيص مواصفات الجهاز (الرام ومساحة التخزين)؟",
      a: "عند الدخول إلى صفحة تفاصيل أي منتج، ستجد خيارات التخصيص المتاحة (الذاكرة العشوائية وسعة التخزين) إن وجدت. يمكنك اختيار المواصفات التي تناسبك، وسيقوم المتجر تلقائياً بتحديث التوفر وحساب الإجمالي عند الإضافة لعربة التسوق."
    },
    {
      q: "ما هي طرق الدفع المتاحة حالياً؟",
      a: "في الوقت الحالي، نحن ندعم خيار الدفع عند الاستلام فقط لتوفير أقصى درجات الأمان والثقة لعملائنا. سيتم التواصل معك لتأكيد الطلب قبل شحنه."
    },
    {
      q: "هل الأجهزة أصلية ومضمونة؟",
      a: "نعم، جميع الأجهزة جديدة، أصلية 100٪، وتأتي مع ضمان المصنع أو الوكيل المحلي لمدة سنتين ضد العيوب المصنعية."
    },
    {
      q: "كم تستغرق عملية التوصيل؟",
      a: "بشكل عام، يستغرق التوصيل من 2 إلى 5 أيام عمل داخل المملكة. سيتم تزويدك برقم تتبع فور شحن طلبك لتتمكن من متابعته."
    },
    {
      q: "هل يمكنني إلغاء الطلب بعد تأكيده؟",
      a: "نعم، يمكنك طلب إلغاء الطلب عبر التواصل معنا عن طريق الواتساب قبل أن يتم شحنه. إذا تم شحن الطلب، فسيتم تطبيق سياسة الاسترجاع."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12 lg:py-24">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <HelpCircle className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">الأسئلة الشائعة</h1>
          <p className="text-xl text-muted-foreground">
            إجابات لأكثر الأسئلة التي تصلنا من عملائنا.
          </p>
        </div>

        <div className="bg-card border rounded-3xl p-6 md:p-10 shadow-sm">
          <Accordion type="single" collapsible className="w-full text-right" dir="rtl">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-b border-border/50 py-2">
                <AccordionTrigger className="text-lg font-bold hover:no-underline hover:text-primary transition-colors text-right">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
