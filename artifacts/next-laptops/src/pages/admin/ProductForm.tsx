import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { useForm, useFieldArray } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { getNextAdminProducts } from '@/lib/supabase';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Trash2, ArrowRight, Save, Image as ImageIcon, Loader2, Badge } from 'lucide-react';
import {
  getListNextAdminProductsQueryKey,
  useCreateProduct,
  useUpdateProduct,
  useSignNextImageUpload,
} from '@/hooks/use-api';
import { AdminFormErrorSummary } from '@/components/AdminFormErrorSummary';
import { OptionGroupPriceEditor } from '@/components/OptionGroupPriceEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  focusFirstAdminValidationError,
  integerFormValue,
  isDuplicateProductIdentityError,
} from '@/lib/admin-form-validation';
import {
  buildProductOptionGroups,
  getEnabledVariantStock,
  type ProductOptionDraft,
} from '@/lib/product-options';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";

const productSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isAllowedProductImageUrl = (url: string) =>
  /^https:\/\//.test(url) || /^\/(?!\/)[\w/.-]+$/.test(url);

const optionChoiceSchema = z.object({
  id: z.string().trim().min(1, 'يرجى إدخال قيمة الخيار.'),
  label: z.string().trim().min(1, 'يرجى إدخال اسم الخيار.'),
  priceDelta: integerFormValue({
    required: 'يرجى إدخال السعر الإضافي.',
    invalid: 'يرجى إدخال سعر إضافي صحيح.',
    integer: 'السعر الإضافي يجب أن يكون عددًا صحيحًا.',
    minimum: 0,
    minimumMessage: 'السعر الإضافي يجب أن يكون صفرًا أو أكثر.',
  }),
  stock: z.number().int().min(0),
  enabled: z.boolean(),
  preserveStock: z.boolean(),
});

const productSchema = z.object({
  name: z.string().refine(
    (value) => value.trim().length >= 2,
    "يرجى إدخال اسم المنتج مكوّنًا من حرفين على الأقل.",
  ),
  slug: z.string()
    .refine((value) => value.trim().length > 0, "يرجى إدخال رابط المنتج.")
    .refine(
      (value) => !value.trim() || productSlugPattern.test(value.trim()),
      "رابط المنتج يجب أن يحتوي على أحرف إنجليزية صغيرة وأرقام وشرطات فقط.",
    ),
  sku: z.string().refine(
    (value) => value.trim().length > 0,
    "يرجى إدخال رمز المنتج (SKU).",
  ),
  description: z.string(),
  category: z.string(),
  cpu: z.string(),
  ram: z.string(),
  ramType: z.string(),
  ramTypeOther: z.string().max(80, 'النوع المخصص يجب ألا يتجاوز 80 حرفًا.'),
  storage: z.string(),
  storageType: z.string(),
  storageTypeOther: z.string().max(80, 'النوع المخصص يجب ألا يتجاوز 80 حرفًا.'),
  gpu: z.string(),
  display: z.string(),
  price: integerFormValue({
    required: "يرجى إدخال سعر المنتج.",
    invalid: "يرجى إدخال سعر صحيح.",
    integer: "يجب أن يكون سعر المنتج عددًا صحيحًا.",
    minimum: 1,
    minimumMessage: "سعر المنتج يجب أن يكون أكبر من صفر.",
  }),
  stock: integerFormValue({
    required: "يرجى إدخال كمية المخزون.",
    invalid: "يرجى إدخال كمية مخزون صحيحة.",
    integer: "كمية المخزون يجب أن تكون عددًا صحيحًا.",
    minimum: 0,
    minimumMessage: "كمية المخزون يجب أن تكون صفرًا أو أكثر.",
  }),
  available: z.boolean(),
  ramGroupEnabled: z.boolean(),
  storageGroupEnabled: z.boolean(),
  ramOptions: z.array(optionChoiceSchema),
  storageOptions: z.array(optionChoiceSchema),
  images: z.array(
    z.string()
      .min(1, "يرجى إدخال رابط الصورة.")
      .refine(
        isAllowedProductImageUrl,
        "رابط الصورة غير صالح. استخدم رابطًا يبدأ بـ https:// أو مسار صورة محليًا صحيحًا.",
      ),
  ),
  variants: z.array(z.object({
    ram: z.string(),
    storage: z.string(),
    stock: integerFormValue({
      required: "يرجى إدخال كمية مخزون صحيحة.",
      invalid: "يرجى إدخال كمية مخزون صحيحة.",
      integer: "كمية مخزون التكوين يجب أن تكون عددًا صحيحًا.",
      minimum: 0,
      minimumMessage: "كمية مخزون التكوين يجب أن تكون صفرًا أو أكثر.",
    }),
    enabled: z.boolean(),
  })),
  specsKeys: z.array(z.object({ key: z.string(), value: z.string() }))
}).superRefine((data, context) => {
  const validateUniqueOptions = (
    options: typeof data.ramOptions,
    path: 'ramOptions' | 'storageOptions',
    label: string,
  ) => {
    const seen = new Set<string>();
    options.forEach((option, index) => {
      if (seen.has(option.id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [path, index, 'label'],
          message: `خيار ${label} مكرر.`,
        });
      }
      seen.add(option.id);
    });
  };

  validateUniqueOptions(data.ramOptions, 'ramOptions', 'RAM');
  validateUniqueOptions(data.storageOptions, 'storageOptions', 'التخزين');
  if (data.ramTypeOther.trim() && data.ramType !== 'Other') {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['ramTypeOther'], message: 'استخدم الوصف المخصص عند اختيار Other فقط.' });
  }
  if (data.storageTypeOther.trim() && data.storageType !== 'Other') {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['storageTypeOther'], message: 'استخدم الوصف المخصص عند اختيار Other فقط.' });
  }

  const hasOptionChoices = data.ramOptions.length > 0 || data.storageOptions.length > 0;
  if (hasOptionChoices && data.variants.length === 0) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['ramOptions'],
      message: 'أضف تكوينًا واحدًا على الأقل لربط خيارات RAM والتخزين بالمخزون.',
    });
  }

  if (data.variants.length > 0) {
    if (data.ramOptions.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ramOptions'],
        message: 'أضف خيار RAM واحدًا على الأقل قبل إضافة التكوينات.',
      });
    }
    if (data.storageOptions.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['storageOptions'],
        message: 'أضف خيار تخزين واحدًا على الأقل قبل إضافة التكوينات.',
      });
    }

    const ramIds = new Set(data.ramOptions.map((option) => option.id));
    const storageIds = new Set(data.storageOptions.map((option) => option.id));
    const seenVariants = new Set<string>();
    data.variants.forEach((variant, index) => {
      if (!ramIds.has(variant.ram)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['variants', index, 'ram'],
          message: 'اختر قيمة RAM موجودة.',
        });
      }
      if (!storageIds.has(variant.storage)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['variants', index, 'storage'],
          message: 'اختر قيمة تخزين موجودة.',
        });
      }
      const combination = JSON.stringify([variant.ram, variant.storage]);
      if (seenVariants.has(combination)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['variants', index, 'ram'],
          message: 'هذا التكوين مضاف بالفعل.',
        });
      }
      seenVariants.add(combination);
    });

    if (!Number.isSafeInteger(getEnabledVariantStock(data.variants))) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['variants'],
        message: 'إجمالي مخزون التكوينات يتجاوز الحد المسموح.',
      });
    }
  }
});

type ProductFormInput = z.input<typeof productSchema>;
type ProductFormValues = z.output<typeof productSchema>;

function createEmptyProductFormValues(): ProductFormInput {
  return {
    name: '',
    slug: '',
    sku: '',
    description: '',
    category: '',
    cpu: '',
    ram: '',
    ramType: '',
    ramTypeOther: '',
    storage: '',
    storageType: '',
    storageTypeOther: '',
    gpu: '',
    display: '',
    price: 0,
    stock: 0,
    available: true,
    ramGroupEnabled: true,
    storageGroupEnabled: true,
    ramOptions: [],
    storageOptions: [],
    images: [],
    variants: [],
    specsKeys: [],
  };
}

const productValidationLabels = {
  name: 'اسم المنتج',
  slug: 'رابط المنتج',
  sku: 'رمز المنتج (SKU)',
  price: 'السعر الأساسي',
  stock: 'المخزون الأساسي',
  images: 'صور المنتج',
  ramOptions: 'خيارات RAM',
  storageOptions: 'خيارات التخزين',
  ramType: 'نوع الذاكرة RAM',
  ramTypeOther: 'نوع ذاكرة مخصص',
  storageType: 'نوع التخزين',
  storageTypeOther: 'نوع تخزين مخصص',
};

type ExistingOptionGroup = {
  id: string;
  enabled: boolean;
  choices: Array<{
    id: string;
    label: string;
    priceDelta: number;
    stock: number;
    enabled: boolean;
    sortOrder: number;
  }>;
};

type ExistingOptionProduct = {
  optionGroups?: ExistingOptionGroup[];
  variants?: Array<{ ram: string; storage: string; stock: number; enabled: boolean }>;
};

function getOptionDrafts(product: ExistingOptionProduct, groupId: 'ram' | 'storage'): ProductOptionDraft[] {
  const group = product.optionGroups?.find((optionGroup) => optionGroup.id === groupId);
  const options = [...(group?.choices ?? [])]
    .sort((first, second) => first.sortOrder - second.sortOrder)
    .map((choice) => ({
      id: choice.id,
      label: choice.label || choice.id,
      priceDelta: choice.priceDelta,
      stock: choice.stock,
      enabled: choice.enabled,
      preserveStock: true,
    }));
  const knownIds = new Set(options.map((option) => option.id));
  const variantValues = [...new Set(
    (product.variants ?? [])
      .map((variant) => groupId === 'ram' ? variant.ram : variant.storage)
      .filter(Boolean),
  )];

  for (const value of variantValues) {
    if (!knownIds.has(value)) {
      options.push({
        id: value,
        label: value,
        priceDelta: 0,
        stock: 0,
        enabled: true,
        preserveStock: false,
      });
      knownIds.add(value);
    }
  }

  return options;
}

function getErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object' || !('message' in error)) return undefined;
  return typeof error.message === 'string' ? error.message : undefined;
}

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id) && id !== 'new';
  const [, setLocation] = useLocation();

  const {
    data: products,
    isLoading: isLoadingProducts,
    isFetching: isFetchingProducts,
    isError: hasProductLoadError,
    refetch: retryLoadProducts,
  } = useQuery({
    queryKey: ['next-admin-products-supabase'],
    queryFn: getNextAdminProducts,
    enabled: isEdit,
    refetchOnMount: 'always',
  });
  const product = products?.find((candidate) => candidate.id === Number(id));
  const isLoadingProduct = isEdit && (isLoadingProducts || isFetchingProducts);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const signImageUpload = useSignNextImageUpload();
  const [newImageUrl, setNewImageUrl] = useState('');
  const [imageUrlError, setImageUrlError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormInput>({
    resolver: zodResolver(productSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    defaultValues: createEmptyProductFormValues(),
  });

  const {
    append: appendRamOption,
    move: moveRamOption,
    remove: removeRamOption,
  } = useFieldArray({
    control: form.control,
    name: 'ramOptions',
  });

  const {
    append: appendStorageOption,
    move: moveStorageOption,
    remove: removeStorageOption,
  } = useFieldArray({
    control: form.control,
    name: 'storageOptions',
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
    control: form.control,
    name: "variants"
  });

  const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
    control: form.control,
    name: "specsKeys"
  });

  const initializedProductId = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (!isEdit) {
      if (initializedProductId.current !== null) {
        form.reset(createEmptyProductFormValues());
        initializedProductId.current = null;
      }
      return;
    }

    if (
      isLoadingProduct
      || hasProductLoadError
      || !product
      || product.id !== Number(id)
      || initializedProductId.current === product.id
    ) return;

    const specsKeys = Object.entries(product.specs || {}).map(([key, value]) => ({ key, value: String(value) }));

    form.reset({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      category: product.category,
      cpu: product.cpu,
      ram: product.ram,
      ramType: product.ramType ?? '',
      ramTypeOther: product.ramTypeOther ?? '',
      storage: product.storage,
      storageType: product.storageType ?? '',
      storageTypeOther: product.storageTypeOther ?? '',
      gpu: product.gpu,
      display: product.display,
      price: product.price,
      stock: product.stock,
      available: product.available,
      ramGroupEnabled: product.optionGroups?.find((group) => group.id === 'ram')?.enabled ?? true,
      storageGroupEnabled: product.optionGroups?.find((group) => group.id === 'storage')?.enabled ?? true,
      ramOptions: getOptionDrafts(product, 'ram'),
      storageOptions: getOptionDrafts(product, 'storage'),
      images: product.images || [],
      variants: product.variants || [],
      specsKeys,
    });
    initializedProductId.current = product.id;
  }, [product, isEdit, id, isLoadingProduct, hasProductLoadError, form]);

  // Auto-generate slug from name if empty
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'name' && !isEdit && !form.getFieldState('slug').isDirty) {
        const generatedSlug = (value.name || '')
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '') // Remove non-alphanumeric (keep spaces and hyphens)
          .replace(/\s+/g, '-') // Replace spaces with hyphens
          .replace(/-+/g, '-') // Collapse multiple hyphens
          .trim();
        if (generatedSlug) {
          form.setValue('slug', generatedSlug, { shouldValidate: true });
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, isEdit]);

  const addImage = () => {
    const imageUrl = newImageUrl.trim();
    if (!imageUrl) {
      setImageUrlError('يرجى إدخال رابط الصورة.');
      return;
    }
    if (!isAllowedProductImageUrl(imageUrl)) {
      setImageUrlError('رابط الصورة غير صالح. استخدم رابطًا يبدأ بـ https:// أو مسارًا محليًا صحيحًا.');
      return;
    }

    const currentImages = form.getValues('images');
    form.setValue('images', [...currentImages, imageUrl], {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.clearErrors('images');
    setImageUrlError('');
    setNewImageUrl('');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      form.setError('images', { type: 'validate', message: 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت.' });
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      form.setError('images', { type: 'validate', message: 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP.' });
      return;
    }

    setIsUploading(true);
    try {
      const { uploadUrl, imageUrl } = await signImageUpload.mutateAsync({
        data: {
          contentType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
          size: file.size
        }
      });

      const response = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const currentImages = form.getValues('images');
      form.setValue('images', [...currentImages, imageUrl], {
        shouldDirty: true,
        shouldValidate: true,
      });
      form.clearErrors('images');
      setImageUrlError('');
    } catch (e) {
      form.setError('images', {
        type: 'validate',
        message: 'تعذر رفع الصورة. تحقق من اتصال الإنترنت وحاول مرة أخرى.',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const currentImages = form.getValues('images');
    form.setValue('images', currentImages.filter((_, i) => i !== index), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const setRamOptionLabel = (index: number, value: string) => {
    form.setValue(`ramOptions.${index}.label`, value, { shouldDirty: true, shouldValidate: true });
  };

  const initializeRamOptionId = (index: number) => {
    const option = form.getValues(`ramOptions.${index}`);
    if (!option.id && option.label.trim()) {
      form.setValue(`ramOptions.${index}.id`, option.label.trim(), { shouldDirty: true, shouldValidate: true });
    }
  };

  const setStorageOptionLabel = (index: number, value: string) => {
    form.setValue(`storageOptions.${index}.label`, value, { shouldDirty: true, shouldValidate: true });
  };

  const initializeStorageOptionId = (index: number) => {
    const option = form.getValues(`storageOptions.${index}`);
    if (!option.id && option.label.trim()) {
      form.setValue(`storageOptions.${index}.id`, option.label.trim(), { shouldDirty: true, shouldValidate: true });
    }
  };

  const removeRamOptionWithVariants = (index: number) => {
    const option = form.getValues(`ramOptions.${index}`);
    const variants = form.getValues('variants');
    const matchingIndexes = variants
      .map((variant, variantIndex) => variant.ram === option.id ? variantIndex : -1)
      .filter((variantIndex) => variantIndex >= 0)
      .reverse();
    if (matchingIndexes.length > 0 && !window.confirm(`سيتم حذف ${matchingIndexes.length} من التكوينات المرتبطة بهذا الخيار. هل تريد المتابعة؟`)) {
      return;
    }
    matchingIndexes.forEach(removeVariant);
    removeRamOption(index);
  };

  const removeStorageOptionWithVariants = (index: number) => {
    const option = form.getValues(`storageOptions.${index}`);
    const variants = form.getValues('variants');
    const matchingIndexes = variants
      .map((variant, variantIndex) => variant.storage === option.id ? variantIndex : -1)
      .filter((variantIndex) => variantIndex >= 0)
      .reverse();
    if (matchingIndexes.length > 0 && !window.confirm(`سيتم حذف ${matchingIndexes.length} من التكوينات المرتبطة بهذا الخيار. هل تريد المتابعة؟`)) {
      return;
    }
    matchingIndexes.forEach(removeVariant);
    removeStorageOption(index);
  };

  const onSubmit = (input: ProductFormInput) => {
    const data: ProductFormValues = productSchema.parse(input);
    // Transform specsKeys array back to object
    const specsObj: Record<string, string> = {};
    data.specsKeys.forEach(({ key, value }) => {
      if (key && value) specsObj[key] = value;
    });

    const payload = {
      name: data.name,
      slug: data.slug,
      sku: data.sku,
      description: data.description,
      category: data.category,
      cpu: data.cpu,
      ram: data.ram,
      ramType: data.ramType,
      ramTypeOther: data.ramTypeOther.trim(),
      storage: data.storage,
      storageType: data.storageType,
      storageTypeOther: data.storageTypeOther.trim(),
      gpu: data.gpu,
      display: data.display,
      price: data.price,
      stock: data.variants.length > 0 && !isEdit
        ? getEnabledVariantStock(data.variants)
        : data.stock,
      available: data.available,
      images: data.images,
      specs: specsObj,
      optionGroups: [
        ...buildProductOptionGroups({
          ramOptions: data.ramOptions,
          storageOptions: data.storageOptions,
          variants: data.variants,
          ramGroupEnabled: data.ramGroupEnabled,
          storageGroupEnabled: data.storageGroupEnabled,
        }),
        ...(isEdit
          ? (product?.optionGroups ?? []).filter((group) => group.id !== 'ram' && group.id !== 'storage')
          : []),
      ],
      variants: data.variants,
    };

    const handleServerError = (error: unknown) => {
      if (!isDuplicateProductIdentityError(error)) return;
      form.setError('slug', {
        type: 'server',
        message: 'الرابط مستخدم بالفعل. جرّب رابطًا آخر.',
      });
      form.setError('sku', {
        type: 'server',
        message: 'رمز المنتج مستخدم بالفعل. جرّب رمزًا آخر.',
      });
      focusFirstAdminValidationError();
    };

    if (isEdit) {
      updateProduct.mutate({ id: Number(id), data: payload }, { onError: handleServerError });
    } else {
      createProduct.mutate({ data: payload }, { onError: handleServerError });
    }
  };

  if (isEdit && isLoadingProduct) {
    return (
      <div className="space-y-5 p-10" role="status" aria-live="polite">
        <p className="font-bold">جاري تحميل بيانات المنتج...</p>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isEdit && hasProductLoadError) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 p-10 text-center" role="alert">
        <p className="font-bold">تعذر تحميل بيانات المنتج. حاول مرة أخرى.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={() => void retryLoadProducts()}>إعادة المحاولة</Button>
          <Button type="button" variant="outline" onClick={() => setLocation('/admin/products')}>العودة للمنتجات</Button>
        </div>
      </div>
    );
  }

  if (isEdit && !product) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 p-10 text-center" role="alert">
        <p className="font-bold">تعذر العثور على المنتج.</p>
        <Button type="button" variant="outline" onClick={() => setLocation('/admin/products')}>العودة للمنتجات</Button>
      </div>
    );
  }

  const isSaving = createProduct.isPending || updateProduct.isPending;
  const ramOptions = form.watch('ramOptions');
  const storageOptions = form.watch('storageOptions');

  return (
    <div className="p-6 md:p-10 space-y-6 overflow-y-auto">
      <div className="flex items-center gap-4 mb-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/admin/products')} className="rounded-full">
          <ArrowRight className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-black">{isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h1>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, focusFirstAdminValidationError)}
          className="admin-validation-form max-w-5xl pb-24 grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          <div className="lg:col-span-3">
            <AdminFormErrorSummary errors={form.formState.errors} labels={productValidationLabels} />
          </div>
          
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold border-b pb-4">المعلومات الأساسية</h2>
              
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم المنتج</FormLabel>
                    <FormControl><Input className="bg-muted/50" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الرابط (Slug)</FormLabel>
                      <FormControl><Input className="bg-muted/50 font-mono text-left" dir="ltr" {...field} /></FormControl>
                      <FormDescription>أحرف إنجليزية وأرقام وشرطات فقط</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sku"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رمز المنتج (SKU)</FormLabel>
                      <FormControl><Input className="bg-muted/50 font-mono" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الوصف</FormLabel>
                    <FormControl><Textarea className="bg-muted/50 min-h-32 resize-y" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>التصنيف</FormLabel>
                    <FormControl><Input className="bg-muted/50" placeholder="مثال: للألعاب، للأعمال..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Tech Specs */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold border-b pb-4">المواصفات الرئيسية</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="cpu" render={({ field }) => (
                  <FormItem><FormLabel>المعالج</FormLabel><FormControl><Input className="bg-muted/50 font-mono text-sm" dir="ltr" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="gpu" render={({ field }) => (
                  <FormItem><FormLabel>كرت الشاشة</FormLabel><FormControl><Input className="bg-muted/50 font-mono text-sm" dir="ltr" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="ramType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>نوع الذاكرة RAM</FormLabel>
                    <Select value={field.value || 'none'} onValueChange={(value) => {
                      const next = value === 'none' ? '' : value;
                      field.onChange(next);
                      if (next !== 'Other') form.setValue('ramTypeOther', '');
                    }}>
                      <FormControl><SelectTrigger><SelectValue placeholder="اختر نوع الذاكرة" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">غير محدد</SelectItem>
                        {['DDR3', 'DDR4', 'DDR5', 'Other'].map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                        {field.value && !['DDR3', 'DDR4', 'DDR5', 'Other'].includes(field.value) && <SelectItem value={field.value}>قديم: {field.value}</SelectItem>}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="ram" render={({ field }) => (
                  <FormItem><FormLabel>سعة الذاكرة الأساسية</FormLabel><FormControl><Input className="bg-muted/50 font-mono text-sm" dir="ltr" placeholder="16GB" {...field} /></FormControl></FormItem>
                )} />
                {form.watch('ramType') === 'Other' && (
                  <FormField control={form.control} name="ramTypeOther" render={({ field }) => (
                    <FormItem><FormLabel>وصف نوع RAM الآخر (اختياري)</FormLabel><FormControl><Input className="bg-muted/50" maxLength={80} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                )}
                <FormField control={form.control} name="storageType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>نوع التخزين</FormLabel>
                    <Select value={field.value || 'none'} onValueChange={(value) => {
                      const next = value === 'none' ? '' : value;
                      field.onChange(next);
                      if (next !== 'Other') form.setValue('storageTypeOther', '');
                    }}>
                      <FormControl><SelectTrigger><SelectValue placeholder="اختر نوع التخزين" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">غير محدد</SelectItem>
                        {['HDD', 'SSD', 'Other'].map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                        {field.value && !['HDD', 'SSD', 'Other'].includes(field.value) && <SelectItem value={field.value}>قديم: {field.value}</SelectItem>}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="storage" render={({ field }) => (
                  <FormItem><FormLabel>سعة التخزين الأساسية</FormLabel><FormControl><Input className="bg-muted/50 font-mono text-sm" dir="ltr" placeholder="1TB" {...field} /></FormControl></FormItem>
                )} />
                {form.watch('storageType') === 'Other' && (
                  <FormField control={form.control} name="storageTypeOther" render={({ field }) => (
                    <FormItem><FormLabel>وصف نوع التخزين الآخر (اختياري)</FormLabel><FormControl><Input className="bg-muted/50" maxLength={80} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                )}
                <FormField control={form.control} name="display" render={({ field }) => (
                  <FormItem className="md:col-span-2"><FormLabel>الشاشة</FormLabel><FormControl><Input className="bg-muted/50 font-mono text-sm" dir="ltr" {...field} /></FormControl></FormItem>
                )} />
              </div>
            </div>

            {/* Extra Specs */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <h2 className="text-lg font-bold">مواصفات إضافية (اختياري)</h2>
                <Button type="button" variant="outline" size="sm" onClick={() => appendSpec({ key: '', value: '' })}>
                  <Plus className="w-4 h-4 ml-1" /> إضافة
                </Button>
              </div>
              
              <div className="space-y-3">
                {specFields.map((field, index) => (
                  <div key={field.id} className="flex gap-3 items-start">
                    <FormField control={form.control} name={`specsKeys.${index}.key`} render={({ field }) => (
                      <FormItem className="flex-1"><FormControl><Input placeholder="الخاصية (مثال: البطارية)" className="bg-muted/50" {...field} /></FormControl></FormItem>
                    )} />
                    <FormField control={form.control} name={`specsKeys.${index}.value`} render={({ field }) => (
                      <FormItem className="flex-1"><FormControl><Input placeholder="القيمة (مثال: 99WHr)" className="bg-muted/50" {...field} /></FormControl></FormItem>
                    )} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeSpec(index)} className="text-destructive hover:bg-destructive/10 shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {specFields.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">لا توجد مواصفات إضافية. انقر فوق إضافة أعلاه لإدراج المزيد.</p>}
              </div>
            </div>

            {/* Independent option prices */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold">خيارات الجهاز والأسعار الإضافية</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  أضف فرق السعر لكل خيار بشكل مستقل. تبقى مخزونات التكوينات وإدارتها كما هي.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <OptionGroupPriceEditor
                  title="خيارات الذاكرة RAM"
                  groupLabel="RAM"
                  options={ramOptions}
                  errors={form.formState.errors.ramOptions}
                  groupError={getErrorMessage(form.formState.errors.ramOptions)}
                  enabled={form.watch('ramGroupEnabled')}
                  onEnabledChange={(enabled) => form.setValue('ramGroupEnabled', enabled, { shouldDirty: true, shouldValidate: true })}
                  onLabelChange={setRamOptionLabel}
                  onLabelBlur={initializeRamOptionId}
                  onPriceChange={(index, value) => form.setValue(`ramOptions.${index}.priceDelta`, value, { shouldDirty: true, shouldValidate: true })}
                  onChoiceEnabledChange={(index, enabled) => form.setValue(`ramOptions.${index}.enabled`, enabled, { shouldDirty: true, shouldValidate: true })}
                  onAdd={() => appendRamOption({ id: '', label: '', priceDelta: 0, stock: 0, enabled: true, preserveStock: false })}
                  onRemove={removeRamOptionWithVariants}
                  onMove={(index, direction) => moveRamOption(index, index + direction)}
                />
                <OptionGroupPriceEditor
                  title="خيارات التخزين"
                  groupLabel="التخزين"
                  options={storageOptions}
                  errors={form.formState.errors.storageOptions}
                  groupError={getErrorMessage(form.formState.errors.storageOptions)}
                  enabled={form.watch('storageGroupEnabled')}
                  onEnabledChange={(enabled) => form.setValue('storageGroupEnabled', enabled, { shouldDirty: true, shouldValidate: true })}
                  onLabelChange={setStorageOptionLabel}
                  onLabelBlur={initializeStorageOptionId}
                  onPriceChange={(index, value) => form.setValue(`storageOptions.${index}.priceDelta`, value, { shouldDirty: true, shouldValidate: true })}
                  onChoiceEnabledChange={(index, enabled) => form.setValue(`storageOptions.${index}.enabled`, enabled, { shouldDirty: true, shouldValidate: true })}
                  onAdd={() => appendStorageOption({ id: '', label: '', priceDelta: 0, stock: 0, enabled: true, preserveStock: false })}
                  onRemove={removeStorageOptionWithVariants}
                  onMove={(index, direction) => moveStorageOption(index, index + direction)}
                />
              </div>
            </div>

            {/* Variants */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b pb-4">
                <div>
                  <h2 className="text-lg font-bold">التكوينات المختلفة (اختياري)</h2>
                  <p className="text-xs text-muted-foreground mt-1">أنشئ تركيبة مخزون لكل اختيار متاح للعميل.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!ramOptions.some((option) => option.enabled && option.id) || !storageOptions.some((option) => option.enabled && option.id)}
                  onClick={() => appendVariant({
                    ram: ramOptions.find((option) => option.enabled && option.id)?.id ?? '',
                    storage: storageOptions.find((option) => option.enabled && option.id)?.id ?? '',
                    stock: 0,
                    enabled: true,
                  })}
                >
                  <Plus className="w-4 h-4 ml-1" /> إضافة
                </Button>
              </div>
              
              <div className="space-y-4">
                {variantFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end p-4 border rounded-xl bg-muted/20 relative">
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeVariant(index)} className="absolute top-2 left-2 w-6 h-6 text-destructive hover:bg-destructive/10">
                      <Trash2 aria-hidden="true" className="w-3 h-3" />
                    </Button>
                    <FormField control={form.control} name={`variants.${index}.ram`} render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">الرام</FormLabel>
                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger aria-invalid={Boolean(form.formState.errors.variants?.[index]?.ram)}>
                              <SelectValue placeholder="اختر RAM" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ramOptions.filter((option) => option.id).map((option) => (
                              <SelectItem key={option.id} value={option.id} disabled={!option.enabled}>
                                {option.label || option.id}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`variants.${index}.storage`} render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">التخزين</FormLabel>
                        <Select value={field.value || undefined} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger aria-invalid={Boolean(form.formState.errors.variants?.[index]?.storage)}>
                              <SelectValue placeholder="اختر مساحة التخزين" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {storageOptions.filter((option) => option.id).map((option) => (
                              <SelectItem key={option.id} value={option.id} disabled={!option.enabled}>
                                {option.label || option.id}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`variants.${index}.stock`} render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">المخزون</FormLabel>
                        <FormControl><Input type="number" className="bg-background font-mono text-sm" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`variants.${index}.enabled`} render={({ field }) => (
                      <FormItem className="flex items-center justify-between border rounded-md h-10 px-3 bg-background mb-2">
                        <FormLabel className="text-xs !mt-0">مفعل</FormLabel>
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      </FormItem>
                    )} />
                  </div>
                ))}
                {variantFields.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">يُباع هذا المنتج بتكوين واحد فقط يتبع المخزون الأساسي.</p>}
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1 space-y-8">
            {/* Price & Stock */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold border-b pb-4">التسعير والتوافر</h2>
              
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>السعر الأساسي (ج.م)</FormLabel>
                    <FormControl><Input type="number" className="bg-muted/50 text-xl font-bold font-mono" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>المخزون الأساسي</FormLabel>
                    <FormControl><Input type="number" className="bg-muted/50 font-mono" disabled={!isEdit && variantFields.length > 0} {...field} /></FormControl>
                    <FormDescription>
                      {variantFields.length > 0
                        ? isEdit
                          ? 'السقف الإجمالي للمخزون؛ يجب أن يظل متوافقًا مع مخزون التكوينات المفعّلة.'
                          : 'يُحسب تلقائيًا من مجموع مخزون التكوينات المفعّلة.'
                        : 'يُستخدم عندما لا توجد تكوينات منفصلة.'}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="available"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between border rounded-xl p-4 bg-muted/20">
                    <div className="space-y-0.5">
                      <FormLabel>مرئي في المتجر</FormLabel>
                      <FormDescription>يمكن للعملاء رؤيته وشراؤه</FormDescription>
                    </div>
                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  </FormItem>
                )}
              />
            </div>

            {/* Images */}
            <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold border-b pb-4">الصور</h2>
              
              <div className="flex flex-col gap-4">
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/webp" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                <Button 
                  type="button" 
                  variant="outline"
                  className="w-full border-dashed h-24"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  aria-invalid={!!form.formState.errors.images}
                >
                  {isUploading ? (
                    <><Loader2 className="w-6 h-6 animate-spin mb-2" /> جاري الرفع...</>
                  ) : (
                    <div className="flex flex-col items-center">
                      <ImageIcon className="w-6 h-6 mb-2 text-muted-foreground" />
                      <span>اختر صورة لرفعها</span>
                      <span className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP (بحد أقصى 5 ميجا)</span>
                    </div>
                  )}
                </Button>

                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-border"></div>
                  <span className="flex-shrink-0 mx-4 text-muted-foreground text-sm">أو</span>
                  <div className="flex-grow border-t border-border"></div>
                </div>

                <div className="flex gap-2">
                  <Input 
                    placeholder="https://...رابط الصورة (URL)" 
                    value={newImageUrl} 
                    onChange={e => {
                      setNewImageUrl(e.target.value);
                      if (imageUrlError) setImageUrlError('');
                    }}
                    dir="ltr"
                    className="text-right text-sm font-mono bg-muted/50"
                    aria-label="رابط صورة المنتج"
                    aria-invalid={!!imageUrlError || !!form.formState.errors.images}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addImage();
                      }
                    }}
                  />
                  <Button type="button" onClick={addImage} className="shrink-0">إضافة رابط</Button>
                </div>
                {imageUrlError && <p role="alert" className="text-sm text-destructive">{imageUrlError}</p>}
              </div>
              {form.formState.errors.images && (
                <p role="alert" className="text-sm text-destructive">{form.formState.errors.images.message}</p>
              )}
              
              <div className="grid grid-cols-2 gap-3 mt-4">
                {form.watch('images').map((url, idx) => (
                  <div key={idx} className="relative aspect-square border rounded-xl overflow-hidden group bg-muted">
                    <img src={url} alt="" className="w-full h-full object-contain p-2" />
                    <button 
                      type="button" 
                      onClick={() => removeImage(idx)}
                       className="next-icon-control absolute top-1 left-1 w-6 h-6 bg-destructive text-destructive-foreground rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-sm"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    {idx === 0 && <Badge className="absolute bottom-1 right-1 text-[10px] px-1.5 py-0">الرئيسية</Badge>}
                  </div>
                ))}
                {form.watch('images').length === 0 && (
                  <div className="col-span-2 aspect-video border border-dashed rounded-xl flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                    <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm">لا توجد صور. أضف روابط خارجية لصور المنتج.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="fixed bottom-0 left-0 right-0 md:right-64 bg-background/80 backdrop-blur-md border-t p-4 flex justify-end px-10 z-20">
            <Button 
              type="submit" 
              size="lg" 
              className="px-10 shadow-lg"
              disabled={isSaving}
            >
              {isSaving ? (
                <><Loader2 className="w-4 h-4 ml-2 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Save className="w-4 h-4 ml-2" /> {isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}</>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
