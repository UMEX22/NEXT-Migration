import { ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND_CONTACT, BRAND_WHATSAPP_URL } from '@/lib/brand-contact';

export default function Contact() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4">تواصل معنا</h1>
          <p className="text-xl text-muted-foreground">
            اسأل عن الجهاز أو التكوين المناسب لك، أو تفضل بزيارتنا في فرع عين شمس.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-8 rounded-3xl border bg-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold border-b pb-4">معلومات الاتصال</h2>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-2">الهاتف</h3>
                  <div className="flex flex-col items-start gap-1 text-muted-foreground font-mono" dir="ltr">
                    <a data-testid="link-contact-phone-primary" href={`tel:${BRAND_CONTACT.phonePrimary}`} className="hover:text-primary">{BRAND_CONTACT.phonePrimary}</a>
                    <a data-testid="link-contact-phone-secondary" href={`tel:${BRAND_CONTACT.phoneSecondary}`} className="hover:text-primary">{BRAND_CONTACT.phoneSecondary}</a>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">واتساب</h3>
                  <a data-testid="link-contact-whatsapp" href={BRAND_WHATSAPP_URL} target="_blank" rel="noreferrer" className="text-muted-foreground font-mono hover:text-primary" dir="ltr">{BRAND_CONTACT.whatsappDisplay}</a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8 rounded-3xl border bg-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold border-b pb-4">زورنا في فرعنا</h2>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">{BRAND_CONTACT.branch}</h3>
                  <a
                    data-testid="link-contact-address-map"
                    href={BRAND_CONTACT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground leading-relaxed underline underline-offset-4 hover:text-primary"
                  >
                    {BRAND_CONTACT.address}
                    <span className="mt-2 flex items-center gap-1 text-sm font-bold text-primary no-underline">
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                      افتح الموقع على خرائط Google
                    </span>
                  </a>
                </div>
              </div>
            </div>
            <a data-testid="link-contact-whatsapp-visit" href={BRAND_WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary-dark">
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
              اسألنا على واتساب قبل الزيارة
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
