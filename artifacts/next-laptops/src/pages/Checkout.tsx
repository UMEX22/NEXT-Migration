import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, ShieldCheck, MapPin, Truck, AlertCircle, RefreshCw } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useCartQuote, usePlaceOrder } from '@/hooks/use-api';
import type { CartQuote } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  fulfillmentMethod: z.enum(["branch_pickup", "delivery"]),
  address: z.string().optional(),
  note: z.string().optional(),
}).superRefine((values, context) => {
  if (values.fulfillmentMethod === "delivery" && !values.address?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["address"],
      message: "أدخل عنوان التوصيل بالتفصيل",
    });
  }
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { items, clearCart } = useCart();
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [quoteError, setQuoteError] = useState(false);
  const getQuote = useCartQuote();
  const requestSequence = useRef(0);
  const placeOrder = usePlaceOrder();
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      fulfillmentMethod: 'branch_pickup',
      address: '',
      note: '',
    },
  });
  const fulfillmentMethod = form.watch("fulfillmentMethod");

  const refreshQuote = useCallback(() => {
    if (items.length === 0) {
      setQuote(null);
      setQuoteError(false);
      return;
    }

    const sequence = ++requestSequence.current;
    setQuote(null);
    setQuoteError(false);
    getQuote.mutate({
      data: {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          ram: item.ram,
          storage: item.storage,
        })),
        fulfillmentMethod,
      },
    }, {
      onSuccess: (data) => {
        if (sequence === requestSequence.current) setQuote(data);
      },
      onError: () => {
        if (sequence === requestSequence.current) setQuoteError(true);
      },
    });
  }, [items, getQuote.mutate, fulfillmentMethod]);

  useEffect(() => {
    if (items.length === 0) {
      setLocation('/cart');
      return;
    }
    refreshQuote();
    return () => {
      requestSequence.current += 1;
    };
  }, [items.length, refreshQuote, setLocation]);

  const quoting = getQuote.isPending;

  const onSubmit = (data: CheckoutFormValues) => {
    if (!quote || quoting) return;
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
        fulfillmentMethod: data.fulfillmentMethod,
        address: data.fulfillmentMethod === "delivery" ? data.address?.trim() ?? "" : "",
        note: data.note,
      }
    }, {
      onSuccess: () => {
        clearCart();
      }
    });
  };

  if (items.length === 0) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-10">إتمام الطلب</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 flex-col-reverse lg:flex-row">
        
        {/* Form */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-card border rounded-3xl p-6 md:p-10">
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border">
              <MapPin className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">بيانات الحجز</h2>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="fulfillmentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-bold">طريقة الاستلام</FormLabel>
                      <FormControl>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${field.value === "branch_pickup" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                            <input
                              type="radio"
                              name={field.name}
                              value="branch_pickup"
                              checked={field.value === "branch_pickup"}
                              onChange={() => field.onChange("branch_pickup")}
                              onBlur={field.onBlur}
                              data-testid="input-fulfillment-pickup"
                              className="mt-1 accent-foreground"
                            />
                            <span>
                              <span className="block font-bold">الحجز والاستلام من الفرع</span>
                              <span className="mt-1 block text-sm text-muted-foreground">مجاناً من فرع NEXT</span>
                            </span>
                          </label>
                          <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${field.value === "delivery" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                            <input
                              type="radio"
                              name={field.name}
                              value="delivery"
                              checked={field.value === "delivery"}
                              onChange={() => field.onChange("delivery")}
                              onBlur={field.onBlur}
                              data-testid="input-fulfillment-delivery"
                              className="mt-1 accent-foreground"
                            />
                            <span>
                              <span className="block font-bold">التوصيل إلى العنوان</span>
                              <span className="mt-1 block text-sm text-muted-foreground">رسوم ثابتة 300 ج.م</span>
                            </span>
                          </label>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                  <p className="flex items-center gap-2 font-bold text-foreground">
                    {fulfillmentMethod === "delivery"
                      ? <Truck aria-hidden="true" className="h-4 w-4 text-primary" />
                      : <MapPin aria-hidden="true" className="h-4 w-4 text-primary" />}
                    {fulfillmentMethod === "delivery" ? "التوصيل إلى عنوانك" : "الحجز والاستلام من الفرع"}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {fulfillmentMethod === "delivery"
                      ? "تُضاف رسوم توصيل ثابتة قدرها 300 ج.م إلى إجمالي الطلب."
                      : "أدخل بيانات التواصل لتأكيد حجزك واستلام الطلب من فرع NEXT."}
                  </p>
                </div>
                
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

                {fulfillmentMethod === "delivery" && (
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-bold">عنوان التوصيل</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-delivery-address"
                            placeholder="المحافظة، المنطقة، الشارع، ورقم المبنى"
                            className="h-12 bg-muted/50"
                            autoComplete="street-address"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-bold">ملاحظات الطلب (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="أي تفاصيل إضافية عن الجهاز أو الحجز" className="h-12 bg-muted/50" {...field} />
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
                    disabled={placeOrder.isPending || quoting || !quote}
                  >
                    {placeOrder.isPending ? (
                      <><Loader2 className="w-5 h-5 ml-2 animate-spin" /> جاري تأكيد الطلب...</>
                    ) : quoting ? (
                      <><Loader2 className="w-5 h-5 ml-2 animate-spin" /> جاري التحقق من الأسعار...</>
                    ) : quote ? (
                      <>{fulfillmentMethod === "delivery" ? "تأكيد الطلب" : "تأكيد الحجز"}</>
                    ) : (
                      <>تحقق من الأسعار قبل التأكيد</>
                    )}
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-4 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    {fulfillmentMethod === "delivery"
                      ? "سيتم التواصل معك لتأكيد طلب التوصيل."
                      : "سيتم التواصل معك لتأكيد الحجز والاستلام من فرع NEXT."}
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
                    <Skeleton className="w-16 h-16 rounded-lg bg-muted" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="w-full h-4 bg-muted" />
                      <Skeleton className="w-1/2 h-4 bg-muted" />
                    </div>
                  </div>
                ))
              ) : quote ? (
                quote.items.map((item, i) => (
                  <div key={i} className="flex gap-4 text-sm pb-4 border-b border-border-light last:border-0 last:pb-0">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-surface p-1">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="font-bold line-clamp-1 mb-1">{item.name}</div>
                      <div className="text-muted-foreground text-xs mb-2">
                        {item.ram && <span className="font-mono">{item.ram}</span>}
                        {item.ram && item.storage && <span> | </span>}
                        {item.storage && <span className="font-mono">{item.storage}</span>}
                        {(item.ramType || item.storageType) && <span className="block mt-1">
                          {item.ramType && <span>RAM: {item.ramType === 'Other' ? item.ramTypeOther || 'Other' : item.ramType}</span>}
                          {item.ramType && item.storageType && <span> | </span>}
                          {item.storageType && <span>{item.storageType === 'Other' ? item.storageTypeOther || 'Other' : item.storageType}</span>}
                        </span>}
                        <span className="mx-2">x{item.quantity}</span>
                      </div>
                      <div className="font-mono font-bold" dir="ltr">{item.total.toLocaleString('en-EG')} ج.م</div>
                    </div>
                  </div>
                ))
              ) : null}
            </div>

            {quoteError && (
              <div role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <div className="flex items-start gap-2">
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>تعذر التحقق من الأسعار أو المخزون. حدّث العربة ثم أعد المحاولة.</span>
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={refreshQuote} disabled={quoting}>
                  <RefreshCw aria-hidden="true" className="ml-2 h-4 w-4" />
                  إعادة التحقق
                </Button>
              </div>
            )}
            
            <Separator className="my-6 bg-border" />
            
            <div className="space-y-3 mb-6 text-sm text-foreground">
              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span className="font-mono font-medium">
                  {quoting ? <Skeleton className="w-20 h-5 bg-muted" /> : quote ? `${quote.subtotal.toLocaleString('en-EG')} ج.م` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{fulfillmentMethod === "delivery" ? "رسوم التوصيل" : "رسوم الاستلام من الفرع"}</span>
                <span data-testid="text-fulfillment-fee" className="font-mono font-medium">
                  {quoting ? <Skeleton className="w-20 h-5 bg-muted" /> : quote
                    ? quote.deliveryFee === 0 ? 'مجاناً' : `${quote.deliveryFee.toLocaleString('en-EG')} ج.م`
                    : '—'}
                </span>
              </div>
            </div>
            
            <Separator className="my-6 bg-border" />
            
            <div className="flex justify-between items-end">
              <span className="font-bold text-lg">الإجمالي</span>
              <div className="text-left">
                <div className="text-3xl font-black font-mono text-primary">
                  {quoting ? <Skeleton className="h-10 w-32 bg-muted" /> : quote ? `${quote.total.toLocaleString('en-EG')} ج.م` : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
