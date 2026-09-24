import { useGetNextSettings } from '@/hooks/use-api';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';

export default function Contact() {
  const { data: settings } = useGetNextSettings();

  return (
    <div className="container mx-auto px-4 py-12 lg:py-24">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black mb-4">تواصل معنا</h1>
          <p className="text-xl text-muted-foreground">
            نحن هنا للإجابة على استفساراتك وتقديم الدعم الفني اللازم.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-card border rounded-3xl p-8 space-y-8">
            <h2 className="text-2xl font-bold border-b pb-4">معلومات الاتصال</h2>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">رقم الجوال</h3>
                  <p className="text-muted-foreground font-mono" dir="ltr">{settings?.phone || 'غير متوفر'}</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">البريد الإلكتروني</h3>
                  <p className="text-muted-foreground font-mono" dir="ltr">{settings?.email || 'غير متوفر'}</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">واتساب الدعم</h3>
                  <p className="text-muted-foreground font-mono" dir="ltr">{settings?.whatsapp || 'غير متوفر'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-3xl p-8 space-y-8">
            <h2 className="text-2xl font-bold border-b pb-4">الموقع وساعات العمل</h2>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">العنوان</h3>
                  <p className="text-muted-foreground leading-relaxed">{settings?.address || 'غير متوفر'}</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">ساعات العمل</h3>
                  <p className="text-muted-foreground">{settings?.hours || 'غير متوفر'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
