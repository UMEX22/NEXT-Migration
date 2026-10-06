import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, Store, Truck, Share2, Loader2, Phone } from 'lucide-react';
import { useGetNextAdminSettings, useUpdateSettings } from '@/hooks/use-api';
import { AdminFormErrorSummary } from '@/components/AdminFormErrorSummary';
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
  FormDescription,
} from "@/components/ui/form";
import {
  focusFirstAdminValidationError,
  integerFormValue,
  isValidAdminPhone,
} from '@/lib/admin-form-validation';

const settingsSchema = z.object({
  businessName: z.string().refine(
    (value) => value.trim().length >= 2,
    "يرجى إدخال اسم المتجر مكوّنًا من حرفين على الأقل.",
  ),
  phone: z.string()
    .refine((value) => value.trim().length > 0, "يرجى إدخال رقم الهاتف.")
    .refine(
      (value) => !value.trim() || isValidAdminPhone(value),
      "يرجى إدخال رقم هاتف صحيح يتكون من 7 إلى 15 رقمًا.",
    ),
  email: z.string()
    .min(1, "يرجى إدخال البريد الإلكتروني.")
    .email("يرجى إدخال بريد إلكتروني صحيح."),
  address: z.string().refine(
    (value) => value.trim().length >= 5,
    "يرجى إدخال عنوان المتجر (خمسة أحرف على الأقل).",
  ),
  hours: z.string(),
  whatsapp: z.string().refine(
    (value) => !value.trim() || isValidAdminPhone(value),
    "يرجى إدخال رقم واتساب صحيح يتكون من 7 إلى 15 رقمًا.",
  ),
  facebook: z.string(),
  instagram: z.string(),
  deliveryFee: integerFormValue({
    required: "يرجى إدخال رسوم التوصيل.",
    invalid: "يرجى إدخال رسوم توصيل صحيحة.",
    integer: "رسوم التوصيل يجب أن تكون عددًا صحيحًا.",
    minimum: 0,
    minimumMessage: "رسوم التوصيل يجب أن تكون صفرًا أو أكثر.",
  }),
  deliveryNote: z.string(),
});

type SettingsFormInput = z.input<typeof settingsSchema>;
type SettingsFormValues = z.output<typeof settingsSchema>;

const settingsValidationLabels = {
  businessName: 'اسم المتجر',
  phone: 'رقم الهاتف',
  email: 'البريد الإلكتروني',
  address: 'عنوان المتجر',
  whatsapp: 'رقم واتساب',
  deliveryFee: 'رسوم التوصيل',
};

export default function AdminSettings() {
  const { data: settings, isLoading } = useGetNextAdminSettings();
  const updateSettings = useUpdateSettings();
  
  const form = useForm<SettingsFormInput>({
    resolver: zodResolver(settingsSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: {
      businessName: '',
      phone: '',
      email: '',
      address: '',
      hours: '',
      whatsapp: '',
      facebook: '',
      instagram: '',
      deliveryFee: 0,
      deliveryNote: '',
    },
  });

  const initialized = useRef(false);

  useEffect(() => {
    if (settings && !initialized.current) {
      form.reset({
        businessName: settings.businessName,
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        hours: settings.hours,
        whatsapp: settings.whatsapp,
        facebook: settings.facebook,
        instagram: settings.instagram,
        deliveryFee: settings.deliveryFee,
        deliveryNote: settings.deliveryNote,
      });
      initialized.current = true;
    }
  }, [settings, form]);

  const onSubmit = (input: SettingsFormInput) => {
    const data: SettingsFormValues = settingsSchema.parse(input);
    updateSettings.mutate({ data });
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 space-y-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="max-w-4xl space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 overflow-y-auto">
      <div>
        <h1 className="text-3xl font-black mb-1">إعدادات المتجر</h1>
        <p className="text-muted-foreground">تخصيص بيانات التواصل، الشحن، والروابط.</p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, focusFirstAdminValidationError)}
          className="admin-validation-form max-w-4xl space-y-8 pb-20"
        >
          <AdminFormErrorSummary errors={form.formState.errors} labels={settingsValidationLabels} />
          
          {/* General */}
          <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <Store className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">المعلومات الأساسية</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم المتجر</FormLabel>
                    <FormControl>
                      <Input className="bg-muted/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ساعات العمل</FormLabel>
                    <FormControl>
                      <Input className="bg-muted/50" placeholder="مثال: من الأحد للخميس (9ص - 5م)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>العنوان الفعلي (المقر/المستودع)</FormLabel>
                    <FormControl>
                      <Textarea className="bg-muted/50 resize-none h-20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Contact & Social */}
          <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <Phone className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">التواصل والروابط</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رقم الجوال (للتواصل)</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>البريد الإلكتروني</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="whatsapp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رقم الواتساب</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="instagram"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رابط انستقرام</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono text-sm" placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="facebook"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رابط X / تويتر</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono text-sm" placeholder="https://..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Delivery */}
          <div className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <Truck className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">إعدادات الشحن</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="deliveryFee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رسوم التوصيل (ج.م)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="number" className="bg-muted/50 font-mono text-lg" {...field} />
                      </div>
                    </FormControl>
                    <FormDescription>0 يعني توصيل مجاني</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="deliveryNote"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>ملاحظة التوصيل (تظهر للعميل)</FormLabel>
                    <FormControl>
                      <Input className="bg-muted/50" placeholder="مثال: التوصيل خلال 2-4 أيام عمل" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="fixed bottom-0 left-0 right-0 md:right-64 bg-background/80 backdrop-blur-md border-t p-4 flex justify-end px-10">
            <Button 
              type="submit" 
              size="lg" 
              className="px-10 shadow-lg"
              disabled={updateSettings.isPending || !form.formState.isDirty}
            >
              {updateSettings.isPending ? (
                <><Loader2 className="w-4 h-4 ml-2 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Save className="w-4 h-4 ml-2" /> حفظ الإعدادات</>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
