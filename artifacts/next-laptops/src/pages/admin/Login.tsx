import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ThemeToggle } from '@/components/ThemeToggle';
import { NextLogo } from '@/components/NextLogo';
import { signInNextAdmin, type NextAdmin } from '@/lib/supabase';

function loginErrorMessage(error: unknown) {
  const status = (error as { status?: number } | null)?.status;
  if (status === 400 || status === 401) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (status === 429) return 'محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.';
  return error instanceof Error ? error.message : 'تعذر تسجيل الدخول الآن. تحقق من الاتصال وحاول مرة أخرى.';
}

export default function AdminLogin({ onSuccess }: { onSuccess: (admin: NextAdmin) => void }) {
  const [email, setEmail] = useState('umexgg@gmail.com');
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
      const admin = await signInNextAdmin(email, submittedPassword);
      onSuccess(admin);
    } catch (error) {
      setLoginError(loginErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center bg-background px-4 py-10 text-foreground" dir="rtl">
      <div className="absolute left-5 top-5"><ThemeToggle /></div>
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <Link href="/" className="mb-8 flex justify-center" aria-label="العودة إلى متجر NEXT">
          <NextLogo alt="" className="h-10 w-40 max-w-40" />
        </Link>
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <LockKeyhole aria-hidden="true" className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold">دخول الإدارة</h1>
          <p className="mt-2 text-sm text-muted-foreground">سجّل الدخول بالبريد الإلكتروني وكلمة المرور.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-email">البريد الإلكتروني</Label>
            <Input id="admin-email" name="email" type="email" autoComplete="username" value={email}
              onChange={(event) => setEmail(event.target.value)} required maxLength={254} disabled={isSubmitting}
              className="border-input bg-background text-foreground focus-visible:ring-primary" dir="ltr" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">كلمة المرور</Label>
            <Input id="admin-password" name="password" type="password" autoComplete="current-password" value={password}
              onChange={(event) => setPassword(event.target.value)} required maxLength={256} disabled={isSubmitting}
              className="border-input bg-background text-foreground focus-visible:ring-primary" dir="ltr" />
          </div>
          {loginError && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{loginError}</p>}
          <Button type="submit" className="h-11 w-full font-bold" disabled={isSubmitting}>
            {isSubmitting ? 'جارٍ التحقق…' : 'تسجيل الدخول'}
          </Button>
        </form>
        <Link href="/" className="mt-6 block text-center text-sm text-muted-foreground hover:text-primary">العودة إلى المتجر</Link>
      </section>
    </main>
  );
}
