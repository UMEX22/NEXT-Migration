import { z } from 'zod';

type IntegerInputMessages = {
  required: string;
  invalid: string;
  integer: string;
  minimum: number;
  minimumMessage: string;
};

export function integerFormValue(messages: IntegerInputMessages) {
  return z
    .union([z.number(), z.string()])
    .superRefine((value, context) => {
      if (typeof value === 'string' && value.trim() === '') {
        context.addIssue({ code: 'custom', message: messages.required });
        return;
      }

      const numberValue = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(numberValue)) {
        context.addIssue({ code: 'custom', message: messages.invalid });
        return;
      }
      if (!Number.isSafeInteger(numberValue)) {
        context.addIssue({ code: 'custom', message: messages.integer });
        return;
      }
      if (numberValue < messages.minimum) {
        context.addIssue({ code: 'custom', message: messages.minimumMessage });
      }
    })
    .transform((value) => (typeof value === 'number' ? value : Number(value)));
}

export function isValidAdminPhone(value: string): boolean {
  const normalized = value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .trim();

  if (!/^\+?[0-9\s().-]+$/.test(normalized)) return false;
  const digits = normalized.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function getServerErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object' || !('data' in error)) return undefined;

  const data = (error as { data?: unknown }).data;
  if (!data || typeof data !== 'object') return undefined;

  const record = data as Record<string, unknown>;
  for (const key of ['error', 'message', 'detail']) {
    if (typeof record[key] === 'string' && record[key].trim()) {
      return record[key].trim();
    }
  }
  return undefined;
}

const knownServerErrors: Record<string, string> = {
  'الرابط أو SKU مستخدم بالفعل': 'الرابط أو رمز المنتج مستخدم بالفعل. غيّر الرابط أو الرمز ثم أعد المحاولة.',
  'بيانات المنتج غير صالحة': 'تعذر حفظ المنتج. راجع الحقول المحددة ثم أعد المحاولة.',
  'السعر أو المخزون غير صالح': 'السعر يجب أن يكون عددًا صحيحًا أكبر من صفر، والمخزون عددًا صحيحًا غير سالب.',
  'رابط صورة غير صالح': 'رابط الصورة غير صالح. استخدم رابطًا يبدأ بـ https:// أو مسار صورة محليًا صحيحًا.',
  'مجموعات الخيارات يجب أن تكون RAM والتخزين فقط': 'تكوين خيارات المنتج غير صالح. راجع خيارات الذاكرة والتخزين.',
  'خيارات مكررة أو غير صالحة': 'هناك خيار مكرر أو غير صالح. احذف التكرار وتحقق من بيانات الخيار.',
  'تركيبة خيارات مكررة': 'هناك تركيبة ذاكرة وتخزين مكررة. احذف التركيبة المكررة.',
  'تركيبة خيارات غير موجودة': 'إحدى التركيبات لا تطابق خيارات الذاكرة والتخزين. راجع الخيارات المحددة.',
  'حدد تركيبات المخزون للذاكرة والتخزين': 'أضف تركيبات المخزون المطلوبة للذاكرة والتخزين.',
  'الإعدادات غير صالحة': 'تعذر حفظ الإعدادات. تحقق من الحقول المطلوبة والقيم المدخلة.',
  'حالة غير صالحة': 'حالة الطلب غير صالحة. حدّث الصفحة واختر حالة من الخيارات المتاحة.',
  'الطلب غير موجود': 'تعذر العثور على الطلب. حدّث الصفحة ثم أعد المحاولة.',
  'المنتج غير موجود': 'تعذر العثور على المنتج. حدّث الصفحة ثم أعد المحاولة.',
};

export function isDuplicateProductIdentityError(error: unknown): boolean {
  return getServerErrorCode(error) === 'الرابط أو SKU مستخدم بالفعل';
}

export function getAdminMutationErrorMessage(error: unknown, fallback: string): string {
  const serverError = getServerErrorCode(error);
  if (serverError && knownServerErrors[serverError]) {
    return knownServerErrors[serverError];
  }

  if (error && typeof error === 'object' && 'status' in error && error.status === 401) {
    return 'انتهت جلسة الدخول. سجّل الدخول مجددًا ثم أعد المحاولة.';
  }
  return fallback;
}

export function focusFirstAdminValidationError(): void {
  if (typeof window === 'undefined') return;

  window.requestAnimationFrame(() => {
    const field = document.querySelector<HTMLElement>(
      '.admin-validation-form [aria-invalid="true"]',
    );
    if (!field) return;

    field.focus({ preventScroll: true });
    field.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center',
    });
  });
}
