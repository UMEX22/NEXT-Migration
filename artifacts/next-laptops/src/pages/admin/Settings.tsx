import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save, Store, Share2, Loader2, Phone } from 'lucide-react';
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
} from "@/components/ui/form";
import {
  focusFirstAdminValidationError,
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
  phoneSecondary: z.string()
    .refine((value) => value.trim().length > 0, "يرجى إدخال رقم الهاتف الثاني.")
    .refine((value) => isValidAdminPhone(value), "يرجى إدخال رقم هاتف صحيح يتكون من 7 إلى 15 رقمًا."),
  email: z.string().refine(
    (value) => !value.trim() || z.string().email().safeParse(value).success,
    "يرجى إدخال بريد إلكتروني صحيح.",
  ),
  address: z.string().refine(
    (value) => value.trim().length >= 5,
    "يرجى إدخال عنوان المتجر (خمسة أحرف على الأقل).",
  ),
  branchName: z.string().refine((value) => value.trim().length >= 2, "يرجى إدخال اسم الفرع."),
  mapsUrl: z.string().refine(isValidSettingsUrl, "يرجى إدخال رابط خرائط صحيح يبدأ بـ https:// أو http://."),
  hours: z.string(),
  whatsapp: z.string().refine(
    (value) => !value.trim() || isValidAdminPhone(value),
    "يرجى إدخال رقم واتساب صحيح يتكون من 7 إلى 15 رقمًا.",
  ),
  whatsappMessage: z.string().max(200, "رسالة واتساب يجب ألا تتجاوز 200 حرفًا."),
  facebook: z.string().refine(
    (value) => !value.trim() || isValidSettingsUrl(value),
    "يرجى إدخال رابط Facebook صحيح يبدأ بـ https:// أو http://.",
  ),
  instagram: z.string().refine(
    (value) => !value.trim() || isValidSettingsUrl(value),
    "يرجى إدخال رابط Instagram صحيح يبدأ بـ https:// أو http://.",
  ),
});

function isValidSettingsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

type SettingsFormInput = z.input<typeof settingsSchema>;
type SettingsFormValues = z.output<typeof settingsSchema>;

const settingsValidationLabels = {
  businessName: 'اسم المتجر',
  phone: 'رقم الهاتف',
  phoneSecondary: 'رقم الهاتف الثاني',
  email: 'البريد الإلكتروني',
  address: 'عنوان المتجر',
  branchName: 'اسم الفرع',
  mapsUrl: 'رابط خرائط Google',
  whatsapp: 'رقم واتساب',
  whatsappMessage: 'رسالة واتساب',
  facebook: 'رابط Facebook',
  instagram: 'رابط Instagram',
};

export default function AdminSettings() {
  const { data: settings, isLoading, isError, refetch } = useGetNextAdminSettings();
  const updateSettings = useUpdateSettings();
  
  const form = useForm<SettingsFormInput>({
    resolver: zodResolver(settingsSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: {
      businessName: '',
      phone: '',
      phoneSecondary: '',
      email: '',
      address: '',
      branchName: '',
      mapsUrl: '',
      hours: '',
      whatsapp: '',
      whatsappMessage: '',
      facebook: '',
      instagram: '',
    },
  });

  const initialized = useRef(false);

  useEffect(() => {
    if (settings && !initialized.current) {
      form.reset({
        businessName: settings.businessName,
        phone: settings.phone,
        phoneSecondary: settings.phoneSecondary,
        email: settings.email,
        address: settings.address,
        branchName: settings.branchName,
        mapsUrl: settings.mapsUrl,
        hours: settings.hours,
        whatsapp: settings.whatsapp,
        whatsappMessage: settings.whatsappMessage,
        facebook: settings.facebook,
        instagram: settings.instagram,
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

  if (isError || !settings) {
    return (
      <div className="p-6 md:p-10 space-y-4">
        <h1 className="text-3xl font-black">إعدادات المتجر</h1>
        <p role="alert" className="text-destructive">تعذر تحميل الإعدادات الحالية. لم يتم استبدالها بقيم فارغة.</p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>إعادة المحاولة</Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 overflow-y-auto">
      <div>
        <h1 className="text-3xl font-black mb-1">إعدادات المتجر</h1>
        <p className="text-muted-foreground">تخصيص بيانات التواصل، عنوان الفرع، والروابط.</p>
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
              <FormField
                control={form.control}
                name="branchName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم الفرع</FormLabel>
                    <FormControl><Input className="bg-muted/50" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mapsUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رابط خرائط Google</FormLabel>
                    <FormControl><Input dir="ltr" className="bg-muted/50 font-mono text-sm" {...field} /></FormControl>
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
                name="phoneSecondary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رقم الهاتف الثاني</FormLabel>
                    <FormControl><Input dir="ltr" className="text-right bg-muted/50 font-mono" {...field} /></FormControl>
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
                name="whatsappMessage"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>رسالة واتساب الافتراضية</FormLabel>
                    <FormControl><Textarea className="bg-muted/50 resize-none" {...field} /></FormControl>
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
                    <FormLabel>رابط Facebook</FormLabel>
                    <FormControl>
                      <Input dir="ltr" className="text-right bg-muted/50 font-mono text-sm" placeholder="https://..." {...field} />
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
