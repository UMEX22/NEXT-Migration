import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowLeft, Loader2, ShieldCheck, MapPin } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useCartQuote, usePlaceOrder } from '@/hooks/use-api';
import type { CartQuote } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const checkoutSchema = z.object({
  name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  phone: z.string().min(6, "رقم الجوال غير صحيح").max(20, "رقم الجوال طويل جداً"),
  address: z.string().min(5, "العنوان التفصيلي مطلوب للتوصيل"),
  note: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { items, clearCart } = useCart();
  
  // Redirect if cart is empty
  if (items.length === 0) {
    setLocation('/cart');
    return null;
  }

  const [quote, setQuote] = useState<CartQuote | null>(null);
  const getQuote = useCartQuote();

  useEffect(() => {
    if (items.length > 0) {
      getQuote.mutate({
        data: {
          items: items.map(i => ({
            productId: i.productId,
            quantity: i.quantity,
            ram: i.ram,
            storage: i.storage
          }))
        }
      }, {
        onSuccess: (data) => setQuote(data)
      });
    }
  }, [items]);

  const quoting = getQuote.isPending;

  const placeOrder = usePlaceOrder();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      note: '',
    },
  });

  const onSubmit = (data: CheckoutFormValues) => {
    placeOrder.mutate({
      data: {
        items: items.map(i => ({
          productId: i.productId,
          quantity: i.quantity,
          ram: i.ram,
          storage: i.storage
        })),
        name: data.name,
        phone: data.phone,
        address: data.address,
        note: data.note,
      }
    }, {
      onSuccess: () => {
        clearCart();
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-10">إتمام الطلب</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 flex-col-reverse lg:flex-row">
        
        {/* Form */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-card border rounded-3xl p-6 md:p-10">
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border">
              <MapPin className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">بيانات التوصيل</h2>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-bold">الاسم الكامل</FormLabel>
                        <FormControl>
                          <Input placeholder="الاسم ثلاثي" className="h-12 bg-muted/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-bold">رقم الجوال</FormLabel>
                        <FormControl>
                          <Input placeholder="05XXXXXXXX" dir="ltr" className="h-12 text-right bg-muted/50 font-mono" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-bold">العنوان التفصيلي</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="المدينة، الحي، الشارع، رقم المبنى" 
                          className="min-h-24 resize-none bg-muted/50" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-bold">ملاحظات إضافية (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="أي تفاصيل تساعد مندوب التوصيل" className="h-12 bg-muted/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="pt-8">
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full h-16 text-xl rounded-xl"
                    disabled={placeOrder.isPending || quoting}
                  >
                    {placeOrder.isPending ? (
                      <><Loader2 className="w-5 h-5 ml-2 animate-spin" /> جاري تأكيد الطلب...</>
                    ) : (
                      <>تأكيد الطلب والدفع عند الاستلام</>
                    )}
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-4 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> سيتم التواصل معك لتأكيد الطلب قبل الشحن
                  </p>
                </div>
              </form>
            </Form>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-6 text-foreground shadow-xl md:p-8 dark:border-secondary-light dark:bg-secondary-dark dark:text-text-on-dark">
            <h2 className="text-xl font-bold mb-6">ملخص الطلب</h2>
            
            <div className="space-y-4 mb-6">
              {quoting ? (
                Array(items.length).fill(0).map((_, i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <Skeleton className="w-16 h-16 rounded-lg bg-white/10" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="w-full h-4 bg-white/10" />
                      <Skeleton className="w-1/2 h-4 bg-white/10" />
                    </div>
                  </div>
                ))
              ) : quote ? (
                quote.items.map((item, i) => (
                  <div key={i} className="flex gap-4 text-sm pb-4 border-b border-white/10 last:border-0 last:pb-0">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-surface p-1">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="font-bold line-clamp-1 mb-1">{item.name}</div>
                      <div className="text-white/60 text-xs mb-2">
                        {item.ram && <span className="font-mono">{item.ram}</span>}
                        {item.ram && item.storage && <span> | </span>}
                        {item.storage && <span className="font-mono">{item.storage}</span>}
                        <span className="mx-2">x{item.quantity}</span>
                      </div>
                      <div className="font-mono font-bold" dir="ltr">{item.total.toLocaleString('en-EG')} ج.م</div>
                    </div>
                  </div>
                ))
              ) : null}
            </div>
            
            <Separator className="my-6 bg-white/10" />
            
            <div className="space-y-3 mb-6 text-sm text-white/80">
              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span className="font-mono font-medium">
                  {quoting ? <Skeleton className="w-20 h-5 bg-white/10" /> : quote ? `${quote.subtotal.toLocaleString('en-EG')} ج.م` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>رسوم التوصيل</span>
                <span className="font-mono font-medium">
                  {quoting ? <Skeleton className="w-16 h-5 bg-white/10" /> : quote ? (quote.deliveryFee === 0 ? 'مجاناً' : `${quote.deliveryFee.toLocaleString('en-EG')} ج.م`) : '—'}
                </span>
              </div>
            </div>
            
            <Separator className="my-6 bg-white/10" />
            
            <div className="flex justify-between items-end">
              <span className="font-bold text-lg">الإجمالي</span>
              <div className="text-left">
                <div className="text-3xl font-black font-mono text-primary">
                  {quoting ? <Skeleton className="h-10 w-32 bg-text-on-dark/10" /> : quote ? `${quote.total.toLocaleString('en-EG')} ج.م` : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
