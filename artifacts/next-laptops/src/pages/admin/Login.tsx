import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'wouter';
import { LockKeyhole } from 'lucide-react';
import { loginNextAdmin, getGetNextAdminMeQueryKey } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { queryClient } from '@/lib/queryClient';

function loginErrorMessage(error: unknown) {
  const status = (error as { status?: number } | null)?.status;
  if (status === 401) return 'اسم المستخدم أو كلمة المرور غير صحيحة.';
  if (status === 429) return 'محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.';
  if (status === 503) return 'إعدادات دخول الإدارة غير مكتملة.';
  return 'تعذر تسجيل الدخول الآن. تحقق من الاتصال وحاول مرة أخرى.';
}

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setLoginError(null);
    const submittedPassword = password;
    setPassword('');
    try {
      await loginNextAdmin(
        { username, password: submittedPassword },
        { credentials: 'same-origin' },
      );
      queryClient.removeQueries({ queryKey: getGetNextAdminMeQueryKey() });
      setLocation('/admin');
    } catch (error) {
      setLoginError(loginErrorMessage(error));
    } finally {
      setPassword('');
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-secondary-dark px-4 py-10 text-text-on-dark" dir="rtl">
      <section className="w-full max-w-md rounded-2xl border border-text-on-dark/10 bg-secondary p-6 text-text-on-dark shadow-xl sm:p-8">
        <Link href="/" className="mb-8 flex justify-center" aria-label="العودة إلى متجر NEXT">
          <img src="/brand/next-wordmark-cropped.png" alt="NEXT" className="h-10 w-auto max-w-40 object-contain" />
        </Link>
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <LockKeyhole aria-hidden="true" className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold">دخول الإدارة</h1>
          <p className="mt-2 text-sm text-muted-foreground">سجّل الدخول للوصول إلى لوحة الإدارة.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-username">اسم المستخدم</Label>
            <Input
              id="admin-username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              maxLength={120}
              disabled={isSubmitting}
              className="border-text-on-dark/15 bg-secondary-dark text-text-on-dark focus-visible:ring-primary"
              dir="auto"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">كلمة المرور</Label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={256}
              disabled={isSubmitting}
              className="border-text-on-dark/15 bg-secondary-dark text-text-on-dark focus-visible:ring-primary"
              dir="ltr"
            />
          </div>
          {loginError && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {loginError}
            </p>
          )}
          <Button type="submit" className="h-11 w-full font-bold" disabled={isSubmitting}>
            {isSubmitting ? 'جارٍ التحقق…' : 'تسجيل الدخول'}
          </Button>
        </form>
        <Link href="/" className="mt-6 block text-center text-sm text-muted-foreground hover:text-primary">
          العودة إلى المتجر
        </Link>
      </section>
    </main>
  );
}